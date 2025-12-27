import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";

// GET - Get single assignment with submissions
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const { id } = await params;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        subject: {
          include: {
            class: true,
          },
        },
        submissions: {
          include: {
            student: {
              select: {
                id: true,
                rollNumber: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: {
            student: {
              rollNumber: "asc",
            },
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    // Verify staff has access
    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s: { id: string }) => s.id) || [];

    if (isStaff && !staffSubjectIds.includes(assignment.subjectId)) {
      return NextResponse.json(
        { error: "You don't have access to this assignment" },
        { status: 403 }
      );
    }

    return NextResponse.json(assignment);
  } catch (error) {
    console.error("Error fetching assignment:", error);
    return NextResponse.json(
      { error: "Failed to fetch assignment" },
      { status: 500 }
    );
  }
}

// PUT - Update assignment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();
    const { title, description, dueDate, maxMarks } = body;

    // Get current assignment to verify access
    const existing = await prisma.assignment.findUnique({
      where: { id },
      select: { subjectId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    // Verify staff has access
    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s: { id: string }) => s.id) || [];

    if (isStaff && !staffSubjectIds.includes(existing.subjectId)) {
      return NextResponse.json(
        { error: "You don't have access to this assignment" },
        { status: 403 }
      );
    }

    const assignment = await prisma.assignment.update({
      where: { id },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        maxMarks: maxMarks ? parseInt(maxMarks) : undefined,
      },
      include: {
        subject: {
          include: {
            class: true,
          },
        },
      },
    });

    return NextResponse.json(assignment);
  } catch (error) {
    console.error("Error updating assignment:", error);
    return NextResponse.json(
      { error: "Failed to update assignment" },
      { status: 500 }
    );
  }
}

// DELETE - Delete assignment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const { id } = await params;

    // Get current assignment to verify access
    const existing = await prisma.assignment.findUnique({
      where: { id },
      select: { subjectId: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    // Verify staff has access
    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s: { id: string }) => s.id) || [];

    if (isStaff && !staffSubjectIds.includes(existing.subjectId)) {
      return NextResponse.json(
        { error: "You don't have access to this assignment" },
        { status: 403 }
      );
    }

    // Delete submissions first, then assignment
    await prisma.assignmentSubmission.deleteMany({
      where: { assignmentId: id },
    });

    await prisma.assignment.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Assignment deleted successfully" });
  } catch (error) {
    console.error("Error deleting assignment:", error);
    return NextResponse.json(
      { error: "Failed to delete assignment" },
      { status: 500 }
    );
  }
}
