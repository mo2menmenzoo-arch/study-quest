import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const quests = await prisma.quest.findMany({
      where: { userId: session.user.id },
      include: { objectives: true, subject: { select: { name: true } } },
      orderBy: { orderIndex: "asc" },
    });

    return NextResponse.json({ success: true, data: quests });
  } catch (error) {
    console.error("Quests fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch quests" }, { status: 500 });
  }
}
