import { getEmbedding } from "./client";
import type { ContentChunk } from "./knowledge-extractor";

export interface StoredChunk extends ContentChunk {
  id: string;
  embedding: number[];
  subjectId: string;
}

export interface VectorStore {
  addChunks(chunks: ContentChunk[], subjectId: string): Promise<void>;
  search(query: string, subjectId: string, topK?: number): Promise<StoredChunk[]>;
  getChunksBySubject(subjectId: string): StoredChunk[];
  removeSubject(subjectId: string): void;
  clear(): void;
}

class LocalVectorStore implements VectorStore {
  private chunks: StoredChunk[] = [];

  async addChunks(chunks: ContentChunk[], subjectId: string): Promise<void> {
    const embeddings = await Promise.all(chunks.map((c) => getEmbedding(c.content)));
    for (let i = 0; i < chunks.length; i++) {
      this.chunks.push({ ...chunks[i], id: `${subjectId}_${i}`, embedding: embeddings[i], subjectId });
    }
  }

  async search(query: string, subjectId: string, topK = 5): Promise<StoredChunk[]> {
    const queryEmbedding = await getEmbedding(query);
    const relevant = this.chunks.filter((c) => c.subjectId === subjectId);
    const scored = relevant.map((chunk) => ({ chunk, score: cosineSimilarity(queryEmbedding, chunk.embedding) }));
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

class PineconeStore implements VectorStore {
  private index: any = null;
  private inMemory: StoredChunk[] = [];

  private async getIndex() {
    if (!this.index) {
      const { Pinecone } = await import("@pinecone-database/pinecone");
      const client = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
      this.index = client.index(process.env.PINECONE_INDEX!);
    }
    return this.index;
  }

  async addChunks(chunks: ContentChunk[], subjectId: string): Promise<void> {
    const embeddings = await Promise.all(chunks.map((c) => getEmbedding(c.content)));
    const vectors = chunks.map((c, i) => ({
      id: `${subjectId}_${Date.now()}_${i}`,
      values: embeddings[i],
      metadata: { subjectId, content: c.content, heading: c.heading, chunkIndex: c.chunkIndex },
    }));

    const index = await this.getIndex();
    await index.upsert(vectors);

    for (let i = 0; i < chunks.length; i++) {
      this.inMemory.push({ ...chunks[i], id: vectors[i].id, embedding: embeddings[i], subjectId });
    }
  }

  async search(query: string, subjectId: string, topK = 5): Promise<StoredChunk[]> {
    try {
      const queryEmbedding = await getEmbedding(query);
      const index = await this.getIndex();
      const result = await index.query({
        vector: queryEmbedding,
        topK,
        filter: { subjectId: { $eq: subjectId } },
        includeMetadata: true,
      });

      return result.matches.map((m: any) => ({
        id: m.id,
        subjectId,
        content: m.metadata?.content ?? "",
        heading: m.metadata?.heading ?? "",
        chunkIndex: m.metadata?.chunkIndex ?? 0,
        tokenCount: 0,
        embedding: [],
      }));
    } catch {
      return this.inMemory.filter((c) => c.subjectId === subjectId).slice(0, topK);
    }
  }

  getChunksBySubject(subjectId: string): StoredChunk[] {
    return this.inMemory.filter((c) => c.subjectId === subjectId);
  }

  removeSubject(subjectId: string): void {
    this.getIndex().then((index) => index.deleteMany({ filter: { subjectId: { $eq: subjectId } } })).catch(() => {});
    this.inMemory = this.inMemory.filter((c) => c.subjectId !== subjectId);
  }

  clear(): void {
    this.inMemory = [];
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  if (magA === 0 || magB === 0) return 0;
  return dot / (magA * magB);
}

const usePinecone = !!(process.env.PINECONE_API_KEY && process.env.PINECONE_INDEX);

export const vectorStore: VectorStore = usePinecone ? new PineconeStore() : new LocalVectorStore();
