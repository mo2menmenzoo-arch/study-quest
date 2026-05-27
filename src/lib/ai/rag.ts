import { generateCompletion, MODEL_TIERS } from "./client";
import { vectorStore } from "./vector-store";

export { vectorStore };
export type { StoredChunk } from "./vector-store";

export async function queryWithRAG(
  query: string,
  subjectId: string,
  systemPrompt: string,
  options?: { topK?: number; model?: string }
): Promise<string> {
  const relevantChunks = await vectorStore.search(query, subjectId, options?.topK ?? 5);
  const context = relevantChunks.map((c) => `[${c.heading}]: ${c.content}`).join("\n\n");

  const ragPrompt = `Context from the study material:\n\n${context}\n\n---\n\nUser question: ${query}\n\nAnswer based on the context above. If the context doesn't contain relevant information, say so.`;

  return generateCompletion(systemPrompt, ragPrompt, {
    model: options?.model ?? MODEL_TIERS.standard,
    maxTokens: 1500,
  });
}

export async function generateQuestionsFromRAG(
  subjectId: string,
  count = 5,
  difficulty = "medium"
): Promise<string> {
  const chunks = vectorStore.getChunksBySubject(subjectId);
  if (chunks.length === 0) return JSON.stringify({ questions: [] });

  const randomChunks = chunks.sort(() => Math.random() - 0.5).slice(0, Math.min(3, chunks.length));
  const context = randomChunks.map((c) => c.content).join("\n\n");

  const prompt = `Generate ${count} ${difficulty} difficulty questions based on this educational content. Return JSON with a "questions" array.

Content:
${context}

Each question needs: text, type (mcq/short_answer), difficulty (1-5), correctAnswer, distractors (for MCQ), explanation.`;

  return generateCompletion(
    "You are an educational assessment generator. Create fair, accurate test questions.",
    prompt,
    { model: MODEL_TIERS.standard, maxTokens: 2000 }
  );
}
