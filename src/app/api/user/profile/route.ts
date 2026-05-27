import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const [user, subjectCount, questCount, bossCount, achievementCount, achievements, events] = await Promise.all([
      prisma.user.findUnique({ where: { id: session.user.id } }),
      prisma.subject.count({ where: { userId: session.user.id } }),
      prisma.quest.count({ where: { userId: session.user.id, status: "completed" } }),
      prisma.bossFight.count({ where: { userId: session.user.id, status: "defeated" } }),
      prisma.userAchievement.count({ where: { userId: session.user.id, completed: true } }),
      prisma.userAchievement.findMany({
        where: { userId: session.user.id, completed: true },
        take: 3,
        orderBy: { completedAt: "desc" },
        include: { achievement: true },
      }),
      prisma.gameEvent.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        gameClass: user.gameClass,
        level: user.level,
        totalXp: user.totalXp,
        adventurerRank: user.adventurerRank,
        streakDays: user.streakDays,
        longestStreak: user.longestStreak,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        stats: {
          subjects: subjectCount,
          questsDone: questCount,
          bossesDefeated: bossCount,
          achievementsUnlocked: achievementCount,
        },
        recentAchievements: achievements.map((ua) => ({
          id: ua.achievement.id,
          name: ua.achievement.name,
          description: ua.achievement.description,
          tier: ua.achievement.tier,
          icon: ua.achievement.icon,
        })),
        events: events.map((e) => ({
          id: e.id,
          type: e.type,
          title: e.title,
          description: e.description,
          read: e.read,
          createdAt: e.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch profile" }, { status: 500 });
  }
}
