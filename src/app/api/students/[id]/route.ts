import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireAdmin } from "@/lib/auth-utils";

// GET - Get single student details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        class: true,
        marks: {
          include: {
            exam: true,
            subject: true,
          },
          orderBy: { createdAt: "desc" },
        },
        attendance: {
          orderBy: { date: "desc" },
          take: 30,
        },
        assignments: {
          include: {
            assignment: {
              include: {
                subject: true,
              },
            },
          },
        },
        alerts: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // If staff, filter data to only show their subjects
    if (session?.user?.role === "STAFF") {
      const staffSubjectIds = session.user.subjects.map((s) => s.id);

      // Filter marks to only show staff's subjects
      student.marks = student.marks.filter((m) =>
        staffSubjectIds.includes(m.subjectId)
      );

      // Filter assignments to only show staff's subjects
      student.assignments = student.assignments.filter((a) =>
        staffSubjectIds.includes(a.assignment.subjectId)
      );
    }

    return NextResponse.json(student);
  } catch (error) {
    console.error("Error fetching student:", error);
    return NextResponse.json(
      { error: "Failed to fetch student" },
      { status: 500 }
    );
  }
}

// PUT - Update student (Admin can update all, Staff can update marks only for their subjects)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  try {
    const body = await request.json();

    // Check if student exists
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Staff can only update marks for their subjects
    if (session?.user?.role === "STAFF") {
      const { marks } = body;

      if (!marks || !Array.isArray(marks)) {
        return NextResponse.json(
          { error: "Staff can only update marks" },
          { status: 403 }
        );
      }

      const staffSubjectIds = session.user.subjects.map((s) => s.id);

      // Verify all marks are for staff's subjects
      for (const mark of marks) {
        if (!staffSubjectIds.includes(mark.subjectId)) {
          return NextResponse.json(
            { error: "You can only update marks for your assigned subjects" },
            { status: 403 }
          );
        }
      }

      // Update marks
      for (const mark of marks) {
        await prisma.mark.upsert({
          where: {
            studentId_examId: {
              studentId: id,
              examId: mark.examId,
            },
          },
          update: {
            marksObtained: mark.marksObtained,
            remarks: mark.remarks,
          },
          create: {
            studentId: id,
            subjectId: mark.subjectId,
            examId: mark.examId,
            marksObtained: mark.marksObtained,
            remarks: mark.remarks,
          },
        });
      }

      return NextResponse.json({ message: "Marks updated successfully" });
    }

    // Admin can update everything
    const {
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

    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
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

    return NextResponse.json(updatedStudent);
  } catch (error) {
    console.error("Error updating student:", error);
    return NextResponse.json(
      { error: "Failed to update student" },
      { status: 500 }
    );
  }
}

// DELETE - Delete student (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    await prisma.student.delete({ where: { id } });

    return NextResponse.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.error("Error deleting student:", error);
    return NextResponse.json(
      { error: "Failed to delete student" },
      { status: 500 }
    );
  }
}
