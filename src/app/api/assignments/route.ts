import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";

// GET - List assignments (filtered by staff's subjects)
export async function GET(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const searchParams = request.nextUrl.searchParams;
    const subjectId = searchParams.get("subjectId");

    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s: { id: string }) => s.id) || [];

    // Build where clause
    const where: any = {};

    if (subjectId) {
      // Verify staff has access to this subject
      if (isStaff && !staffSubjectIds.includes(subjectId)) {
        return NextResponse.json(
          { error: "You don't have access to this subject" },
          { status: 403 }
        );
      }
      where.subjectId = subjectId;
    } else if (isStaff && staffSubjectIds.length > 0) {
      where.subjectId = { in: staffSubjectIds };
    }

    const assignments = await prisma.assignment.findMany({
      where,
      include: {
        subject: {
          include: {
            class: true,
          },
        },
        submissions: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: { dueDate: "desc" },
    });

    // Add submission stats to each assignment
    const assignmentsWithStats = assignments.map((assignment) => {
      const totalSubmissions = assignment.submissions.length;
      const submitted = assignment.submissions.filter(
        (s) => s.status === "SUBMITTED" || s.status === "GRADED"
      ).length;
      const graded = assignment.submissions.filter(
        (s) => s.status === "GRADED"
      ).length;
      const pending = assignment.submissions.filter(
        (s) => s.status === "PENDING"
      ).length;

      return {
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        dueDate: assignment.dueDate,
        maxMarks: assignment.maxMarks,
        subject: {
          id: assignment.subject.id,
          name: assignment.subject.name,
          code: assignment.subject.code,
          class: {
            id: assignment.subject.class.id,
            name: assignment.subject.class.name,
            section: assignment.subject.class.section,
          },
        },
        stats: {
          total: totalSubmissions,
          submitted,
          graded,
          pending,
        },
        createdAt: assignment.createdAt,
      };
    });

    return NextResponse.json({ assignments: assignmentsWithStats });
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return NextResponse.json(
      { error: "Failed to fetch assignments" },
      { status: 500 }
    );
  }
}

// POST - Create new assignment
export async function POST(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const { title, description, dueDate, maxMarks, subjectId } = body;

    if (!title || !dueDate || !maxMarks || !subjectId) {
      return NextResponse.json(
        { error: "Title, due date, max marks, and subject are required" },
        { status: 400 }
      );
    }

    // Verify staff has access to this subject
    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s: { id: string }) => s.id) || [];

    if (isStaff && !staffSubjectIds.includes(subjectId)) {
      return NextResponse.json(
        { error: "You don't have access to this subject" },
        { status: 403 }
      );
    }

    // Create assignment
    const assignment = await prisma.assignment.create({
      data: {
        title,
        description: description || null,
        dueDate: new Date(dueDate),
        maxMarks: parseInt(maxMarks),
        subjectId,
      },
      include: {
        subject: {
          include: {
            class: true,
          },
        },
      },
    });

    // Create submission records for all students in the class
    const students = await prisma.student.findMany({
      where: { classId: assignment.subject.classId },
      select: { id: true },
    });

    if (students.length > 0) {
      await prisma.assignmentSubmission.createMany({
        data: students.map((student) => ({
          studentId: student.id,
          assignmentId: assignment.id,
          status: "PENDING",
        })),
      });
    }

    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error("Error creating assignment:", error);
    return NextResponse.json(
      { error: "Failed to create assignment" },
      { status: 500 }
    );
  }
}
