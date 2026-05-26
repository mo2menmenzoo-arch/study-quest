import type { Quest, QuestObjective, QuestType, QuestStatus, Difficulty, QuestReward } from "@/types";
import { generateId } from "@/lib/utils/cn";

// ─── Quest Templates ──────────────────────────────────────────

interface QuestTemplate {
  type: QuestType;
  objectiveCount: [number, number]; // min, max
  xpMultiplier: number;
  goldMultiplier: number;
}

const QUEST_TEMPLATES: Record<QuestType, QuestTemplate> = {
  main_story: { type: "main_story", objectiveCount: [2, 4], xpMultiplier: 1.5, goldMultiplier: 1.2 },
  side_quest: { type: "side_quest", objectiveCount: [1, 3], xpMultiplier: 1.0, goldMultiplier: 1.5 },
  daily: { type: "daily", objectiveCount: [1, 2], xpMultiplier: 2.0, goldMultiplier: 1.0 },
  review: { type: "review", objectiveCount: [1, 2], xpMultiplier: 1.0, goldMultiplier: 0.5 },
  challenge: { type: "challenge", objectiveCount: [3, 5], xpMultiplier: 2.5, goldMultiplier: 2.0 },
  boss_preparation: { type: "boss_preparation", objectiveCount: [2, 3], xpMultiplier: 1.2, goldMultiplier: 1.0 },
};

// ─── Quest Generator ──────────────────────────────────────────

export interface GenerateQuestParams {
  subjectId: string;
  userId: string;
  type: QuestType;
  difficulty: Difficulty;
  chapter?: number;
  topic?: string;
  zoneId?: string;
  orderIndex?: number;
}

export function generateQuest(params: GenerateQuestParams): Quest {
  const template = QUEST_TEMPLATES[params.type];
  const objectives = generateObjectives(template, params.difficulty);

  return {
    id: generateId(),
    subjectId: params.subjectId,
    userId: params.userId,
    title: generateTitle(params),
    description: generateDescription(params),
    lore: generateLore(params),
    type: params.type,
    difficulty: params.difficulty,
    status: "available",
    objectives,
    rewards: generateRewards(template, params.difficulty),
    xpReward: calculateBaseXp(template, params.difficulty),
    goldReward: calculateBaseGold(template, params.difficulty),
    timeLimit: params.type === "challenge" ? 300 : params.type === "daily" ? 600 : undefined,
    zoneId: params.zoneId,
    orderIndex: params.orderIndex,
    createdAt: new Date(),
  };
}

function generateObjectives(template: QuestTemplate, difficulty: Difficulty): QuestObjective[] {
  const count = Math.floor(Math.random() * (template.objectiveCount[1] - template.objectiveCount[0] + 1)) + template.objectiveCount[0];
  const types: QuestObjective["type"][] = ["answer_questions", "achieve_score", "defeat_minions", "collect_items"];

  return Array.from({ length: count }, (_, i) => ({
    id: generateId(),
    type: types[i % types.length],
    description: getObjectiveDescription(types[i % types.length], difficulty),
    target: 3 + difficulty * 2,
    current: 0,
  }));
}

