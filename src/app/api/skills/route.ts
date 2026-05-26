import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const skills = await prisma.skillAllocation.findMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json({ success: true, data: skills });
  } catch (error) {
    console.error("Skills fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { skillId } = await request.json();

    const existing = await prisma.skillAllocation.findUnique({
      where: { id: `${session.user.id}_${skillId}` },
    });

    if (existing) {
      await prisma.skillAllocation.update({
        where: { id: existing.id },
        data: { level: { increment: 1 } },
      });
    } else {
      await prisma.skillAllocation.create({
        data: {
          id: `${session.user.id}_${skillId}`,
          userId: session.user.id,
          skillId,
          level: 1,
        },
      });
    }

    return NextResponse.json({ success: true, message: "Skill allocated" });
  } catch (error) {
    console.error("Skill allocation error:", error);
    return NextResponse.json({ success: false, error: "Allocation failed" }, { status: 500 });
  }
}
