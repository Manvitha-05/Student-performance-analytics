import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-utils';

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  try {
    // First try to get from Teacher model
    const teachers = await prisma.teacher.findMany({
      orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
      select: {
        id: true,
        employeeId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        department: true,
      },
    });

    // If no teachers, use Staff model as fallback
    if (teachers.length === 0) {
      const staff = await prisma.staff.findMany({
        orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
        select: {
          id: true,
          employeeId: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          department: true,
        },
      });
      return NextResponse.json({ teachers: staff });
    }

    return NextResponse.json({ teachers });
  } catch (error) {
    console.error('Error fetching teachers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch teachers' },
      { status: 500 }
    );
  }
}