function getObjectiveDescription(type: QuestObjective["type"], difficulty: Difficulty): string {
  const descriptions: Record<QuestObjective["type"], string[]> = {
    answer_questions: [
      "Answer questions correctly to prove your knowledge",
      "Demonstrate your understanding by answering questions",
      "Show your mastery through correct answers",
    ],
    achieve_score: [
      "Achieve a score of at least 80% on this quest",
      "Maintain a high accuracy to succeed",
      "Prove your expertise with exceptional scores",
    ],
    defeat_minions: [
      "Defeat the knowledge minions blocking your path",
      "Clear the area of conceptual enemies",
      "Overcome the challenges that stand in your way",
    ],
    collect_items: [
      "Collect knowledge relics scattered throughout the zone",
      "Gather ancient wisdom artifacts",
      "Find and collect the lost knowledge shards",
    ],
  };

  const pool = descriptions[type];
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateTitle(params: GenerateQuestParams): string {
  const titles: Record<QuestType, string[]> = {
    main_story: [
      "The Awakening",
      "Path of Knowledge",
      "The Silent Library",
      "Echoes of Wisdom",
      "The Forgotten Chapter",
    ],
    side_quest: [
      "Lost Knowledge",
      "The Scholar's Request",
      "Hidden Truths",
      "Ancient Puzzles",
      "The Missing Piece",
    ],
    daily: [
      "Daily Discipline",
      "Practice Makes Perfect",
      "Today's Challenge",
      "Daily Wisdom",
    ],
    review: [
      "Memory Reinforcement",
      "The Recall Protocol",
      "Knowledge Maintenance",
      "Strengthening Foundations",
    ],
    challenge: [
      "Trial by Knowledge",
      "The Gauntlet",
      "Extreme Learning",
      "The Ultimate Test",
    ],
    boss_preparation: [
      "Preparing for Battle",
      "Sharpen Your Skills",
      "Pre-War Strategy",
      "Gathering Strength",
    ],
  };

  const pool = titles[params.type];
  const base = pool[Math.floor(Math.random() * pool.length)];
  return params.topic ? `${base}: ${params.topic}` : base;
}

function generateDescription(params: GenerateQuestParams): string {
  const descriptions = [
    "Embark on a journey through the realms of knowledge. Your wisdom will be tested.",
    "The path to mastery is paved with challenges. Face them with courage and intellect.",
    "Ancient knowledge awaits those brave enough to seek it. Begin your quest.",
    "In the world of ideas, you are the hero. Let your learning be your weapon.",
    "Every question answered is a step toward enlightenment. Continue your journey.",
  ];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

function generateLore(params: GenerateQuestParams): string {
  const lore = [
    `The ancient texts speak of a great knowledge hidden within the ${params.topic || "unknown"} realm. Scholars have sought it for generations.`,
    `Legends tell of a powerful artifact of understanding, waiting for one worthy enough to claim its wisdom. The ${params.topic || "path"} calls to you.`,
    `In the age of enlightenment, the guardians of knowledge test all who seek to grow. Your journey through ${params.topic || "these lands"} begins now.`,
  ];
  return lore[Math.floor(Math.random() * lore.length)];
}

function generateRewards(
  template: QuestTemplate,
  difficulty: Difficulty
): QuestReward {
  return {
    xp: calculateBaseXp(template, difficulty),
    gold: calculateBaseGold(template, difficulty),
    abilityPoints: difficulty >= 4 ? 1 : undefined,
  };
}

function calculateBaseXp(template: QuestTemplate, difficulty: Difficulty): number {
  return Math.floor(100 * template.xpMultiplier * (1 + (difficulty - 1) * 0.5));
}

function calculateBaseGold(template: QuestTemplate, difficulty: Difficulty): number {
  return Math.floor(50 * template.goldMultiplier * (1 + (difficulty - 1) * 0.3));
}

// ─── Quest Status Management ──────────────────────────────────

export function updateQuestObjective(
  quest: Quest,
  objectiveType: QuestObjective["type"],
  progress: number = 1
): Quest {
  const updatedObjectives = quest.objectives.map((obj) => {
    if (obj.type === objectiveType && !obj.completed) {
      const current = obj.current + progress;
      const completed = current >= obj.target;
      return { ...obj, current, completed };
    }
    return obj;
  });

  const allCompleted = updatedObjectives.every((obj) => obj.completed);
  return {
    ...quest,
    objectives: updatedObjectives,
    status: allCompleted ? "completed" : "active",
    completedAt: allCompleted ? new Date() : undefined,
  };
}

export function calculateQuestCompletion(
  quest: Quest,
  score: number,
  totalQuestions: number
): { xpEarned: number; goldEarned: number; perfectBonus: boolean } {
  const accuracy = score / totalQuestions;
  const perfectBonus = accuracy >= 1;
  const xpEarned = Math.floor(quest.xpReward * (perfectBonus ? 1.5 : accuracy));
  const goldEarned = Math.floor(quest.goldReward * (perfectBonus ? 2 : accuracy));
  return { xpEarned, goldEarned, perfectBonus };
}
