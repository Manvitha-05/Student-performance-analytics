import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const limit = parseInt(searchParams.get('limit') || '20');

    const isStaff = session.user.role === 'STAFF';
    const staffSubjectIds = session.user.subjects?.map((s: { id: string }) => s.id) || [];

    const where: any = {};
    if (unreadOnly) {
      where.isRead = false;
    }

    // For staff, only show alerts for students in classes that have their subjects
    if (isStaff && staffSubjectIds.length > 0) {
      const subjects = await prisma.subject.findMany({
        where: { id: { in: staffSubjectIds } },
        select: { classId: true },
      });
      const staffClassIds = [...new Set(subjects.map((s) => s.classId))];

      where.student = { classId: { in: staffClassIds } };
    }

    const alerts = await prisma.alert.findMany({
      where,
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
            rollNumber: true,
            classId: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const formattedAlerts = alerts.map((alert) => ({
      id: alert.id,
      type: alert.type,
      title: alert.title,
      message: alert.message,
      isRead: alert.isRead,
      studentName: `${alert.student.firstName} ${alert.student.lastName}`,
      studentRollNumber: alert.student.rollNumber,
      createdAt: alert.createdAt.toISOString(),
    }));

    return NextResponse.json({ alerts: formattedAlerts });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { alertId, isRead } = body;

    const alert = await prisma.alert.update({
      where: { id: alertId },
      data: { isRead },
    });

    return NextResponse.json({ alert });
  } catch (error) {
    console.error('Error updating alert:', error);
    return NextResponse.json(
      { error: 'Failed to update alert' },
      { status: 500 }
    );
  }
}
