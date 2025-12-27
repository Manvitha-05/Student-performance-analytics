import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET - Get exams (filtered by staff's subjects if staff)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const subjectId = searchParams.get("subjectId");

    const isStaff = session.user.role === "STAFF";
    const staffSubjectIds = session.user.subjects?.map((s) => s.id) || [];

    // Build where clause
    const where: any = {};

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
      // Staff can only see exams for their subjects
      where.subjectId = { in: staffSubjectIds };
    }

    const exams = await prisma.exam.findMany({
      where,
      include: {
        subject: {
          include: {
            class: true,
          },
        },
        marks: {
          select: {
            id: true,
            studentId: true,
          },
        },
      },
      orderBy: { date: "desc" },
    });

    const examsWithStats = exams.map((exam) => ({
      id: exam.id,
      name: exam.name,
      type: exam.type,
      date: exam.date,
      maxMarks: exam.maxMarks,
      passingMarks: exam.passingMarks,
      subject: {
        id: exam.subject.id,
        name: exam.subject.name,
        code: exam.subject.code,
      },
      class: {
        id: exam.subject.class.id,
        name: exam.subject.class.name,
        section: exam.subject.class.section,
      },
      marksCount: exam.marks.length,
    }));

    return NextResponse.json({ exams: examsWithStats });
  } catch (error) {
    console.error("Error fetching exams:", error);
    return NextResponse.json(
      { error: "Failed to fetch exams" },
      { status: 500 }
    );
  }
}

// POST - Create new exam (Staff can create for their subjects, Admin for all)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, type, date, maxMarks, passingMarks, subjectId } = body;

    // Validate required fields
    if (!name || !type || !date || !maxMarks || !subjectId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const isStaff = session.user.role === "STAFF";
    const staffSubjectIds = session.user.subjects?.map((s) => s.id) || [];

    // For staff, verify they have access to this subject
    if (isStaff && !staffSubjectIds.includes(subjectId)) {
      return NextResponse.json(
        { error: "You can only create exams for your assigned subjects" },
        { status: 403 }
      );
    }

    // Verify subject exists
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject) {
      return NextResponse.json(
        { error: "Subject not found" },
        { status: 404 }
      );
    }

    const exam = await prisma.exam.create({
      data: {
        name,
        type,
        date: new Date(date),
        maxMarks,
        passingMarks: passingMarks || Math.floor(maxMarks * 0.4),
        subjectId,
      },
      include: {
        subject: true,
      },
    });

    return NextResponse.json(exam, { status: 201 });
  } catch (error) {
    console.error("Error creating exam:", error);
    return NextResponse.json(
      { error: "Failed to create exam" },
      { status: 500 }
    );
  }
}
