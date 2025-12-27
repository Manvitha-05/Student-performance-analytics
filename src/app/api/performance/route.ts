import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { AttendanceStatus, ExamType } from '@prisma/client';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const classId = searchParams.get('classId');
    const subjectId = searchParams.get('subject');

    const isStaff = session.user.role === 'STAFF';
    const staffSubjectIds = session.user.subjects?.map((s: { id: string }) => s.id) || [];

    // Build where clause
    const where: any = {};

    if (classId) {
      where.student = { classId };
    }

    // For staff, filter by their assigned subjects
    if (isStaff && staffSubjectIds.length > 0) {
      where.subjectId = { in: staffSubjectIds };
    }

    // If specific subject is requested
    if (subjectId) {
      // For staff, verify they have access to this subject
      if (isStaff && !staffSubjectIds.includes(subjectId)) {
        return NextResponse.json(
          { error: "You don't have access to this subject" },
          { status: 403 }
        );
      }
      where.subjectId = subjectId;
    }

    // Get all marks with related data
    const marks = await prisma.mark.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: {
        exam: true,
        subject: true,
        student: {
          include: { class: true },
        },
      },
    });

    // Calculate performance by exam type
    const performanceByExamType: Record<
      string,
      { average: number; highest: number; lowest: number; count: number }
    > = {};

    marks.forEach((mark) => {
      const examType = mark.exam.type;
      const percentage = (mark.marksObtained / mark.exam.maxMarks) * 100;

      if (!performanceByExamType[examType]) {
        performanceByExamType[examType] = {
          average: 0,
          highest: percentage,
          lowest: percentage,
          count: 0,
        };
      }

      const current = performanceByExamType[examType];
      current.average += percentage;
      current.highest = Math.max(current.highest, percentage);
      current.lowest = Math.min(current.lowest, percentage);
      current.count++;
    });

    // Calculate averages
    Object.keys(performanceByExamType).forEach((key) => {
      performanceByExamType[key].average /= performanceByExamType[key].count;
    });

    // Format for chart
    const performanceTrends = Object.entries(performanceByExamType).map(
      ([name, data]) => ({
        name: name.replace('_', ' '),
        average: Math.round(data.average * 10) / 10,
        highest: Math.round(data.highest * 10) / 10,
        lowest: Math.round(data.lowest * 10) / 10,
      })
    );

    // Calculate grade distribution
    const gradeDistribution: Record<string, number> = {
      'A+': 0,
      A: 0,
      'B+': 0,
      B: 0,
      C: 0,
      D: 0,
      F: 0,
    };

    // Calculate per-student averages
    const studentAverages: Record<string, number[]> = {};
    marks.forEach((mark) => {
      if (!studentAverages[mark.studentId]) {
        studentAverages[mark.studentId] = [];
      }
      studentAverages[mark.studentId].push(
        (mark.marksObtained / mark.exam.maxMarks) * 100
      );
    });

    Object.values(studentAverages).forEach((scores) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      if (avg >= 90) gradeDistribution['A+']++;
      else if (avg >= 80) gradeDistribution['A']++;
      else if (avg >= 70) gradeDistribution['B+']++;
      else if (avg >= 60) gradeDistribution['B']++;
      else if (avg >= 50) gradeDistribution['C']++;
      else if (avg >= 40) gradeDistribution['D']++;
      else gradeDistribution['F']++;
    });

    const gradeData = Object.entries(gradeDistribution).map(([grade, count]) => ({
      grade,
      count,
    }));

    // Get top performers
    const studentStats = await Promise.all(
      Object.entries(studentAverages)
        .map(async ([studentId, scores]) => {
          const student = await prisma.student.findUnique({
            where: { id: studentId },
            include: { class: true },
          });
          const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
          return {
            id: studentId,
            name: student ? `${student.firstName} ${student.lastName}` : 'Unknown',
            class: student ? `${student.class.name} ${student.class.section}` : '',
            averageMarks: avg,
          };
        })
    );

    const topStudents = studentStats
      .sort((a, b) => b.averageMarks - a.averageMarks)
      .slice(0, 10)
      .map((s, index) => ({ ...s, rank: index + 1 }));

    // Subject-wise performance
    const subjectPerformance: Record<string, { total: number; count: number }> = {};
    marks.forEach((mark) => {
      const subjectName = mark.subject.name;
      if (!subjectPerformance[subjectName]) {
        subjectPerformance[subjectName] = { total: 0, count: 0 };
      }
      subjectPerformance[subjectName].total +=
        (mark.marksObtained / mark.exam.maxMarks) * 100;
      subjectPerformance[subjectName].count++;
    });

    const subjectData = Object.entries(subjectPerformance).map(
      ([subject, data]) => ({
        subject,
        score: Math.round((data.total / data.count) * 10) / 10,
        classAverage: Math.round((data.total / data.count) * 10) / 10,
      })
    );

    return NextResponse.json({
      performanceTrends,
      gradeDistribution: gradeData,
      topStudents,
      subjectPerformance: subjectData,
    });
  } catch (error) {
    console.error('Error fetching performance data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch performance data' },
      { status: 500 }
    );
  }
}
