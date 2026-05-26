import type { QuestReward, GameEvent, GameEventType } from "@/types";
import { generateId } from "@/lib/utils/cn";

// ─── Reward Calculation ───────────────────────────────────────

export interface CalculatedReward {
  xp: number;
  gold: number;
  items: { itemId: string; quantity: number }[];
  events: GameEvent[];
}

export interface RewardModifiers {
  xpMultiplier?: number;
  goldMultiplier?: number;
  luckBonus?: number;
  streakMultiplier?: number;
}

export function calculateQuestRewards(
  baseReward: QuestReward,
  accuracy: number,
  modifiers?: RewardModifiers
): CalculatedReward {
  const xpMult = modifiers?.xpMultiplier ?? 1;
  const goldMult = modifiers?.goldMultiplier ?? 1;
  const streakMult = modifiers?.streakMultiplier ?? 1;
  const perfectBonus = accuracy >= 1;

  const xp = Math.floor(baseReward.xp * xpMult * streakMult * (perfectBonus ? 1.5 : accuracy));
  const gold = Math.floor(baseReward.gold * goldMult * (perfectBonus ? 2 : accuracy));

  const events: GameEvent[] = [];

  if (perfectBonus) {
    events.push({
      id: generateId(),
      type: "quest_complete",
      title: "Perfect Score!",
      description: "You answered every question correctly!",
      rewards: { xp: Math.floor(xp * 0.5) },
      timestamp: new Date(),
      read: false,
    });
  }

  return { xp, gold, items: [], events };
}

export function calculateBossRewards(
  baseReward: { xp: number; gold: number; items: string[] },
  score: number,
  modifiers?: RewardModifiers
): CalculatedReward {
  const xpMult = modifiers?.xpMultiplier ?? 1;
  const goldMult = modifiers?.goldMultiplier ?? 1;
  const scoreMult = score / 100;

  const xp = Math.floor(baseReward.xp * xpMult * scoreMult);
  const gold = Math.floor(baseReward.gold * goldMult * scoreMult);

  const events: GameEvent[] = [
    {
      id: generateId(),
      type: "boss_defeated",
      title: "Boss Defeated!",
      description: `You scored ${score}% on this boss fight!`,
      rewards: { xp, gold },
      timestamp: new Date(),
      read: false,
    },
  ];

  return { xp, gold, items: baseReward.items.map((id) => ({ itemId: id, quantity: 1 })), events };
}

export function calculateLevelUpRewards(
  newLevel: number,
  title: string
): CalculatedReward {
  return {
    xp: 0,
    gold: newLevel * 50,
    items: newLevel % 5 === 0 ? [{ itemId: "xp_boost_potion", quantity: 1 }] : [],
    events: [
      {
        id: generateId(),
        type: "level_up",
        title: `Level ${newLevel} - ${title}!`,
        description: `You've reached level ${newLevel} and earned the title "${title}"!`,
        rewards: { xp: 0 },
        timestamp: new Date(),
        read: false,
      },
    ],
  };
}

export function createGameEvent(
  type: GameEventType,
  title: string,
  description: string,
  rewards?: Partial<QuestReward>
): GameEvent {
  return {
    id: generateId(),
    type,
    title,
    description,
    rewards,
    timestamp: new Date(),
    read: false,
  };
}

// ─── Result Formatting ────────────────────────────────────────

export interface RewardSummary {
  totalXp: number;
  totalGold: number;
  items: string[];
  newLevel?: number;
  newTitle?: string;
  achievements: string[];
  events: GameEvent[];
}

export function consolidateRewards(results: CalculatedReward[]): RewardSummary {
  return {
    totalXp: results.reduce((sum, r) => sum + r.xp, 0),
    totalGold: results.reduce((sum, r) => sum + r.gold, 0),
    items: results.flatMap((r) => r.items.map((i) => i.itemId)),
    achievements: [],
    events: results.flatMap((r) => r.events),
  };
}
