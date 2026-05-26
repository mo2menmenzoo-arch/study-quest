import { generateStructuredCompletion, MODEL_TIERS } from "./client";
import type { Difficulty } from "@/types";

// ─── Boss Generation ──────────────────────────────────────────

interface BossDesign {
  name: string;
  title: string;
  description: string;
  lore: string;
  visualTheme: string;
  phases: Array<{
    name: string;
    description: string;
    bossHpThreshold: number;
    questionCount: number;
    questionTypes: string[];
    specialAttack?: {
      name: string;
      description: string;
    };
  }>;
  rewards: {
    xp: number;
    gold: number;
    items: string[];
    title?: string;
  };
  failureMessage: string;
  victoryMessage: string;
}

const BOSS_SYSTEM_PROMPT = `You are a boss designer for an educational RPG. Create epic, memorable boss encounters that test the player's knowledge through escalating difficulty.

Each boss must:
- Have a fitting name and title related to the subject matter
- Feature 3 escalating phases with unique mechanics
- Include lore that connects the boss to the learning material
- Feel rewarding to defeat
- Have thematic special attacks that affect gameplay

Output JSON with the complete boss design.`;

export async function generateBossDesign(
  topic: string,
  materialSummary: string,
  difficulty: Difficulty = 3
): Promise<BossDesign> {
  const userPrompt = `Design a boss fight for studying "${topic}" at difficulty level ${difficulty}/5.

Material summary: ${materialSummary.slice(0, 2000)}

Create a boss that tests knowledge of this material. Return JSON with: name, title (e.g., "The Lich of Thermodynamics"), description, lore, visualTheme, phases (array of 3 phase objects each with name, description, bossHpThreshold, questionCount, questionTypes, optional specialAttack), rewards (xp, gold, items array, optional titleReward), failureMessage, victoryMessage.`;

  try {
    return await generateStructuredCompletion<BossDesign>(
      BOSS_SYSTEM_PROMPT,
      userPrompt,
      { model: MODEL_TIERS.premium }
    );
  } catch {
    return {
      name: `${topic} Guardian`,
      title: `The ${topic} Overlord`,
      description: `A powerful entity that embodies the essence of ${topic}.`,
      lore: `Born from accumulated knowledge of ${topic}, this being guards the secrets within.`,
      visualTheme: "dark_fantasy",
      phases: [
        { name: "The Awakening", description: "Testing fundamental knowledge", bossHpThreshold: 100, questionCount: 8, questionTypes: ["mcq", "true_false"] },
        { name: "The Descent", description: "Questions grow more complex", bossHpThreshold: 60, questionCount: 10, questionTypes: ["mcq", "short_answer", "multi_select"] },
        { name: "The Final Stand", description: "Only true mastery prevails", bossHpThreshold: 25, questionCount: 12, questionTypes: ["short_answer", "ordering"], specialAttack: { name: "Mind Fog", description: "Creates confusion with multi-answer questions" } },
      ],
      rewards: { xp: 300 + difficulty * 150, gold: 100 + difficulty * 100, items: ["rare_relic"] },
      failureMessage: "The knowledge remains incomplete. Study and return stronger.",
      victoryMessage: "You have mastered this domain. The knowledge is yours!",
    };
  }
}
