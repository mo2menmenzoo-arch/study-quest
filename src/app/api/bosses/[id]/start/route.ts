import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateBoss, initializeBossFight } from "@/lib/game/boss-engine";
import { vectorStore } from "@/lib/ai/rag";
import { prisma } from "@/lib/db/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id: subjectId } = await params;

    // Check if active boss exists
    const existing = await prisma.bossFight.findFirst({
      where: { subjectId, userId: session.user.id, status: "active" },
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        data: { boss: existing, message: "Continuing existing boss fight" },
      });
    }

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) {
      return NextResponse.json({ success: false, error: "Subject not found" }, { status: 404 });
    }

    // Generate boss
    const boss = generateBoss({
      subjectId,
      userId: session.user.id,
      topic: subject.name,
      difficulty: 3,
    });

    const initializedBoss = initializeBossFight(boss);

    await prisma.bossFight.create({
      data: {
        id: initializedBoss.id,
        subjectId,
        userId: session.user.id,
        name: initializedBoss.name,
        title: initializedBoss.title,
        description: initializedBoss.description,
        lore: initializedBoss.lore,
        difficulty: initializedBoss.difficulty,
        currentPhase: initializedBoss.currentPhase,
        maxPhases: initializedBoss.phases.length,
        bossHp: initializedBoss.bossHp,
        maxBossHp: initializedBoss.maxBossHp,
        playerHp: initializedBoss.playerHp,
        maxPlayerHp: initializedBoss.maxPlayerHp,
        status: "active",
        xpReward: initializedBoss.rewards.xp,
        goldReward: initializedBoss.rewards.gold,
        startedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, data: { boss: initializedBoss } });
  } catch (error) {
    console.error("Boss start error:", error);
    return NextResponse.json({ success: false, error: "Boss generation failed" }, { status: 500 });
  }
}
