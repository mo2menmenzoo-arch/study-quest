import type { Achievement, AchievementCategory, AchievementTier, AchievementRequirement } from "@/types";
import { generateId } from "@/lib/utils/cn";

// ─── Achievement Definitions ──────────────────────────────────

const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  // Quest Achievements
  {
    id: "first_quest", name: "First Steps", description: "Complete your first quest",
    icon: "scroll", tier: "bronze", category: "quest",
    requirements: [{ type: "quests_completed", target: 1 }],
    reward: { xp: 100 }, secret: false,
  },
  {
    id: "quest_slayer", name: "Quest Slayer", description: "Complete 50 quests",
    icon: "swords", tier: "silver", category: "quest",
    requirements: [{ type: "quests_completed", target: 50 }],
    reward: { xp: 500, title: "Quest Slayer" }, secret: false,
  },
  {
    id: "quest_legend", name: "Quest Legend", description: "Complete 500 quests",
    icon: "crown", tier: "gold", category: "quest",
    requirements: [{ type: "quests_completed", target: 500 }],
    reward: { xp: 2000, title: "Legendary Quester" }, secret: false,
  },
  {
    id: "perfect_quest", name: "Flawless Victory", description: "Complete a quest with 100% accuracy",
    icon: "target", tier: "silver", category: "quest",
    requirements: [{ type: "perfect_quests", target: 1 }],
    reward: { xp: 300 }, secret: false,
  },

  // Boss Achievements
  {
    id: "first_boss", name: "Boss Slayer", description: "Defeat your first boss",
    icon: "skull", tier: "bronze", category: "boss",
    requirements: [{ type: "bosses_defeated", target: 1 }],
    reward: { xp: 200 }, secret: false,
  },
  {
    id: "boss_hunter", name: "Boss Hunter", description: "Defeat 25 bosses",
    icon: "dragon", tier: "silver", category: "boss",
    requirements: [{ type: "bosses_defeated", target: 25 }],
    reward: { xp: 800, title: "Boss Hunter" }, secret: false,
  },
  {
    id: "boss_conqueror", name: "Conqueror", description: "Defeat 100 bosses",
    icon: "trophy", tier: "gold", category: "boss",
    requirements: [{ type: "bosses_defeated", target: 100 }],
    reward: { xp: 3000, title: "The Conqueror" }, secret: false,
  },
  {
    id: "no_damage_boss", name: "Untouchable", description: "Defeat a boss without taking damage",
    icon: "shield", tier: "gold", category: "boss",
    requirements: [{ type: "no_damage_bosses", target: 1 }],
    reward: { xp: 1000, itemId: "focus_elixir" }, secret: false,
  },

  // Streak Achievements
  {
    id: "streak_7", name: "Week Warrior", description: "Maintain a 7-day streak",
    icon: "flame", tier: "bronze", category: "streak",
    requirements: [{ type: "streak_days", target: 7 }],
    reward: { xp: 300 }, secret: false,
  },
  {
    id: "streak_30", name: "Monthly Master", description: "Maintain a 30-day streak",
    icon: "flame", tier: "silver", category: "streak",
    requirements: [{ type: "streak_days", target: 30 }],
    reward: { xp: 1500, title: "Streak Master" }, secret: false,
  },
  {
    id: "streak_100", name: "Centurion", description: "Maintain a 100-day streak",
    icon: "sun", tier: "gold", category: "streak",
    requirements: [{ type: "streak_days", target: 100 }],
    reward: { xp: 5000, title: "The Unstoppable" }, secret: false,
  },
  {
    id: "streak_365", name: "Year of Knowledge", description: "Maintain a 365-day streak",
    icon: "star", tier: "platinum", category: "streak",
    requirements: [{ type: "streak_days", target: 365 }],
    reward: { xp: 20000, title: "Eternal Scholar", cosmeticId: "eternal_flame" }, secret: false,
  },

  // Mastery Achievements
  {
    id: "first_mastery", name: "First Spark", description: "Master your first concept",
    icon: "sparkles", tier: "bronze", category: "mastery",
    requirements: [{ type: "concepts_mastered", target: 1 }],
    reward: { xp: 100 }, secret: false,
  },
  {
    id: "mastery_100", name: "Century of Knowledge", description: "Master 100 concepts",
    icon: "brain", tier: "silver", category: "mastery",
    requirements: [{ type: "concepts_mastered", target: 100 }],
    reward: { xp: 1000, title: "Knowledge Seeker" }, secret: false,
  },
  {
    id: "mastery_1000", name: "Wisdom Incarnate", description: "Master 1000 concepts",
    icon: "book-heart", tier: "gold", category: "mastery",
    requirements: [{ type: "concepts_mastered", target: 1000 }],
    reward: { xp: 10000, title: "Wisdom Incarnate" }, secret: false,
  },

  // Level Achievements
  {
    id: "level_5", name: "Rising Star", description: "Reach level 5",
    icon: "arrow-up", tier: "bronze", category: "special",
    requirements: [{ type: "player_level", target: 5 }],
    reward: { xp: 200 }, secret: false,
  },
  {
    id: "level_10", name: "Double Digits", description: "Reach level 10",
    icon: "star", tier: "silver", category: "special",
    requirements: [{ type: "player_level", target: 10 }],
    reward: { xp: 1000, title: "Rising Legend" }, secret: false,
  },
  {
    id: "level_25", name: "Knowledge Titan", description: "Reach level 25",
    icon: "crown", tier: "gold", category: "special",
    requirements: [{ type: "player_level", target: 25 }],
    reward: { xp: 5000, title: "Knowledge Titan" }, secret: false,
  },
  {
    id: "level_50", name: "Mythic Scholar", description: "Reach level 50",
    icon: "crown", tier: "platinum", category: "special",
    requirements: [{ type: "player_level", target: 50 }],
    reward: { xp: 25000, title: "Mythic Scholar", cosmeticId: "mythic_aura" }, secret: false,
  },

  // Hidden Achievements
  {
    id: "night_owl", name: "Night Owl", description: "Study 3 hours after midnight",
    icon: "moon", tier: "silver", category: "hidden",
    requirements: [{ type: "night_sessions", target: 1 }],
    reward: { xp: 500, title: "Night Owl" }, secret: true,
  },
  {
    id: "speed_demon", name: "Speed Demon", description: "Answer 10 questions correctly in under 5 seconds each",
    icon: "zap", tier: "silver", category: "hidden",
    requirements: [{ type: "fast_answers", target: 10 }],
    reward: { xp: 500 }, secret: true,
  },
  {
    id: "phoenix", name: "The Phoenix", description: "Return after a 30-day break and complete a quest",
    icon: "flame", tier: "gold", category: "hidden",
    requirements: [{ type: "return_after_break", target: 1 }],
    reward: { xp: 2000, title: "The Phoenix" }, secret: true,
  },
  {
    id: "polymath", name: "Polymath", description: "Master subjects in 5 different world themes",
    icon: "globe", tier: "platinum", category: "hidden",
    requirements: [{ type: "world_themes_mastered", target: 5 }],
    reward: { xp: 10000, title: "Polymath" }, secret: true,
  },
];

