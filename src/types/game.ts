// ─── Core Game Types ───────────────────────────────────────────

export type GameClass = "warrior" | "mage" | "rogue" | "paladin" | "scholar";
export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type QuestionType = "mcq" | "short_answer" | "multi_select" | "ordering" | "true_false";
export type WorldTheme = "fantasy" | "sci_fi" | "noir" | "dark_fantasy" | "cyberpunk" | "elemental";
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
export type AchievementTier = "bronze" | "silver" | "gold" | "platinum";

// ─── User & Profile ────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  image?: string;
  gameClass: GameClass;
  level: number;
  totalXp: number;
  xpToNextLevel: number;
  adventurerRank: number;
  streakDays: number;
  longestStreak: number;
  lastLoginAt: Date;
  createdAt: Date;
}

export interface UserSubjectProgress {
  userId: string;
  subjectId: string;
  level: number;
  totalXp: number;
  conceptsMastered: number;
  totalConcepts: number;
  questsCompleted: number;
  bossesDefeated: number;
  lastSessionAt?: Date;
}

// ─── XP & Leveling ─────────────────────────────────────────────

export interface LevelConfig {
  level: number;
  xpRequired: number;
  title: string;
  rewards: LevelReward[];
}

export interface LevelReward {
  type: "skill_point" | "item" | "cosmetic" | "ability" | "buff";
  id: string;
  quantity: number;
}

export interface XpEvent {
  userId: string;
  amount: number;
  source: XpSource;
  subjectId?: string;
  metadata?: Record<string, unknown>;
}

export type XpSource =
  | "quest_complete"
  | "boss_defeat"
  | "correct_answer"
  | "streak_bonus"
  | "login_reward"
  | "achievement"
  | "guild_raid"
  | "daily_quest"
  | "perfect_score"
  | "first_of_day";

// ─── Quests ────────────────────────────────────────────────────

export interface Quest {
  id: string;
  subjectId: string;
  userId: string;
  title: string;
  description: string;
  lore: string;
  type: QuestType;
  difficulty: Difficulty;
  status: QuestStatus;
  objectives: QuestObjective[];
  rewards: QuestReward;
  xpReward: number;
  goldReward: number;
  timeLimit?: number;
  zoneId?: string | null;
  orderIndex?: number;
  createdAt: Date;
  completedAt?: Date;
}

export type QuestType =
  | "main_story"
  | "side_quest"
  | "daily"
  | "review"
  | "challenge"
  | "boss_preparation";

export type QuestStatus = "locked" | "available" | "active" | "completed" | "failed";

export interface QuestObjective {
  id: string;
  type: "answer_questions" | "achieve_score" | "defeat_minions" | "collect_items";
  description: string;
  target: number;
  current: number;
  completed?: boolean;
}

export interface QuestReward {
  xp: number;
  gold: number;
  items?: string[];
  abilityPoints?: number;
}

// ─── Boss Fights ───────────────────────────────────────────────

export interface BossFight {
  id: string;
  subjectId: string;
  zoneId?: string | null;
  userId: string;
  name: string;
  title: string;
  description: string;
  lore: string | null;
  difficulty: Difficulty;
  phases: BossPhase[];
  currentPhase: number;
  maxPhases: number;
  bossHp: number;
  maxBossHp: number;
  playerHp: number;
  maxPlayerHp: number;
  status: BossStatus;
  rewards: BossReward;
  xpReward: number;
  goldReward: number;
  itemRewards?: string[];
  startedAt?: Date;
  completedAt?: Date;
}

export type BossStatus = "locked" | "available" | "active" | "defeated" | "failed";

export interface BossPhase {
  phase: number;
  name: string;
  description: string;
  bossHpThreshold: number;
  questionCount: number;
  questionTypes: QuestionType[];
  timePerQuestion: number;
  specialAttack?: BossSpecialAttack;
}

export interface BossSpecialAttack {
  name: string;
  description: string;
  effect: "timer_reduction" | "damage_boost" | "multi_answer" | "distraction";
  triggerCondition: string;
}

export interface BossReward {
  xp: number;
  gold: number;
  items: string[];
  title?: string;
  unlocks?: string[];
}

// ─── Skills & Skill Tree ───────────────────────────────────────

export interface SkillTree {
  subjectId: string;
  nodes: SkillNode[];
  connections: [string, string][];
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  icon: string;
  position: { x: number; y: number };
  tier: number;
  maxLevel: number;
  prerequisites: string[];
  cost: number;
  effects: SkillEffect[];
}

export interface SkillEffect {
  type: SkillEffectType;
  value: number;
  target: string;
}

