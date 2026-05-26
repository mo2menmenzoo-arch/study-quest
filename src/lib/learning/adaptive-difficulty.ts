import type { Difficulty } from "@/types";

// ─── Item Response Theory (3PL Model) ─────────────────────────

interface ItemParameters {
  a: number; // discrimination
  b: number; // difficulty (IRT scale, typically -3 to 3)
  c: number; // guessing probability
}

interface UserAbility {
  theta: number; // ability estimate (IRT scale)
  standardError: number;
  responses: number;
}

// ─── Adaptive Difficulty Engine ───────────────────────────────

export class AdaptiveDifficultyEngine {
  private userAbilities: Map<string, UserAbility> = new Map();
  private itemParameters: Map<string, ItemParameters> = new Map();

  constructor() {
    this.initializeItemBank();
  }

  private initializeItemBank(): void {
    // Pre-seeded difficulty parameters for each level
    const configs: Array<{ level: number; discrimination: number; difficulty: number; guess: number }> = [
      { level: 1, discrimination: 0.8, difficulty: -2.0, guess: 0.4 },
      { level: 2, discrimination: 1.0, difficulty: -1.0, guess: 0.35 },
      { level: 3, discrimination: 1.2, difficulty: 0.0, guess: 0.3 },
      { level: 4, discrimination: 1.5, difficulty: 1.0, guess: 0.25 },
      { level: 5, discrimination: 1.8, difficulty: 2.0, guess: 0.2 },
    ];

    for (const config of configs) {
      this.itemParameters.set(`level_${config.level}`, {
        a: config.discrimination,
        b: config.difficulty,
        c: config.guess,
      });
    }
  }

  // Probability of correct response given ability and item parameters
  private probabilityCorrect(theta: number, params: ItemParameters): number {
    const { a, b, c } = params;
    return c + (1 - c) / (1 + Math.exp(-a * (theta - b)));
  }

  // Estimate ability using maximum likelihood
  private estimateAbility(
    responses: Array<{ correct: boolean; itemDifficulty: number }>,
    priorTheta: number = 0
  ): number {
    if (responses.length === 0) return priorTheta;

    let theta = priorTheta;

    // Newton-Raphson for MLE (simplified)
    for (let iter = 0; iter < 10; iter++) {
      let firstDerivative = 0;
      let secondDerivative = 0;

      for (const response of responses) {
        const p = 1 / (1 + Math.exp(-(response.itemDifficulty)));
        const q = 1 - p;

        firstDerivative += response.correct ? q : -p;
        secondDerivative -= p * q;
      }

      if (Math.abs(secondDerivative) < 1e-10) break;
      theta = theta - firstDerivative / secondDerivative;
    }

    return Math.max(-3, Math.min(3, theta));
  }

  // ─── Public API ────────────────────────────────────────────

  getOptimalDifficulty(
    userId: string,
    recentCorrectRate?: number
  ): Difficulty {
    const ability = this.userAbilities.get(userId);
    const theta = ability?.theta ?? 0;

    // Target difficulty where P(correct) ≈ 0.65-0.75 (flow state)
    let targetDifficulty: number;

    if (recentCorrectRate !== undefined) {
      if (recentCorrectRate > 0.85) {
        targetDifficulty = theta + 0.5;
      } else if (recentCorrectRate < 0.4) {
        targetDifficulty = theta - 0.5;
      } else {
        targetDifficulty = theta;
      }
    } else {
      targetDifficulty = theta;
    }

    // Map theta to 1-5 difficulty
    const difficulty = Math.round(
      ((targetDifficulty + 3) / 6) * 4 + 1
    );

    return Math.max(1, Math.min(5, difficulty)) as Difficulty;
  }

  recordResponse(
    userId: string,
    correct: boolean,
    difficulty: Difficulty
  ): void {
    const ability = this.userAbilities.get(userId) ?? {
      theta: 0,
      standardError: 1,
      responses: 0,
    };

    // Update response history
    const itemB = this.itemParameters.get(`level_${difficulty}`)?.b ?? 0;

    const newTheta = this.estimateAbility(
      [{ correct, itemDifficulty: itemB }],
      ability.theta
    );

    this.userAbilities.set(userId, {
      theta: newTheta,
      standardError: 1 / Math.sqrt(ability.responses + 1),
      responses: ability.responses + 1,
    });
  }

  getAbility(userId: string): number {
    return this.userAbilities.get(userId)?.theta ?? 0;
  }

  // ─── Flow State Detection ──────────────────────────────────

  getFlowState(recentCorrectRate: number): {
    state: "bored" | "flow" | "frustrated";
    suggestion: string;
  } {
    if (recentCorrectRate > 0.85) {
      return {
        state: "bored",
        suggestion: "Increase difficulty to maintain challenge",
      };
    }
    if (recentCorrectRate < 0.4) {
      return {
        state: "frustrated",
        suggestion: "Review fundamentals before continuing",
      };
    }
    return {
      state: "flow",
      suggestion: "Perfect difficulty for optimal learning",
    };
  }
}

// ─── Singleton ────────────────────────────────────────────────

export const adaptiveEngine = new AdaptiveDifficultyEngine();

// ─── Difficulty Configuration ─────────────────────────────────

export const DIFFICULTY_CONFIG: Record<Difficulty, {
  label: string;
  color: string;
  xpMultiplier: number;
  goldMultiplier: number;
}> = {
  1: { label: "Tutorial", color: "text-green-400", xpMultiplier: 1.0, goldMultiplier: 0.5 },
  2: { label: "Easy", color: "text-blue-400", xpMultiplier: 1.2, goldMultiplier: 0.8 },
  3: { label: "Medium", color: "text-yellow-400", xpMultiplier: 1.5, goldMultiplier: 1.0 },
  4: { label: "Hard", color: "text-orange-400", xpMultiplier: 2.0, goldMultiplier: 1.5 },
  5: { label: "Expert", color: "text-red-400", xpMultiplier: 3.0, goldMultiplier: 2.0 },
};

export function getDifficultyLabel(difficulty: Difficulty): string {
  return DIFFICULTY_CONFIG[difficulty]?.label ?? "Unknown";
}

export function getDifficultyColor(difficulty: Difficulty): string {
  return DIFFICULTY_CONFIG[difficulty]?.color ?? "text-gray-400";
}

export function getDifficultyStars(difficulty: Difficulty): string {
  return "★".repeat(difficulty) + "☆".repeat(5 - difficulty);
}
