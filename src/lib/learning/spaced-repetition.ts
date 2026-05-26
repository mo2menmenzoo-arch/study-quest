import type { ConceptMastery } from "@/types";

// ─── Spaced Repetition Algorithm (SM-2 variant) ──────────────

const INITIAL_INTERVAL_DAYS = 1;
const EASY_BONUS = 1.3;
const HARD_PENALTY = 0.5;

interface ReviewOutcome {
  newInterval: number;
  newConfidence: number;
  nextReview: Date;
  level: number;
}

export function calculateNextReview(
  mastery: Partial<ConceptMastery>,
  correct: boolean,
  confidence: number // 0-1
): ReviewOutcome {
  const currentConfidence = mastery.confidence ?? 0;
  const currentInterval = mastery.nextReview
    ? Math.ceil((mastery.nextReview.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : INITIAL_INTERVAL_DAYS;

  if (correct) {
    // Increase interval and confidence
    const newConfidence = Math.min(1, currentConfidence + (confidence * 0.3));

    // SM-2 interval calculation
    const newInterval = calculateNextInterval(
      currentInterval,
      mastery.reviewCount ?? 0,
      confidence
    );

    const newLevel = Math.min(5,
      (mastery.level ?? 0) + (confidence > 0.8 ? 1 : 0)
    );

    return {
      newInterval,
      newConfidence,
      nextReview: addDays(new Date(), newInterval),
      level: newLevel,
    };
  } else {
    // Reset interval, decrease confidence
    const newConfidence = Math.max(0, currentConfidence - 0.3);
    const newInterval = Math.max(
      INITIAL_INTERVAL_DAYS,
      Math.floor(currentInterval * HARD_PENALTY)
    );
    const newLevel = Math.max(0, (mastery.level ?? 0) - 1);

    return {
      newInterval,
      newConfidence,
      nextReview: addDays(new Date(), newInterval),
      level: newLevel,
    };
  }
}

function calculateNextInterval(
  currentInterval: number,
  reviewCount: number,
  confidence: number
): number {
  if (reviewCount === 0) return INITIAL_INTERVAL_DAYS;
  if (reviewCount === 1) return 3;

  // SM-2 style progression
  const multiplier = confidence > 0.9
    ? EASY_BONUS * 2.5
    : confidence > 0.7
    ? 2.0
    : 1.5;

  return Math.round(currentInterval * multiplier);
}

// ─── Review Scheduling ────────────────────────────────────────

export function getConceptsDueForReview(
  masteryRecords: ConceptMastery[]
): ConceptMastery[] {
  const now = new Date();
  return masteryRecords
    .filter((m) => m.level > 0 && m.nextReview && new Date(m.nextReview) <= now)
    .sort((a, b) => {
      const aTime = a.nextReview?.getTime() ?? 0;
      const bTime = b.nextReview?.getTime() ?? 0;
      return aTime - bTime;
    });
}

export function getReviewPriority(
  mastery: ConceptMastery
): number {
  if (!mastery.nextReview) return 0;

  const now = Date.now();
  const dueTime = new Date(mastery.nextReview).getTime();
  const overdue = (now - dueTime) / (1000 * 60 * 60 * 24);

  // Priority increases: more overdue = higher priority
  const overdueFactor = Math.max(0, overdue);

  // Lower confidence = higher priority
  const confidenceFactor = 1 - (mastery.confidence ?? 0);

  // Lower level concepts need more review
  const levelFactor = 1 - (mastery.level ?? 0) / 5;

  return (overdueFactor * 2) + (confidenceFactor * 0.5) + (levelFactor * 0.3);
}

export function getOptimalReviewOrder(
  masteryRecords: ConceptMastery[],
  limit: number = 10
): ConceptMastery[] {
  return [...masteryRecords]
    .sort((a, b) => getReviewPriority(b) - getReviewPriority(a))
    .slice(0, limit);
}

// ─── Mastery Level Labels ─────────────────────────────────────

export const MASTERY_LEVELS = [
  { level: 0, label: "Unseen", description: "Not yet studied" },
  { level: 1, label: "Exposed", description: "Introduced but not practiced" },
  { level: 2, label: "Familiar", description: "Recognized with effort" },
  { level: 3, label: "Practiced", description: "Recalled with some effort" },
  { level: 4, label: "Mastered", description: "Effortless recall" },
  { level: 5, label: "Legendary", description: "Deep understanding" },
];

export function getMasteryLabel(level: number): string {
  const found = MASTERY_LEVELS.find((m) => m.level === level);
  return found?.label ?? "Unknown";
}

export function getMasteryColor(level: number): string {
  const colors = [
    "text-gray-500",
    "text-red-400",
    "text-orange-400",
    "text-yellow-400",
    "text-green-400",
    "text-cyan-400",
  ];
  return colors[Math.min(level, colors.length - 1)];
}

// ─── Helpers ──────────────────────────────────────────────────

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
