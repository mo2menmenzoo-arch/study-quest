import type { LevelConfig, LevelReward, XpEvent, XpSource } from "@/types";

// ─── Level Configuration ──────────────────────────────────────

const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, xpRequired: 0, title: "Novice", rewards: [] },
  { level: 2, xpRequired: 100, title: "Apprentice", rewards: [{ type: "skill_point", id: "sp", quantity: 2 }] },
  { level: 3, xpRequired: 250, title: "Scholar", rewards: [{ type: "skill_point", id: "sp", quantity: 2 }] },
  { level: 4, xpRequired: 500, title: "Adept", rewards: [{ type: "skill_point", id: "sp", quantity: 3 }] },
  { level: 5, xpRequired: 1000, title: "Sage", rewards: [{ type: "item", id: "xp_boost_potion", quantity: 1 }, { type: "skill_point", id: "sp", quantity: 3 }] },
  { level: 6, xpRequired: 2000, title: "Guardian", rewards: [{ type: "skill_point", id: "sp", quantity: 3 }] },
  { level: 7, xpRequired: 3500, title: "Champion", rewards: [{ type: "skill_point", id: "sp", quantity: 4 }] },
  { level: 8, xpRequired: 5500, title: "Hero", rewards: [{ type: "item", id: "rare_loot_box", quantity: 1 }, { type: "skill_point", id: "sp", quantity: 4 }] },
  { level: 9, xpRequired: 8000, title: "Legend", rewards: [{ type: "skill_point", id: "sp", quantity: 5 }] },
  { level: 10, xpRequired: 12000, title: "Myth", rewards: [{ type: "cosmetic", id: "mythic_aura", quantity: 1 }, { type: "skill_point", id: "sp", quantity: 5 }] },
];

// Extended levels formula-based
function getLevelConfig(level: number): LevelConfig {
  const config = LEVEL_CONFIGS.find((c) => c.level === level);
  if (config) return config;

  // Formula for levels beyond the predefined ones
  const xpRequired = Math.floor(12000 * Math.pow(1.5, level - 10));
  return {
    level,
    xpRequired,
    title: `Elder ${level}`,
    rewards: [
      { type: "skill_point", id: "sp", quantity: Math.min(5 + Math.floor((level - 10) / 5), 15) },
    ],
  };
}

export function getXpForLevel(level: number): number {
  return getLevelConfig(level).xpRequired;
}

export function getLevelTitle(level: number): string {
  return getLevelConfig(level).title;
}

// ─── XP Rewards Map ───────────────────────────────────────────

const XP_REWARDS: Record<XpSource, (base?: number) => number> = {
  quest_complete: (base = 100) => base,
  boss_defeat: (base = 500) => base,
  correct_answer: (base = 25) => base,
  streak_bonus: (base = 50) => base * 2,
  login_reward: (base = 20) => base,
  achievement: (base = 100) => base,
  guild_raid: (base = 300) => base,
  daily_quest: (base = 150) => base,
  perfect_score: (base = 200) => base * 3,
  first_of_day: () => 100,
};

export function calculateXp(source: XpSource, baseAmount?: number): number {
  return XP_REWARDS[source]?.(baseAmount) ?? baseAmount ?? 10;
}

// ─── Level Calculation ────────────────────────────────────────

export function calculateLevel(totalXp: number): { level: number; currentXp: number; xpToNext: number } {
  let level = 1;
  let remainingXp = totalXp;

  while (true) {
    const needed = getXpForLevel(level);
    if (remainingXp < needed) {
      return { level, currentXp: remainingXp, xpToNext: needed };
    }
    remainingXp -= needed;
    level++;
  }
}

export function calculateLevelProgress(totalXp: number): number {
  const { level, currentXp, xpToNext } = calculateLevel(totalXp);
  return xpToNext > 0 ? currentXp / xpToNext : 1;
}

export function checkLevelUp(
  oldTotalXp: number,
  newTotalXp: number
): { leveledUp: boolean; newLevel: number; rewards: LevelReward[] } {
  const oldLevel = calculateLevel(oldTotalXp).level;
  const newLevel = calculateLevel(newTotalXp).level;

  if (newLevel > oldLevel) {
    const rewards: LevelReward[] = [];
    for (let lvl = oldLevel + 1; lvl <= newLevel; lvl++) {
      rewards.push(...getLevelConfig(lvl).rewards);
    }
    return { leveledUp: true, newLevel, rewards };
  }

  return { leveledUp: false, newLevel: oldLevel, rewards: [] };
}

// ─── XP Application ──────────────────────────────────────────

export function applyXp(event: XpEvent): {
  xpGained: number;
  newTotal: number;
  leveledUp: boolean;
  newLevel: number;
  rewards: LevelReward[];
} {
  const baseXp = calculateXp(event.source, event.amount);
  const previousXp = 0; // would come from DB in real system
  const newTotalXp = previousXp + baseXp;
  const levelResult = checkLevelUp(previousXp, newTotalXp);

  return {
    xpGained: baseXp,
    newTotal: newTotalXp,
    ...levelResult,
  };
}

// ─── XP Source Descriptions ───────────────────────────────────

export const XP_SOURCE_LABELS: Record<XpSource, string> = {
  quest_complete: "Quest Completed",
  boss_defeat: "Boss Defeated",
  correct_answer: "Correct Answer",
  streak_bonus: "Streak Bonus",
  login_reward: "Daily Login",
  achievement: "Achievement Unlocked",
  guild_raid: "Guild Raid",
  daily_quest: "Daily Quest",
  perfect_score: "Perfect Score",
  first_of_day: "First Session Bonus",
};

// ─── XP Multipliers ───────────────────────────────────────────

export interface XpMultipliers {
  streakMultiplier: number;
  classMultiplier: number;
  itemMultiplier: number;
  boostMultiplier: number;
}

export function calculateEffectiveXp(
  baseXp: number,
  multipliers: Partial<XpMultipliers>
): number {
  let xp = baseXp;
  if (multipliers.streakMultiplier) xp *= multipliers.streakMultiplier;
  if (multipliers.classMultiplier) xp *= multipliers.classMultiplier;
  if (multipliers.itemMultiplier) xp *= multipliers.itemMultiplier;
  if (multipliers.boostMultiplier) xp *= multipliers.boostMultiplier;
  return Math.floor(xp);
}
