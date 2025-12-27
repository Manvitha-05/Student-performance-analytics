import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { AttendanceStatus, SubmissionStatus } from '@prisma/client';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isStaff = session.user.role === 'STAFF';
    const staffSubjectIds = session.user.subjects?.map((s: { id: string }) => s.id) || [];

    // For staff, get the classes that have their assigned subjects
    let staffClassIds: string[] = [];
    if (isStaff && staffSubjectIds.length > 0) {
      const subjects = await prisma.subject.findMany({
        where: { id: { in: staffSubjectIds } },
        select: { classId: true },
      });
      staffClassIds = [...new Set(subjects.map((s) => s.classId))];
    }

    // Build where clauses based on role
    const studentWhere = isStaff && staffClassIds.length > 0 ? { classId: { in: staffClassIds } } : {};
    const subjectWhere = isStaff && staffSubjectIds.length > 0 ? { id: { in: staffSubjectIds } } : {};
    const marksWhere = isStaff && staffSubjectIds.length > 0 ? { subjectId: { in: staffSubjectIds } } : {};
    const assignmentWhere = isStaff && staffSubjectIds.length > 0
      ? { assignment: { subjectId: { in: staffSubjectIds } } }
      : {};

    // Get counts
    const [
      totalStudents,
      totalClasses,
      totalSubjects,
      totalTeachers,
    ] = await Promise.all([
      prisma.student.count({ where: studentWhere }),
      isStaff ? staffClassIds.length : prisma.class.count(),
      isStaff ? staffSubjectIds.length : prisma.subject.count(),
      prisma.teacher.count(),
    ]);

    // Get attendance stats (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // For staff, only get attendance for students in their classes
    const attendanceWhere: any = {
      date: { gte: thirtyDaysAgo },
    };
    if (isStaff && staffClassIds.length > 0) {
      attendanceWhere.student = { classId: { in: staffClassIds } };
    }

    const attendanceRecords = await prisma.attendance.findMany({
      where: attendanceWhere,
    });

    const totalAttendance = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(
      (a) => a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE
    ).length;
    const averageAttendance = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;

    // Get average marks (filtered by staff's subjects)
    const marks = await prisma.mark.findMany({
      where: marksWhere,
      include: { exam: true },
    });

    const averageMarks =
      marks.length > 0
        ? marks.reduce((sum, m) => sum + (m.marksObtained / m.exam.maxMarks) * 100, 0) / marks.length
        : 0;

    // Get pending assignments count (filtered by staff's subjects)
    const pendingAssignments = await prisma.assignmentSubmission.count({
      where: {
        status: SubmissionStatus.PENDING,
        ...assignmentWhere,
      },
    });

    // Get alerts count (filtered for staff's students)
    const alertsWhere: any = { isRead: false };
    if (isStaff && staffClassIds.length > 0) {
      alertsWhere.student = { classId: { in: staffClassIds } };
    }

    const alertsCount = await prisma.alert.count({
      where: alertsWhere,
    });

    return NextResponse.json({
      totalStudents,
      totalClasses,
      totalSubjects,
      totalTeachers,
      averageAttendance: Math.round(averageAttendance * 10) / 10,
      averageMarks: Math.round(averageMarks * 10) / 10,
      pendingAssignments,
      alertsCount,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
