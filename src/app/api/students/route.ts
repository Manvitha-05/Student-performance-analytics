import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AttendanceStatus, SubmissionStatus } from "@prisma/client";
import { requireAuth, requireAdmin } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;
    const classId = searchParams.get("classId");
    const search = searchParams.get("search");
    const subjectId = searchParams.get("subjectId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s) => s.id) || [];

    const where: any = {};

    if (classId) {
      where.classId = classId;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { rollNumber: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    // For staff, filter students by those who have marks in their assigned subjects
    // or are in classes that have their assigned subjects
    if (isStaff && staffSubjectIds.length > 0) {
      // Get class IDs that have the staff's subjects
      const classesWithSubjects = await prisma.subject.findMany({
        where: { id: { in: staffSubjectIds } },
        select: { classId: true },
      });
      const classIds = [...new Set(classesWithSubjects.map((c) => c.classId))];

      where.classId = { in: classIds };
    }

    // Filter by specific subject if provided
    if (subjectId) {
      // For staff, verify they have access to this subject
      if (isStaff && !staffSubjectIds.includes(subjectId)) {
        return NextResponse.json(
          { error: "You don't have access to this subject" },
          { status: 403 }
        );
      }
    }

    // Determine which subjects to include in marks/assignments
    const subjectFilter = isStaff ? staffSubjectIds : (subjectId ? [subjectId] : undefined);

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: {
          class: true,
          marks: {
            where: subjectFilter ? { subjectId: { in: subjectFilter } } : undefined,
            include: { exam: true },
          },
          attendance: true,
          assignments: {
            where: subjectFilter
              ? {
                  assignment: {
                    subjectId: { in: subjectFilter },
                  },
                }
              : undefined,
            include: {
              assignment: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { firstName: "asc" },
      }),
      prisma.student.count({ where }),
    ]);

    const studentsWithStats = students.map((student) => {
      // Calculate average marks
      const averageMarks =
        student.marks.length > 0
          ? student.marks.reduce(
              (sum, m) => sum + (m.marksObtained / m.exam.maxMarks) * 100,
              0,
            ) / student.marks.length
          : 0;

      // Calculate attendance percentage
      const totalAttendance = student.attendance.length;
      const presentCount = student.attendance.filter(
        (a) =>
          a.status === AttendanceStatus.PRESENT ||
          a.status === AttendanceStatus.LATE,
      ).length;
      const attendancePercentage =
        totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;

      // Get pending assignments
      const pendingAssignments = student.assignments.filter(
        (a) => a.status === SubmissionStatus.PENDING,
      ).length;

      // Determine trend (simplified)
      const recentMarks = student.marks.slice(-5);
      const olderMarks = student.marks.slice(-10, -5);
      const recentAvg =
        recentMarks.length > 0
          ? recentMarks.reduce(
              (sum, m) => sum + (m.marksObtained / m.exam.maxMarks) * 100,
              0,
            ) / recentMarks.length
          : 0;
      const olderAvg =
        olderMarks.length > 0
          ? olderMarks.reduce(
              (sum, m) => sum + (m.marksObtained / m.exam.maxMarks) * 100,
              0,
            ) / olderMarks.length
          : recentAvg;

      let trend: "up" | "down" | "stable" = "stable";
      if (recentAvg > olderAvg + 5) trend = "up";
      else if (recentAvg < olderAvg - 5) trend = "down";

      return {
        id: student.id,
        rollNumber: student.rollNumber,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        phone: student.phone,
        class: {
          id: student.class.id,
          name: student.class.name,
          section: student.class.section,
        },
        averageMarks,
        attendancePercentage,
        pendingAssignments,
        trend,
      };
    });

    return NextResponse.json({
      students: studentsWithStats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 },
    );
  }
}

// POST - Create new student (Admin only)
export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const {
      rollNumber,
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      guardianName,
      guardianPhone,
      classId,
    } = body;

    // Check if rollNumber already exists
    const existingStudent = await prisma.student.findUnique({
      where: { rollNumber },
    });
    if (existingStudent) {
      return NextResponse.json(
        { error: "Roll number already exists" },
        { status: 400 },
      );
    }

    // Check if email already exists
    const existingEmail = await prisma.student.findUnique({
      where: { email },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 },
      );
    }

    const student = await prisma.student.create({
      data: {
        rollNumber,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        address,
        guardianName,
        guardianPhone,
        classId,
      },
      include: {
        class: true,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("Error creating student:", error);
    return NextResponse.json(
      { error: "Failed to create student" },
      { status: 500 },
    );
  }
}
