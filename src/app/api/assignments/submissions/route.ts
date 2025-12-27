import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";
import { SubmissionStatus } from "@prisma/client";

// PUT - Update submission (grade, status, remarks)
export async function PUT(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const { submissionId, status, marksObtained, remarks } = body;

    if (!submissionId) {
      return NextResponse.json(
        { error: "Submission ID is required" },
        { status: 400 }
      );
    }

    // Get submission with assignment to verify access
    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          select: { subjectId: true, maxMarks: true },
        },
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    // Verify staff has access
    const isStaff = session?.user?.role === "STAFF";
    const staffSubjectIds = session?.user?.subjects?.map((s: { id: string }) => s.id) || [];

    if (isStaff && !staffSubjectIds.includes(submission.assignment.subjectId)) {
      return NextResponse.json(
        { error: "You don't have access to this submission" },
        { status: 403 }
      );
    }

    // Validate marks
    if (marksObtained !== undefined && marksObtained !== null) {
      if (marksObtained < 0 || marksObtained > submission.assignment.maxMarks) {
        return NextResponse.json(
          { error: `Marks must be between 0 and ${submission.assignment.maxMarks}` },
          { status: 400 }
        );
      }
    }

    // Update submission
    const updated = await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        status: status as SubmissionStatus,
        marksObtained: marksObtained !== undefined ? parseFloat(marksObtained) : undefined,
        remarks: remarks,
        submittedAt: status === "SUBMITTED" || status === "GRADED" ? new Date() : undefined,
      },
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
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating submission:", error);
    return NextResponse.json(
      { error: "Failed to update submission" },
      { status: 500 }
    );
  }
}

// POST - Bulk update submissions
export async function POST(request: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const { submissions } = body;

    if (!submissions || !Array.isArray(submissions)) {
      return NextResponse.json(
        { error: "Submissions array is required" },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      submissions.map(async (sub: { id: string; status?: string; marksObtained?: number; remarks?: string }) => {
        return prisma.assignmentSubmission.update({
          where: { id: sub.id },
          data: {
            status: sub.status as SubmissionStatus,
            marksObtained: sub.marksObtained !== undefined ? parseFloat(String(sub.marksObtained)) : undefined,
            remarks: sub.remarks,
            submittedAt: sub.status === "SUBMITTED" || sub.status === "GRADED" ? new Date() : undefined,
          },
        });
      })
    );

    return NextResponse.json({ updated: results.length });
  } catch (error) {
    console.error("Error bulk updating submissions:", error);
    return NextResponse.json(
      { error: "Failed to update submissions" },
      { status: 500 }
    );
  }
}
