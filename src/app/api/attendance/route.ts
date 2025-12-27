import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { AttendanceStatus } from '@prisma/client';
import { auth } from '@/lib/auth';
import { requireAuth } from '@/lib/auth-utils';

// POST - Take attendance for a class
export async function POST(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const { classId, date, attendanceRecords } = body;

    if (!classId || !date || !attendanceRecords || !Array.isArray(attendanceRecords)) {
      return NextResponse.json(
        { error: 'Class ID, date, and attendance records are required' },
        { status: 400 }
      );
    }

    // For staff, verify they have access to this class through their subjects
    if (session?.user?.role === 'STAFF') {
      const staffSubjectIds = session.user.subjects?.map((s: { id: string }) => s.id) || [];

      if (staffSubjectIds.length === 0) {
        return NextResponse.json(
          { error: 'You do not have any assigned subjects' },
          { status: 403 }
        );
      }

      const subjects = await prisma.subject.findMany({
        where: { id: { in: staffSubjectIds } },
        select: { classId: true },
      });
      const staffClassIds = [...new Set(subjects.map((s) => s.classId))];

      if (!staffClassIds.includes(classId)) {
        return NextResponse.json(
          { error: "You don't have access to take attendance for this class" },
          { status: 403 }
        );
      }
    }

    // Parse the date (expecting format: YYYY-MM-DD)
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    // Validate that all students belong to the specified class
    const studentIds = attendanceRecords.map((r: { studentId: string }) => r.studentId);
    const students = await prisma.student.findMany({
      where: {
        id: { in: studentIds },
        classId: classId,
      },
      select: { id: true },
    });

    const validStudentIds = students.map((s) => s.id);
    const invalidStudents = studentIds.filter((id: string) => !validStudentIds.includes(id));

    if (invalidStudents.length > 0) {
      return NextResponse.json(
        { error: 'Some students do not belong to the specified class' },
        { status: 400 }
      );
    }

    // Upsert attendance records (create or update)
    const results = await Promise.all(
      attendanceRecords.map(async (record: { studentId: string; status: AttendanceStatus; remarks?: string }) => {
        return prisma.attendance.upsert({
          where: {
            studentId_date: {
              studentId: record.studentId,
              date: attendanceDate,
            },
          },
          update: {
            status: record.status,
            remarks: record.remarks || null,
          },
          create: {
            studentId: record.studentId,
            date: attendanceDate,
            status: record.status,
            remarks: record.remarks || null,
          },
        });
      })
    );

    return NextResponse.json({
      message: 'Attendance recorded successfully',
      count: results.length,
    });
  } catch (error) {
    console.error('Error recording attendance:', error);
    return NextResponse.json(
      { error: 'Failed to record attendance' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const classId = searchParams.get('classId');
    const days = parseInt(searchParams.get('days') || '30');

    const isStaff = session.user.role === 'STAFF';
    const staffSubjectIds = session.user.subjects?.map((s: { id: string }) => s.id) || [];

    // For staff, get class IDs from their assigned subjects
    let staffClassIds: string[] = [];
    if (isStaff && staffSubjectIds.length > 0) {
      const subjects = await prisma.subject.findMany({
        where: { id: { in: staffSubjectIds } },
        select: { classId: true },
      });
      staffClassIds = [...new Set(subjects.map((s) => s.classId))];
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const where: any = {
      date: { gte: startDate },
    };

    if (classId) {
      // For staff, verify they have access to this class
      if (isStaff && !staffClassIds.includes(classId)) {
        return NextResponse.json(
          { error: "You don't have access to this class" },
          { status: 403 }
        );
      }
      where.student = { classId };
    } else if (isStaff && staffClassIds.length > 0) {
      // For staff without specific class filter, show only their classes
      where.student = { classId: { in: staffClassIds } };
    }

    const attendanceRecords = await prisma.attendance.findMany({
      where,
      include: {
        student: {
          include: { class: true },
        },
      },
      orderBy: { date: 'desc' },
    });

    // Calculate overall stats
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(
      (a) => a.status === AttendanceStatus.PRESENT
    ).length;
    const absent = attendanceRecords.filter(
      (a) => a.status === AttendanceStatus.ABSENT
    ).length;
    const late = attendanceRecords.filter(
      (a) => a.status === AttendanceStatus.LATE
    ).length;
    const excused = attendanceRecords.filter(
      (a) => a.status === AttendanceStatus.EXCUSED
    ).length;

    // Group by date for chart
    const dateMap: Record<
      string,
      { present: number; absent: number; late: number }
    > = {};

    attendanceRecords.forEach((record) => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!dateMap[dateKey]) {
        dateMap[dateKey] = { present: 0, absent: 0, late: 0 };
      }
      if (record.status === AttendanceStatus.PRESENT) {
        dateMap[dateKey].present++;
      } else if (record.status === AttendanceStatus.ABSENT) {
        dateMap[dateKey].absent++;
      } else if (record.status === AttendanceStatus.LATE) {
        dateMap[dateKey].late++;
      }
    });

    const chartData = Object.entries(dateMap)
      .map(([date, data]) => ({
        name: new Date(date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        ...data,
      }))
      .reverse()
      .slice(-14); // Last 14 days

    // Students with low attendance
    const studentAttendance: Record<
      string,
      { present: number; total: number; student: any }
    > = {};

    attendanceRecords.forEach((record) => {
      const studentId = record.studentId;
      if (!studentAttendance[studentId]) {
        studentAttendance[studentId] = {
          present: 0,
          total: 0,
          student: record.student,
        };
      }
      studentAttendance[studentId].total++;
      if (
        record.status === AttendanceStatus.PRESENT ||
        record.status === AttendanceStatus.LATE
      ) {
        studentAttendance[studentId].present++;
      }
    });

    const lowAttendanceStudents = Object.entries(studentAttendance)
      .map(([id, data]) => ({
        id,
        name: `${data.student.firstName} ${data.student.lastName}`,
        rollNumber: data.student.rollNumber,
        class: `${data.student.class.name} ${data.student.class.section}`,
        percentage: (data.present / data.total) * 100,
      }))
      .filter((s) => s.percentage < 75)
      .sort((a, b) => a.percentage - b.percentage);

    return NextResponse.json({
      summary: {
        total,
        present,
        absent,
        late,
        excused,
        percentage: total > 0 ? ((present + late) / total) * 100 : 0,
      },
      chartData,
      lowAttendanceStudents,
    });
  } catch (error) {
    console.error('Error fetching attendance data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch attendance data' },
      { status: 500 }
    );
  }
}
