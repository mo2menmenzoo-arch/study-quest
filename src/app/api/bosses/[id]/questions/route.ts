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

    const boss = await prisma.bossFight.findUnique({ where: { id }, select: { userId: true } });
    if (!boss || boss.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    }

    const questions = await prisma.question.findMany({
      where: { bossFightId: id },
      select: { id: true, text: true, type: true, distractors: true, difficulty: true, hint: true },
      orderBy: { createdAt: "asc" },
    });

    const mapped = questions.map((q) => ({
      id: q.id,
      text: q.text,
      type: q.type,
      options: (q.distractors as string[]) ?? [],
      difficulty: q.difficulty,
      hint: q.hint,
    }));

    return NextResponse.json({ success: true, data: mapped });
  } catch (error) {
    console.error("Fetch boss questions error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch questions" }, { status: 500 });
  }
}
