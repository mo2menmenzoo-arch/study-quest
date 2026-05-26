import type { BossFight, BossPhase, BossSpecialAttack, QuestionType, Difficulty } from "@/types";
import { generateId, randomBetween } from "@/lib/utils/cn";

// ─── Boss Config ──────────────────────────────────────────────

interface BossTemplate {
  nameTemplates: string[];
  titleTemplates: string[];
  phases: number;
  baseHp: number;
  baseDamage: number;
}

const BOSS_TEMPLATES: Record<string, BossTemplate> = {
  general: {
    nameTemplates: [
      "The {topic} Lich",
      "Lord of {topic}",
      "The {topic} Guardian",
      "Elder {topic} Mage",
      "The {topic} Overlord",
      "Primal {topic} Entity",
      "The {topic} Colossus",
      "The {topic} Phantom",
    ],
    titleTemplates: [
      "Master of Knowledge",
      "Guardian of Wisdom",
      "The Eternal Scholar",
      "The Knowledge Tyrant",
      "The Information Warden",
      "The Conceptual Nightmare",
    ],
    phases: 3,
    baseHp: 100,
    baseDamage: 10,
  },
};

const SPECIAL_ATTACKS: BossSpecialAttack[] = [
  {
    name: "Time Warp",
    description: "The boss warps time, reducing answer time by 50%",
    effect: "timer_reduction",
    triggerCondition: "phase_2_start",
  },
  {
    name: "Knowledge Drain",
    description: "The boss drains your knowledge, increasing difficulty",
    effect: "damage_boost",
    triggerCondition: "phase_2_start",
  },
  {
    name: "Chaos Theory",
    description: "The boss creates confusion with multi-answer questions",
    effect: "multi_answer",
    triggerCondition: "phase_3_start",
  },
  {
    name: "Mind Fog",
    description: "Distracting information clouds your judgment",
    effect: "distraction",
    triggerCondition: "phase_3_start",
  },
];

// ─── Boss Generation ──────────────────────────────────────────

export interface GenerateBossParams {
  subjectId: string;
  userId: string;
  topic?: string;
  difficulty: Difficulty;
  chapter?: number;
  phaseCount?: number;
  zoneId?: string;
}

export function generateBoss(params: GenerateBossParams): BossFight {
  const template = BOSS_TEMPLATES.general;
  const phaseCount = params.phaseCount || template.phases;
  const bossName = generateBossName(template, params.topic);
  const phases = generatePhases(phaseCount, params.difficulty);

  const totalHp = calculateBossHp(params.difficulty, template.baseHp);
  const playerHp = calculatePlayerHp(params.difficulty);

  return {
    id: generateId(),
    subjectId: params.subjectId,
    userId: params.userId,
    name: bossName.name,
    title: bossName.title,
    description: generateDescription(params, bossName),
    lore: generateLore(params, bossName),
    difficulty: params.difficulty,
    phases,
    currentPhase: 1,
    maxPhases: phaseCount,
    bossHp: totalHp,
    maxBossHp: totalHp,
    playerHp,
    maxPlayerHp: playerHp,
    status: "available",
    rewards: generateRewards(params.difficulty),
    xpReward: 300 + params.difficulty * 150,
    goldReward: 100 + params.difficulty * 100,
    zoneId: params.zoneId,
  };
}

export function initializeBossFight(boss: BossFight): BossFight {
  return {
    ...boss,
    status: "active",
    currentPhase: 1,
    bossHp: boss.maxBossHp,
    playerHp: boss.maxPlayerHp,
    startedAt: new Date(),
  };
}

interface BossNameResult {
  name: string;
  title: string;
}

function generateBossName(template: BossTemplate, topic?: string): BossNameResult {
  const nameTemplate = template.nameTemplates[Math.floor(Math.random() * template.nameTemplates.length)];
  const title = template.titleTemplates[Math.floor(Math.random() * template.titleTemplates.length)];

  const name = nameTemplate.replace("{topic}", topic || "Knowledge");

  return { name, title };
}

function generatePhases(count: number, difficulty: Difficulty): BossPhase[] {
  const phaseTypes: QuestionType[][] = [
    ["mcq", "true_false"],
    ["mcq", "short_answer", "multi_select"],
    ["short_answer", "ordering", "multi_select"],
  ];

  return Array.from({ length: count }, (_, i) => {
    const hpThreshold = count > 1 ? Math.round(100 * (1 - i / count)) : 100;
    return {
      phase: i + 1,
      name: getPhaseName(i + 1),
      description: getPhaseDescription(i + 1),
      bossHpThreshold: hpThreshold,
      questionCount: 5 + i * 3 + difficulty,
      questionTypes: phaseTypes[Math.min(i, phaseTypes.length - 1)],
      timePerQuestion: Math.max(15, 30 - i * 5 - difficulty * 2),
      specialAttack: i > 0 ? SPECIAL_ATTACKS[Math.floor(Math.random() * SPECIAL_ATTACKS.length)] : undefined,
    };
  });
}

