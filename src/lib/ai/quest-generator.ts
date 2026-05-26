import { generateStructuredCompletion, MODEL_TIERS } from "./client";
import type { GeneratedQuestion, Difficulty, QuestionType } from "@/types";

// ─── Question Generation ─────────────────────────────────────

interface GeneratedQuestions {
  questions: Array<{
    text: string;
    type: QuestionType;
    difficulty: number;
    conceptId: string;
    correctAnswer: string;
    distractors: string[];
    explanation: string;
    hint?: string;
  }>;
}

const QUESTION_SYSTEM_PROMPT = `You are an expert educational game designer and tutor. Generate engaging, high-quality assessment questions from provided educational content.

Rules:
- Questions must test genuine understanding, not just memorization
- Use clear, unambiguous language
- Distractors must be plausible but incorrect
- Explanations must teach the concept, not just justify the answer
- Difficulty levels: 1=basic recall, 2=comprehension, 3=application, 4=analysis, 5=evaluation
- Vary question types: mcq, short_answer, multi_select, ordering, true_false

Output JSON with array of question objects.`;

export async function generateQuestions(
  context: string,
  count: number = 5,
  difficulty: Difficulty = 3
): Promise<GeneratedQuestion[]> {
  const userPrompt = `Generate ${count} questions at difficulty level ${difficulty} based on this content:

${context.slice(0, 4000)}

Return a JSON object with a "questions" array containing ${count} question objects. Each must have: text, type (mcq/short_answer/multi_select/ordering/true_false), difficulty, conceptId, correctAnswer, distractors (array), explanation, hint.`;

  try {
    const result = await generateStructuredCompletion<GeneratedQuestions>(
      QUESTION_SYSTEM_PROMPT,
      userPrompt,
      { model: MODEL_TIERS.standard }
    );

    return result.questions.map((q) => ({
      text: q.text,
      type: q.type,
      difficulty: Math.min(5, Math.max(1, q.difficulty)) as Difficulty,
      conceptId: q.conceptId,
      correctAnswer: q.correctAnswer,
      distractors: q.distractors ?? [],
      explanation: q.explanation,
      hint: q.hint,
    }));
  } catch (error) {
    console.error("Question generation failed:", error);
    // Fallback to simple generated questions
    return generateFallbackQuestions(context, count, difficulty);
  }
}

function generateFallbackQuestions(
  context: string,
  count: number,
  difficulty: Difficulty
): GeneratedQuestion[] {
  const sentences = context.match(/[^.!?\n]+[.!?]/g) ?? [context];
  const questions: GeneratedQuestion[] = [];

  for (let i = 0; i < Math.min(count, sentences.length); i++) {
    const sentence = sentences[i].trim();
    const words = sentence.split(" ");
    const keyWord = words[Math.floor(words.length / 2)]?.replace(/[^a-zA-Z]/g, "") ?? "concept";

    questions.push({
      text: `Based on the material, what is the significance of "${keyWord}"?`,
      type: "mcq",
      difficulty,
      conceptId: `concept_${i}`,
      correctAnswer: sentence,
      distractors: ["This is unrelated to the topic", "This contradicts the material", "This is only partially correct"],
      explanation: `The material states: ${sentence.slice(0, 200)}`,
      hint: "Look for the key term in the material",
    });
  }

  return questions;
}

// ─── Quest Narrative Generation ───────────────────────────────

interface QuestNarrative {
  title: string;
  description: string;
  lore: string;
  objectives: Array<{
    description: string;
    type: string;
  }>;
}

const NARRATIVE_SYSTEM_PROMPT = `You are an RPG quest writer for an educational game. Generate immersive, engaging quest narratives that make learning feel like an epic adventure.

Each quest must:
- Have a compelling fantasy/sci-fi title
- Include atmospheric lore that connects to the study material
- Describe clear objectives that feel like RPG quests
- Maintain consistent world-building

Output JSON with title, description, lore, objectives array.`;

export async function generateQuestNarrative(
  topic: string,
  materialPreview: string
): Promise<QuestNarrative> {
  const userPrompt = `Create a quest narrative for studying "${topic}".

Material preview: ${materialPreview.slice(0, 1000)}

Return JSON with: title (epic quest name), description (2-3 sentences), lore (short paragraph with world-building), objectives (array of {description, type}). Types: answer_questions, achieve_score, defeat_minions, collect_items.`;

  try {
    return await generateStructuredCompletion<QuestNarrative>(
      NARRATIVE_SYSTEM_PROMPT,
      userPrompt,
      { model: MODEL_TIERS.standard }
    );
  } catch {
    return {
      title: `The ${topic} Expedition`,
      description: `Embark on a journey through the ${topic} to uncover its secrets.`,
      lore: `Ancient texts speak of ${topic}, a realm of great knowledge waiting to be discovered.`,
      objectives: [
        { description: "Answer questions correctly", type: "answer_questions" },
        { description: "Achieve a high score", type: "achieve_score" },
      ],
    };
  }
}
