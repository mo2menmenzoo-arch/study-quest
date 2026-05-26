import type { ConceptMastery } from "@/types";

// ─── Bayesian Knowledge Tracing ───────────────────────────────

interface BKTParams {
  pLearn: number;     // Probability of transitioning from unknown to known
  pGuess: number;     // Probability of correct guess when unknown
  pSlip: number;      // Probability of incorrect when known
  pKnown: number;     // Prior probability of knowledge
}

const DEFAULT_BKT_PARAMS: BKTParams = {
  pLearn: 0.15,
  pGuess: 0.25,
  pSlip: 0.10,
  pKnown: 0.20,
};

export class KnowledgeTracer {
  private params: Map<string, BKTParams> = new Map();
  private priors: Map<string, number> = new Map();

  constructor() {
    this.params.set("default", DEFAULT_BKT_PARAMS);
  }

  // Update knowledge probability after observation
  updateKnowledge(
    conceptId: string,
    correct: boolean,
    mastery: Partial<ConceptMastery>,
    customParams?: Partial<BKTParams>
  ): number {
    const params = {
      ...DEFAULT_BKT_PARAMS,
      ...customParams,
    };

    const prior = this.priors.get(conceptId) ?? DEFAULT_BKT_PARAMS.pKnown;

    // BKT update formula
    const pKnownGivenObs = correct
      ? (prior * (1 - params.pSlip)) /
        (prior * (1 - params.pSlip) + (1 - prior) * params.pGuess)
      : (prior * params.pSlip) /
        (prior * params.pSlip + (1 - prior) * (1 - params.pGuess));

    // Probability of knowing after learning opportunity
    const pKnownAfterLearn =
      pKnownGivenObs + (1 - pKnownGivenObs) * params.pLearn;

    this.priors.set(conceptId, pKnownAfterLearn);

    return pKnownAfterLearn;
  }

  // Predict probability of correct response
  predictCorrect(conceptId: string): number {
    const pKnown = this.priors.get(conceptId) ?? DEFAULT_BKT_PARAMS.pKnown;
    const params = this.params.get("default") ?? DEFAULT_BKT_PARAMS;

    return pKnown * (1 - params.pSlip) + (1 - pKnown) * params.pGuess;
  }

  // Get number of attempts needed to reach mastery
  estimateAttemptsToMastery(
    conceptId: string,
    targetConfidence: number = 0.95
  ): number {
    let pKnown = this.priors.get(conceptId) ?? DEFAULT_BKT_PARAMS.pKnown;
    const params = this.params.get("default") ?? DEFAULT_BKT_PARAMS;
    let attempts = 0;

    while (pKnown < targetConfidence && attempts < 100) {
      pKnown = pKnown + (1 - pKnown) * params.pLearn;
      attempts++;
    }

    return attempts;
  }

  // ─── Mastery Classification ────────────────────────────────

  classifyMastery(confidence: number): number {
    if (confidence >= 0.95) return 5; // Legendary
    if (confidence >= 0.85) return 4; // Mastered
    if (confidence >= 0.70) return 3; // Practiced
    if (confidence >= 0.50) return 2; // Familiar
    if (confidence >= 0.30) return 1; // Exposed
    return 0; // Unseen
  }

  getConfidenceThreshold(level: number): number {
    const thresholds = [0, 0.3, 0.5, 0.7, 0.85, 0.95];
    return thresholds[Math.min(level, thresholds.length - 1)];
  }
}

export const knowledgeTracer = new KnowledgeTracer();

// ─── Weakness Analysis ────────────────────────────────────────

export interface WeaknessReport {
  weakConcepts: string[];
  strongConcepts: string[];
  recommendedReviewCount: number;
  estimatedTimeToMastery: number; // minutes
}

export function analyzeWeaknesses(
  masteryRecords: ConceptMastery[]
): WeaknessReport {
  const weak = masteryRecords
    .filter((m) => (m.confidence ?? 0) < 0.5)
    .sort((a, b) => (a.confidence ?? 0) - (b.confidence ?? 0));

  const strong = masteryRecords
    .filter((m) => (m.confidence ?? 0) >= 0.8)
    .sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0));

  const totalWeak = weak.length;
  const avgMinPerConcept = 3;

  return {
    weakConcepts: weak.map((m) => m.conceptId),
    strongConcepts: strong.map((m) => m.conceptId),
    recommendedReviewCount: totalWeak,
    estimatedTimeToMastery: totalWeak * avgMinPerConcept,
  };
}
