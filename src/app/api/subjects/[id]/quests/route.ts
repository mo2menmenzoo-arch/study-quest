import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const subject = await prisma.subject.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!subject || subject.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    }

    const quests = await prisma.quest.findMany({
      where: { subjectId: id, userId: session.user.id },
      include: { objectives: true },
      orderBy: { orderIndex: "asc" },
    });

    return NextResponse.json({ success: true, data: quests });
  } catch (error) {
    console.error("Quests fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch quests" }, { status: 500 });
  }
}
