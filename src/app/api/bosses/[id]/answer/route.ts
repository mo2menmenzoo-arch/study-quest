import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { processBossAnswer } from "@/lib/game/boss-engine";
import type { BossFight } from "@/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { answer, correct } = await request.json();

    const boss = await prisma.bossFight.findFirst({
      where: { id, userId: session.user.id, status: "active" },
    });

    if (!boss) {
      return NextResponse.json({ success: false, error: "No active boss fight" }, { status: 404 });
    }

    // Process the answer
    const result = processBossAnswer(
      {
        ...boss,
        status: boss.status as BossFight["status"],
        phases: [],
        rewards: { xp: boss.xpReward, gold: boss.goldReward, items: [] },
      } as BossFight,
      correct ?? (answer ? true : false),
      boss.difficulty as BossFight["difficulty"]
    );

    // Update boss state
    const newStatus = result.bossDefeated ? "defeated" : result.playerDefeated ? "failed" : "active";

    await prisma.bossFight.update({
      where: { id },
      data: {
        bossHp: Math.max(0, boss.bossHp - result.bossDamage),
        playerHp: Math.max(0, boss.playerHp - result.playerDamage),
        currentPhase: result.newPhase ? result.newPhase.phase + 1 : boss.currentPhase,
        status: newStatus,
        completedAt: newStatus !== "active" ? new Date() : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      data: { ...result, status: newStatus },
    });
  } catch (error) {
    console.error("Boss answer error:", error);
    return NextResponse.json({ success: false, error: "Processing failed" }, { status: 500 });
  }
}
