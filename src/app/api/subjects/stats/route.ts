import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isAdmin = session.user.role === "ADMIN";
    const userSubjectIds = session.user.subjects?.map((s: any) => s.id) || [];

    // Get subjects based on role
    const whereClause = isAdmin ? {} : { id: { in: userSubjectIds } };

    const subjects = await prisma.subject.findMany({
      where: whereClause,
      include: {
        marks: {
          include: {
            student: {
              include: {
                class: true,
              },
            },
            exam: true,
          },
        },
        class: {
          include: {
            students: true,
          },
        },
      },
    });

    const stats = subjects.map((subject) => {
      // Calculate percentage marks based on exam max marks
      const marksWithPercentage = subject.marks.map((m) => {
        const percentage = m.exam.maxMarks > 0
          ? (m.marksObtained / m.exam.maxMarks) * 100
          : 0;
        return percentage;
      });
      const totalStudents = subject.class?.students?.length || 0;
      const classesCount = subject.class ? 1 : 0;

      // Calculate statistics
      const averageMarks = marksWithPercentage.length > 0
        ? marksWithPercentage.reduce((sum, m) => sum + m, 0) / marksWithPercentage.length
        : 0;

      const highestMarks = marksWithPercentage.length > 0 ? Math.max(...marksWithPercentage) : 0;
      const lowestMarks = marksWithPercentage.length > 0 ? Math.min(...marksWithPercentage) : 0;

      // Pass rate (assuming 40% is passing)
      const passingMarks = marksWithPercentage.filter((m) => m >= 40);
      const passRate = marksWithPercentage.length > 0
        ? (passingMarks.length / marksWithPercentage.length) * 100
        : 0;

      return {
        subjectId: subject.id,
        subjectName: subject.name,
        subjectCode: subject.code,
        totalStudents,
        averageMarks,
        highestMarks,
        lowestMarks,
        passRate,
        classesCount,
      };
    });

    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Error fetching subject stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch subject statistics" },
      { status: 500 }
    );
  }
}