function getPhaseName(phase: number): string {
  const names = [
    "The Awakening",
    "The Descent",
    "The Final Stand",
    "The Reckoning",
    "The Apex",
  ];
  return names[Math.min(phase - 1, names.length - 1)];
}

function getPhaseDescription(phase: number): string {
  const descriptions = [
    "The boss tests your fundamental knowledge. Simple questions, but relentless.",
    "The boss grows more aggressive. Questions become complex and interconnected.",
    "The boss unleashes its full power. Only true mastery will prevail.",
  ];
  return descriptions[Math.min(phase - 1, descriptions.length - 1)];
}

function calculateBossHp(difficulty: Difficulty, baseHp: number): number {
  return baseHp + difficulty * 30 + Math.floor(Math.random() * 20);
}

function calculatePlayerHp(difficulty: Difficulty): number {
  return Math.max(50, 100 - difficulty * 10);
}

function generateDescription(params: GenerateBossParams, bossName: BossNameResult): string {
  return `The ${bossName.title} known as ${bossName.name} guards the secrets of ${params.topic || "ancient knowledge"}. Only through mastery of the material can you hope to prevail.`;
}

function generateLore(params: GenerateBossParams, bossName: BossNameResult): string {
  return `Legends speak of ${bossName.name}, the ${bossName.title}. For centuries, it has tested those who seek the deeper truths of ${params.topic || "knowledge"}. Many have tried. Few have succeeded. Your journey has brought you here, to the threshold of mastery. The ${bossName.name} senses your presence and stirs from its slumber...`;
}

function generateRewards(difficulty: Difficulty) {
  return {
    xp: 300 + difficulty * 150,
    gold: 100 + difficulty * 100,
    items: ["knowledge_crystal", difficulty >= 4 ? "rare_artifact" : "common_relic"].filter(Boolean) as string[],
  };
}

// ─── Boss Fight Mechanics ─────────────────────────────────────

export interface BossActionResult {
  correct: boolean;
  bossDamage: number;
  playerDamage: number;
  phaseChanged: boolean;
  bossDefeated: boolean;
  playerDefeated: boolean;
  newPhase?: BossPhase;
  specialAttack?: BossSpecialAttack;
}

export function processBossAnswer(
  boss: BossFight,
  correct: boolean,
  difficulty: Difficulty
): BossActionResult {
  const currentPhase = boss.phases[boss.currentPhase - 1];
  const baseDamage = 5 + difficulty * 3;

  const bossDamage = correct ? baseDamage + Math.floor(Math.random() * 10) : 0;
  const playerDamage = correct ? 0 : Math.max(5, baseDamage - 2);

  const newBossHp = Math.max(0, boss.bossHp - bossDamage);
  const newPlayerHp = Math.max(0, boss.playerHp - playerDamage);

  const bossDefeated = newBossHp <= 0;
  const playerDefeated = newPlayerHp <= 0;

  // Check phase transition
  const nextPhaseIndex = boss.phases.findIndex(
    (p) => p.phase > boss.currentPhase && p.bossHpThreshold >= (newBossHp / boss.maxBossHp) * 100
  );

  const phaseChanged = nextPhaseIndex >= 0;
  const newPhase = phaseChanged ? boss.phases[nextPhaseIndex] : undefined;

  // Trigger special attack on phase change
  const specialAttack = phaseChanged ? currentPhase.specialAttack : undefined;

  return {
    correct,
    bossDamage,
    playerDamage,
    phaseChanged,
    bossDefeated,
    playerDefeated,
    newPhase,
    specialAttack,
  };
}

export function getPhaseQuestionCount(boss: BossFight): number {
  const phase = boss.phases[boss.currentPhase - 1];
  return phase?.questionCount ?? 5;
}

export function getPhaseTimeLimit(boss: BossFight): number {
  const phase = boss.phases[boss.currentPhase - 1];
  return phase?.timePerQuestion ?? 30;
}

export function isBossDefeated(boss: BossFight): boolean {
  return boss.bossHp <= 0 || boss.status === "defeated";
}

export function isPlayerDefeated(boss: BossFight): boolean {
  return boss.playerHp <= 0 || boss.status === "failed";
}

export function calculateBossScore(boss: BossFight): number {
  if (boss.status === "defeated") return 100;
  if (boss.status === "failed") return 0;
  return Math.round((boss.bossHp / boss.maxBossHp) * 100);
}
