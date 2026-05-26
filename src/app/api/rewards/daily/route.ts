import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { calculateDailyStreak } from "@/lib/game/streak-engine";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Check if already claimed today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existing = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId: session.user.id, date: today } },
    });

    if (existing?.rewardsClaimed) {
      return NextResponse.json({ success: false, error: "Daily reward already claimed" }, { status: 400 });
    }

    // Calculate streak
    const { newStreak } = calculateDailyStreak(user.lastLoginAt, user.streakDays);

    // Update user
    await prisma.user.update({
      where: { id: session.user.id },
      data: { streakDays: newStreak, lastLoginAt: new Date(), totalXp: { increment: 50 + newStreak * 10 } },
    });

    // Create daily log
    await prisma.dailyLog.upsert({
      where: { userId_date: { userId: session.user.id, date: today } },
      create: {
        userId: session.user.id,
        date: today,
        xpEarned: 50 + newStreak * 10,
        streakDay: newStreak,
        rewardsClaimed: true,
      },
      update: {
        xpEarned: 50 + newStreak * 10,
        streakDay: newStreak,
        rewardsClaimed: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        xpEarned: 50 + newStreak * 10,
        streakDays: newStreak,
        message: newStreak > 0 ? `${newStreak} day streak!` : "Daily reward claimed!",
      },
    });
  } catch (error) {
    console.error("Daily reward error:", error);
    return NextResponse.json({ success: false, error: "Failed to claim reward" }, { status: 500 });
  }
}
