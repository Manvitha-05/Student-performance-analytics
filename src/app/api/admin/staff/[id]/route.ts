import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-utils";
import { hash } from "bcryptjs";

// GET - Get single staff member
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const staff = await prisma.staff.findUnique({
      where: { id },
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
              include: {
                class: true,
              },
            },
          },
        },
      },
    });

    if (!staff) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    return NextResponse.json(staff);
  } catch (error) {
    console.error("Error fetching staff:", error);
    return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 });
  }
}

// PUT - Update staff member
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const body = await request.json();
    const { firstName, lastName, phone, department, subjectIds, isActive, password } = body;

    const staff = await prisma.staff.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!staff) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    // Update user
    const updateUserData: any = {
      name: `${firstName} ${lastName}`,
      isActive,
    };

    if (password) {
      updateUserData.password = await hash(password, 12);
    }

    await prisma.user.update({
      where: { id: staff.userId },
      data: updateUserData,
    });

    // Update staff profile
    await prisma.staff.update({
      where: { id },
      data: {
        firstName,
        lastName,
        phone,
        department,
      },
    });

    // Update subject assignments
    if (subjectIds !== undefined) {
      // Remove existing assignments
      await prisma.staffSubject.deleteMany({
        where: { staffId: id },
      });

      // Add new assignments
      if (subjectIds.length > 0) {
        await prisma.staffSubject.createMany({
          data: subjectIds.map((subjectId: string) => ({
            staffId: id,
            subjectId,
          })),
        });
      }
    }

    // Fetch updated staff
    const updatedStaff = await prisma.staff.findUnique({
      where: { id },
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

    return NextResponse.json(updatedStaff);
  } catch (error) {
    console.error("Error updating staff:", error);
    return NextResponse.json({ error: "Failed to update staff" }, { status: 500 });
  }
}

// DELETE - Delete staff member
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const staff = await prisma.staff.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!staff) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    // Delete user (cascades to staff and staffSubject)
    await prisma.user.delete({
      where: { id: staff.userId },
    });

    return NextResponse.json({ message: "Staff deleted successfully" });
  } catch (error) {
    console.error("Error deleting staff:", error);
    return NextResponse.json({ error: "Failed to delete staff" }, { status: 500 });
  }
}
