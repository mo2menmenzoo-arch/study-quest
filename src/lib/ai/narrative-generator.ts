import { generateStructuredCompletion, generateCompletion, MODEL_TIERS } from "./client";
import type { NarrativeContext, WorldTheme } from "@/types";

// ─── Narrative Systems ────────────────────────────────────────

interface WorldDesign {
  name: string;
  theme: string;
  description: string;
  lore: string;
  zones: Array<{
    name: string;
    description: string;
    chapter: number;
    discoveries: Array<{
      title: string;
      description: string;
      type: "lore" | "bonus" | "secret";
    }>;
  }>;
}

const WORLD_SYSTEM_PROMPT = `You are a world-building AI for an educational RPG. Transform academic content into rich, immersive game worlds.

Rules:
- Extract themes and topics from the material to create coherent world design
- Zones should map to chapters or major sections
- Every zone needs a compelling name and description
- Include discovery points: lore fragments, bonus content, and secrets
- Connect everything narratively

Output JSON with complete world design.`;

export async function generateWorldDesign(
  subjectName: string,
  contentSummary: string
): Promise<WorldDesign> {
  const userPrompt = `Transform "${subjectName}" into an RPG game world.

Content summary: ${contentSummary.slice(0, 3000)}

Return JSON with: name (world name), theme (fantasy/sci_fi/noir/dark_fantasy/cyberpunk/elemental), description, lore (2-3 paragraph backstory), zones (array where each has: name, description, chapter number, discoveries array of {title, description, type: lore/bonus/secret}).`;

  try {
    return await generateStructuredCompletion<WorldDesign>(
      WORLD_SYSTEM_PROMPT,
      userPrompt,
      { model: MODEL_TIERS.premium }
    );
  } catch {
    return generateFallbackWorld(subjectName);
  }
}

function generateFallbackWorld(subjectName: string): WorldDesign {
  return {
    name: `The Realm of ${subjectName}`,
    theme: "fantasy",
    description: `A vast world built upon the foundations of ${subjectName}.`,
    lore: `In an age before time, the knowledge of ${subjectName} was scattered across this realm. Each chapter holds a piece of the puzzle.`,
    zones: [
      {
        name: "The Beginning",
        description: "Where your journey starts",
        chapter: 1,
        discoveries: [{ title: "Ancient Tablet", description: "A tablet with foundational knowledge", type: "lore" }],
      },
    ],
  };
}

// ─── Dialogue Generation ──────────────────────────────────────

export async function generateNpcDialogue(
  npcName: string,
  npcRole: string,
  context: string,
  playerLevel: number
): Promise<string> {
  const prompt = `You are ${npcName}, a ${npcRole} in an educational RPG world. A player (level ${playerLevel}) approaches you.

Context: ${context.slice(0, 500)}

Generate a brief, in-character dialogue that offers guidance related to the learning material. Keep it under 100 words and make it feel like an RPG NPC would speak.`;

  return generateCompletion(
    "You are an RPG NPC in an educational game. Speak in character with fantasy/sci-fi flavor.",
    prompt,
    { model: MODEL_TIERS.cheap, maxTokens: 200 }
  );
}

// ─── Lore Generation ─────────────────────────────────────────

export async function generateLoreFragment(
  topic: string,
  theme: WorldTheme,
  context: NarrativeContext
): Promise<string> {
  const themeDescriptions: Record<WorldTheme, string> = {
    fantasy: "high fantasy realm with magic and ancient prophecies",
    sci_fi: "advanced technological civilization among the stars",
    noir: "dark, mysterious cityscape with hidden conspiracies",
    dark_fantasy: "gothic world of ancient horrors and forbidden knowledge",
    cyberpunk: "dystopian high-tech future where information is power",
    elemental: "primordial world of elemental forces and natural magic",
  };

  const prompt = `Generate a lore fragment for a ${themeDescriptions[theme]} where the player is studying "${topic}".

The player has completed ${context.completedQuests.length} quests and defeated ${context.defeatedBosses.length} bosses.

Write a short, atmospheric lore piece (50-80 words) that connects the topic to the world's mythology. Make it feel like finding an ancient text or overhearing a mysterious legend.`;

  return generateCompletion(
    "You are a lore writer for an RPG. Write immersive, atmospheric lore fragments.",
    prompt,
    { model: MODEL_TIERS.cheap, maxTokens: 300 }
  );
}