// ─── Achievement Engine ───────────────────────────────────────

export function getAllAchievements(): Achievement[] {
  return ACHIEVEMENT_DEFINITIONS;
}

export function getAchievementsByCategory(category: AchievementCategory): Achievement[] {
  return ACHIEVEMENT_DEFINITIONS.filter((a) => a.category === category);
}

export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id);
}

export function checkAchievementProgress(
  achievement: Achievement,
  userStats: Record<string, number>
): { completed: boolean; progress: number; total: number } {
  let totalProgress = 0;
  let totalTarget = 0;

  for (const req of achievement.requirements) {
    const current = userStats[req.type] ?? 0;
    totalProgress += Math.min(current, req.target);
    totalTarget += req.target;
  }

  return {
    completed: totalProgress >= totalTarget,
    progress: totalProgress,
    total: totalTarget,
  };
}

export function checkAllAchievements(
  userStats: Record<string, number>,
  existingAchievementIds: string[]
): Achievement[] {
  return ACHIEVEMENT_DEFINITIONS.filter(
    (a) => !existingAchievementIds.includes(a.id) &&
      a.requirements.every((req) => (userStats[req.type] ?? 0) >= req.target)
  );
}

export const ACHIEVEMENT_TIER_ORDER: AchievementTier[] = ["bronze", "silver", "gold", "platinum"];

export function getTierColor(tier: AchievementTier): string {
  const colors: Record<AchievementTier, string> = {
    bronze: "text-amber-600",
    silver: "text-slate-300",
    gold: "text-yellow-400",
    platinum: "text-cyan-300",
  };
  return colors[tier];
}

export function getTierBgColor(tier: AchievementTier): string {
  const colors: Record<AchievementTier, string> = {
    bronze: "bg-amber-900/30 border-amber-700/50",
    silver: "bg-slate-800/30 border-slate-600/50",
    gold: "bg-yellow-900/30 border-yellow-600/50",
    platinum: "bg-cyan-900/30 border-cyan-600/50",
  };
  return colors[tier];
}
