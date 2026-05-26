import { getEmbedding, generateCompletion, MODEL_TIERS } from "./client";
import type { ContentChunk } from "./knowledge-extractor";

// ─── Simple Vector Store (in-memory, replace with Pinecone in prod) ────

interface StoredChunk extends ContentChunk {
  id: string;
  embedding: number[];
  subjectId: string;
}

class LocalVectorStore {
  private chunks: StoredChunk[] = [];

  async addChunks(
    chunks: ContentChunk[],
    subjectId: string
  ): Promise<void> {
    const embeddings = await Promise.all(
      chunks.map((c) => getEmbedding(c.content))
    );

    for (let i = 0; i < chunks.length; i++) {
      this.chunks.push({
        ...chunks[i],
        id: `${subjectId}_${i}`,
        embedding: embeddings[i],
        subjectId,
      });
    }
  }

  async search(
    query: string,
    subjectId: string,
    topK: number = 5
  ): Promise<StoredChunk[]> {
    const queryEmbedding = await getEmbedding(query);

    const relevantChunks = this.chunks.filter(
      (c) => c.subjectId === subjectId
    );

    const scored = relevantChunks.map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }));

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map((s) => s.chunk);
  }

  getChunksBySubject(subjectId: string): StoredChunk[] {
    return this.chunks.filter((c) => c.subjectId === subjectId);
  }

  removeSubject(subjectId: string): void {
    this.chunks = this.chunks.filter((c) => c.subjectId !== subjectId);
  }

  clear(): void {
    this.chunks = [];
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

export const vectorStore = new LocalVectorStore();

// ─── RAG Query ────────────────────────────────────────────────

export async function queryWithRAG(
  query: string,
  subjectId: string,
  systemPrompt: string,
  options?: {
    topK?: number;
    model?: string;
  }
): Promise<string> {
  const relevantChunks = await vectorStore.search(
    query,
    subjectId,
    options?.topK ?? 5
  );

  const context = relevantChunks
    .map((c) => `[${c.heading}]: ${c.content}`)
    .join("\n\n");

  const ragPrompt = `Context from the study material:\n\n${context}\n\n---\n\nUser question: ${query}\n\nAnswer based on the context above. If the context doesn't contain relevant information, say so.`;

  return generateCompletion(systemPrompt, ragPrompt, {
    model: options?.model ?? MODEL_TIERS.standard,
    maxTokens: 1500,
  });
}

// ─── RAG Question Generation ──────────────────────────────────

export async function generateQuestionsFromRAG(
  subjectId: string,
  count: number = 5,
  difficulty: string = "medium"
): Promise<string> {
  const chunks = vectorStore.getChunksBySubject(subjectId);
  if (chunks.length === 0) {
    return JSON.stringify({ questions: [] });
  }

  const randomChunks = chunks
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.min(3, chunks.length));

  const context = randomChunks
    .map((c) => c.content)
    .join("\n\n");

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
