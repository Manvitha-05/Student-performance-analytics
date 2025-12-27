import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";
import { hash } from "bcryptjs";

// GET - List all staff members
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const staff = await prisma.staff.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        },
        subjects: {
          include: {
            subject: {
              select: {
                id: true,
                name: true,
                code: true,
                class: {
                  select: {
                    name: true,
                    section: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(staff);
  } catch (error) {
    console.error("Error fetching staff:", error);
    return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 });
  }
}

// POST - Create new staff member
export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { email, password, firstName, lastName, phone, department, employeeId, subjectIds } = body;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }

    // Check if employeeId already exists
    const existingStaff = await prisma.staff.findUnique({ where: { employeeId } });
    if (existingStaff) {
      return NextResponse.json({ error: "Employee ID already exists" }, { status: 400 });
    }

    const hashedPassword = await hash(password, 12);

    // Create user with staff profile
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: `${firstName} ${lastName}`,
        role: "STAFF",
        isActive: true,
        staffProfile: {
          create: {
            employeeId,
            firstName,
            lastName,
            email,
            phone,
            department,
          },
        },
      },
      include: {
        staffProfile: true,
      },
    });

    // Assign subjects if provided
    if (subjectIds && subjectIds.length > 0 && user.staffProfile) {
      await prisma.staffSubject.createMany({
        data: subjectIds.map((subjectId: string) => ({
          staffId: user.staffProfile!.id,
          subjectId,
        })),
      });
    }

    // Fetch the complete staff record
    const staff = await prisma.staff.findUnique({
      where: { id: user.staffProfile!.id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        },
        subjects: {
          include: {
            subject: true,
          },
        },
      },
    });

    return NextResponse.json(staff, { status: 201 });
  } catch (error) {
    console.error("Error creating staff:", error);
    return NextResponse.json({ error: "Failed to create staff" }, { status: 500 });
  }
}
