import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET - Get marks for an exam or student
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const examId = searchParams.get("examId");
    const studentId = searchParams.get("studentId");
    const subjectId = searchParams.get("subjectId");

    const isStaff = session.user.role === "STAFF";
    const staffSubjectIds = session.user.subjects?.map((s) => s.id) || [];

    const where: any = {};

    if (examId) {
      where.examId = examId;
    }

    if (studentId) {
      where.studentId = studentId;
    }

    if (subjectId) {
      // For staff, verify they have access to this subject
      if (isStaff && !staffSubjectIds.includes(subjectId)) {
        return NextResponse.json(
          { error: "You don't have access to this subject" },
          { status: 403 }
        );
      }
      where.subjectId = subjectId;
    } else if (isStaff && staffSubjectIds.length > 0) {
      // Staff can only see marks for their subjects
      where.subjectId = { in: staffSubjectIds };
    }

    const marks = await prisma.mark.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            rollNumber: true,
            firstName: true,
            lastName: true,
            class: {
              select: {
                id: true,
                name: true,
                section: true,
              },
            },
          },
        },
        exam: {
          select: {
            id: true,
            name: true,
            type: true,
            maxMarks: true,
            passingMarks: true,
            date: true,
          },
        },
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: [{ student: { rollNumber: "asc" } }],
    });

    return NextResponse.json({ marks });
  } catch (error) {
    console.error("Error fetching marks:", error);
    return NextResponse.json(
      { error: "Failed to fetch marks" },
      { status: 500 }
    );
  }
}

// POST - Add or update marks (Staff can only update their subjects)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { marks } = body; // Array of { studentId, examId, subjectId, marksObtained, remarks }

    if (!marks || !Array.isArray(marks) || marks.length === 0) {
      return NextResponse.json(
        { error: "Marks array is required" },
        { status: 400 }
      );
    }

    const isStaff = session.user.role === "STAFF";
    const staffSubjectIds = session.user.subjects?.map((s) => s.id) || [];

    // Validate all marks are for staff's subjects
    if (isStaff) {
      for (const mark of marks) {
        if (!staffSubjectIds.includes(mark.subjectId)) {
          return NextResponse.json(
            { error: "You can only add/update marks for your assigned subjects" },
            { status: 403 }
          );
        }
      }
    }

    // Upsert marks
    const results = await Promise.all(
      marks.map((mark: any) =>
        prisma.mark.upsert({
          where: {
            studentId_examId: {
              studentId: mark.studentId,
              examId: mark.examId,
            },
          },
          update: {
            marksObtained: mark.marksObtained,
            remarks: mark.remarks,
          },
          create: {
            studentId: mark.studentId,
            examId: mark.examId,
            subjectId: mark.subjectId,
            marksObtained: mark.marksObtained,
            remarks: mark.remarks,
          },
        })
      )
    );

    return NextResponse.json({
      message: `Successfully saved ${results.length} marks`,
      count: results.length,
    });
  } catch (error) {
    console.error("Error saving marks:", error);
    return NextResponse.json(
      { error: "Failed to save marks" },
      { status: 500 }
    );
  }
}

// PUT - Update a single mark
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { markId, marksObtained, remarks } = body;

    if (!markId) {
      return NextResponse.json(
        { error: "Mark ID is required" },
        { status: 400 }
      );
    }

    // Get existing mark to verify subject access
    const existingMark = await prisma.mark.findUnique({
      where: { id: markId },
      include: { subject: true },
    });

    if (!existingMark) {
      return NextResponse.json(
        { error: "Mark not found" },
        { status: 404 }
      );
    }

    const isStaff = session.user.role === "STAFF";
    const staffSubjectIds = session.user.subjects?.map((s) => s.id) || [];

    // For staff, verify they have access to this subject
    if (isStaff && !staffSubjectIds.includes(existingMark.subjectId)) {
      return NextResponse.json(
        { error: "You can only update marks for your assigned subjects" },
        { status: 403 }
      );
    }

    const updatedMark = await prisma.mark.update({
      where: { id: markId },
      data: {
        marksObtained,
        remarks,
      },
    });

    return NextResponse.json(updatedMark);
  } catch (error) {
    console.error("Error updating mark:", error);
    return NextResponse.json(
      { error: "Failed to update mark" },
      { status: 500 }
    );
  }
}
