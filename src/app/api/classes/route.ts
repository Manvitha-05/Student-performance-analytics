import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-utils';

export async function GET() {
  try {
    const classes = await prisma.class.findMany({
      include: {
        teacher: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        _count: {
          select: {
            students: true,
            subjects: true,
          },
        },
      },
      orderBy: [{ name: 'asc' }, { section: 'asc' }],
    });

    const formattedClasses = classes.map((cls) => ({
      id: cls.id,
      name: cls.name,
      section: cls.section,
      year: cls.year,
      teacher: cls.teacher
        ? `${cls.teacher.firstName} ${cls.teacher.lastName}`
        : null,
      studentCount: cls._count.students,
      subjectCount: cls._count.subjects,
    }));

    return NextResponse.json({ classes: formattedClasses });
  } catch (error) {
    console.error('Error fetching classes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch classes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { name, section, year, teacherId } = body;

    if (!name || !section || !year) {
      return NextResponse.json(
        { error: 'Name, section, and year are required' },
        { status: 400 }
      );
    }

    // Check if class with same name, section, and year already exists
    const existingClass = await prisma.class.findFirst({
      where: { name, section, year },
    });

    if (existingClass) {
      return NextResponse.json(
        { error: 'A class with this name, section, and year already exists' },
        { status: 400 }
      );
    }

    const newClass = await prisma.class.create({
      data: {
        name,
        section,
        year,
        teacherId: teacherId || null,
      },
      include: {
        teacher: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return NextResponse.json(newClass, { status: 201 });
  } catch (error) {
    console.error('Error creating class:', error);
    return NextResponse.json(
      { error: 'Failed to create class' },
      { status: 500 }
    );
  }
}