export type SkillEffectType =
  | "xp_multiplier"
  | "damage_boost"
  | "time_bonus"
  | "retention_boost"
  | "gold_multiplier"
  | "hint_unlock"
  | "special_ability";

// ─── Items & Inventory ─────────────────────────────────────────

export interface GameItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  rarity: Rarity;
  icon: string;
  stats: ItemStats;
  requirements?: ItemRequirements;
  stackable: boolean;
  maxStack: number;
}

export type ItemType =
  | "weapon"
  | "armor"
  | "accessory"
  | "consumable"
  | "material"
  | "relic"
  | "key_item"
  | "cosmetic";

export interface ItemStats {
  xpBoost?: number;
  goldBoost?: number;
  damageBonus?: number;
  defenseBonus?: number;
  retentionBonus?: number;
  timeBonus?: number;
  luckBonus?: number;
}

export interface ItemRequirements {
  level?: number;
  class?: GameClass;
  skillPoints?: number;
}

export interface InventorySlot {
  itemId: string;
  quantity: number;
  equipped: boolean;
  slot: string;
}

// ─── Achievements ──────────────────────────────────────────────

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: AchievementTier;
  category: AchievementCategory;
  requirements: AchievementRequirement[];
  reward: AchievementReward;
  secret: boolean;
}

export type AchievementCategory =
  | "quest"
  | "boss"
  | "streak"
  | "mastery"
  | "social"
  | "special"
  | "hidden";

export interface AchievementRequirement {
  type: string;
  target: number;
  current?: number;
}

export interface AchievementReward {
  xp: number;
  title?: string;
  itemId?: string;
  cosmeticId?: string;
}

// ─── Knowledge & Learning ──────────────────────────────────────

export interface Concept {
  id: string;
  subjectId: string;
  name: string;
  definition: string;
  difficulty: Difficulty;
  prerequisites: string[];
  relatedConcepts: string[];
  embedding: number[];
}

export interface ConceptMastery {
  conceptId: string;
  userId: string;
  concept?: { id: string; name: string; definition?: string | null; difficulty: number };
  level: number;
  confidence: number;
  lastReviewed?: Date;
  nextReview?: Date;
  reviewCount: number;
  correctCount: number;
  incorrectCount: number;
  streakCount: number;
}

export interface ReviewSession {
  id: string;
  userId: string;
  subjectId: string;
  concepts: string[];
  startTime: Date;
  endTime?: Date;
  results: ReviewResult[];
  score: number;
}

export interface ReviewResult {
  conceptId: string;
  correct: boolean;
  confidence: number;
  responseTime: number;
  timestamp: Date;
}

// ─── World Map ─────────────────────────────────────────────────

export interface GameWorld {
  id: string;
  subjectId: string;
  name: string;
  theme: WorldTheme;
  description: string;
  lore: string;
  zones: Zone[];
  totalZones: number;
  completedZones: number;
  unlockedZones: number;
  bossAvailable: boolean;
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  chapter: number;
  status: "locked" | "unlocked" | "completed";
  questCount: number;
  completedQuests: number;
  discoveries: number;
  totalDiscoveries: number;
  position: { x: number; y: number };
  connections: string[];
  bossId?: string;
}

// ─── AI System Types ──────────────────────────────────────────

export interface AIGenerationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  tokenUsage?: {
    prompt: number;
    completion: number;
    total: number;
  };
  latencyMs: number;
}

export interface NarrativeContext {
  userId: string;
  subjectId: string;
  currentQuestId?: string;
  completedQuests: string[];
  defeatedBosses: string[];
  masteryLevels: Record<string, number>;
  lastNarrativeBeat?: string;
  playerChoices: string[];
}

export interface GeneratedQuestion {
  text: string;
  type: QuestionType;
  difficulty: Difficulty;
  conceptId: string;
  correctAnswer: string;
  distractors: string[];
  explanation: string;
  hint?: string;
  sourceChunk?: string;
}

// ─── Events & Rewards ──────────────────────────────────────────

export interface GameEvent {
  id: string;
  type: GameEventType;
  title: string;
  description: string;
  rewards?: Partial<QuestReward>;
  timestamp: Date;
  read: boolean;
}

export type GameEventType =
  | "level_up"
  | "quest_complete"
  | "boss_defeated"
  | "achievement_unlocked"
  | "streak_milestone"
  | "item_acquired"
  | "skill_unlocked"
  | "world_unlocked"
  | "guild_invite"
  | "raid_ready"
  | "daily_reset";

// ─── API Types ─────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
