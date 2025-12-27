import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isStaff = session.user.role === "STAFF";
    const staffSubjectIds = session.user.subjects?.map((s: { id: string }) => s.id) || [];

    // Build where clause for staff filtering
    const where = isStaff && staffSubjectIds.length > 0
      ? { id: { in: staffSubjectIds } }
      : {};

    const subjects = await prisma.subject.findMany({
      where,
      orderBy: [{ class: { name: "asc" } }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        class: {
          select: {
            id: true,
            name: true,
            section: true,
          },
        },
      },
    });

    return NextResponse.json({ subjects });
  } catch (error) {
    console.error("Error fetching subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch subjects" },
      { status: 500 }
    );
  }
}
