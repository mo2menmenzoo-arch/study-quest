import type { GameEventType } from "@/types";

// ─── Streak Configuration ─────────────────────────────────────

const STREAK_CONFIG = {
  freezeCost: 50, // Gold to buy a streak freeze
  maxFreeze: 3,   // Max consecutive freezes
  rewards: [
    { day: 1, type: "daily_reward" as const, value: { xp: 50, gold: 25 } },
    { day: 3, type: "xp_boost" as const, value: { multiplier: 1.5, duration: 30 } },
    { day: 5, type: "loot_box" as const, value: { rarity: "common" as const } },
    { day: 7, type: "weekly_chest" as const, value: { xp: 500, gold: 200 } },
    { day: 10, type: "xp_boost" as const, value: { multiplier: 2.0, duration: 60 } },
    { day: 14, type: "loot_box" as const, value: { rarity: "uncommon" as const } },
    { day: 21, type: "loot_box" as const, value: { rarity: "rare" as const } },
    { day: 30, type: "monthly_chest" as const, value: { xp: 3000, gold: 1000 } },
    { day: 50, type: "loot_box" as const, value: { rarity: "epic" as const } },
    { day: 100, type: "loot_box" as const, value: { rarity: "legendary" as const } },
  ],
};

export type StreakRewardType = "daily_reward" | "xp_boost" | "loot_box" | "weekly_chest" | "monthly_chest";

interface StreakReward {
  day: number;
  type: StreakRewardType;
  value: Record<string, unknown>;
}

// ─── Streak Calculations ──────────────────────────────────────

export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 365) return 3.0;
  if (streakDays >= 180) return 2.5;
  if (streakDays >= 90) return 2.0;
  if (streakDays >= 30) return 1.75;
  if (streakDays >= 14) return 1.5;
  if (streakDays >= 7) return 1.25;
  return 1.0;
}

export function getStreakMilestone(streakDays: number): StreakReward | null {
  return STREAK_CONFIG.rewards.find((r) => r.day === streakDays) ?? null;
}

export function getNextMilestone(streakDays: number): StreakReward | null {
  return STREAK_CONFIG.rewards.find((r) => r.day > streakDays) ?? null;
}

export function getDaysToNextMilestone(streakDays: number): number {
  const next = getNextMilestone(streakDays);
  return next ? next.day - streakDays : 0;
}

export function getStreakTier(streakDays: number): { title: string; icon: string; color: string } {
  if (streakDays >= 365) return { title: "Eternal Flame", icon: "flame", color: "text-orange-400" };
  if (streakDays >= 100) return { title: "Centurion", icon: "sun", color: "text-yellow-400" };
  if (streakDays >= 50) return { title: "Unstoppable", icon: "zap", color: "text-purple-400" };
  if (streakDays >= 30) return { title: "Dedicated", icon: "star", color: "text-blue-400" };
  if (streakDays >= 14) return { title: "Committed", icon: "heart", color: "text-green-400" };
  if (streakDays >= 7) return { title: "Consistent", icon: "trending-up", color: "text-cyan-400" };
  return { title: "Getting Started", icon: "play", color: "text-gray-400" };
}

// ─── Streak Events ────────────────────────────────────────────

export function getStreakEventType(streakDays: number): GameEventType | null {
  if (streakDays === 7) return "streak_milestone";
  if (streakDays === 30) return "streak_milestone";
  if (streakDays === 100) return "streak_milestone";
  if (streakDays === 365) return "streak_milestone";
  return null;
}

export function calculateDailyStreak(
  lastLoginDate: Date | null,
  currentStreak: number
): { newStreak: number; frozen: boolean; reset: boolean } {
  if (!lastLoginDate) return { newStreak: 1, frozen: false, reset: false };

  const now = new Date();
  const last = new Date(lastLoginDate);
  const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // Same day, maintain streak
    return { newStreak: currentStreak, frozen: false, reset: false };
  }

  if (diffDays === 1) {
    // Next day, increment
    return { newStreak: currentStreak + 1, frozen: false, reset: false };
  }

  if (diffDays <= STREAK_CONFIG.maxFreeze + 1) {
    // Can use a freeze
    return { newStreak: currentStreak, frozen: true, reset: false };
  }

  // Streak broken
  return { newStreak: 0, frozen: false, reset: true };
}
