import { generateStructuredCompletion, getEmbedding, MODEL_TIERS } from "./client";

// ─── Knowledge Extraction ─────────────────────────────────────

interface ExtractedConcept {
  name: string;
  definition: string;
  difficulty: number;
  prerequisites: string[];
  relatedConcepts: string[];
  chapter: number;
}

interface ExtractedKnowledge {
  title: string;
  summary: string;
  concepts: ExtractedConcept[];
}

const EXTRACT_SYSTEM_PROMPT = `You are an AI knowledge extraction specialist. Analyze educational content and extract structured knowledge.

For each major concept found:
- name: The concept name (as a knowledge graph node)
- definition: Clear, concise definition
- difficulty: 1-5 (basic to expert)
- prerequisites: What concepts must be understood first
- relatedConcepts: Related or connected concepts
- chapter: Which chapter/section it belongs to

Group concepts hierarchically and identify relationships between them.
Output JSON with title, summary, and concepts array.`;

export async function extractKnowledge(
  content: string
): Promise<ExtractedKnowledge> {
  const userPrompt = `Extract structured knowledge from this educational content:

${content.slice(0, 8000)}

Return JSON with: title, summary (2-3 sentence overview), concepts (array of {name, definition, difficulty, prerequisites, relatedConcepts, chapter}).`;

  try {
    return await generateStructuredCompletion<ExtractedKnowledge>(
      EXTRACT_SYSTEM_PROMPT,
      userPrompt,
      { model: MODEL_TIERS.standard }
    );
  } catch (error) {
    console.error("Knowledge extraction failed:", error);
    return {
      title: "Extracted Content",
      summary: content.slice(0, 200),
      concepts: generateBasicConcepts(content),
    };
  }
}

function generateBasicConcepts(content: string): ExtractedConcept[] {
  const sentences = content.match(/[^.!?\n]+/g) ?? [];
  return sentences.slice(0, 10).map((s, i) => ({
    name: s.trim().split(" ").slice(0, 5).join(" "),
    definition: s.trim().slice(0, 200),
    difficulty: Math.min(5, Math.max(1, Math.floor(i / 2) + 1)),
    prerequisites: i > 0 ? [`concept_${i - 1}`] : [],
    relatedConcepts: [],
    chapter: Math.floor(i / 3) + 1,
  }));
}

// ─── Concept Embedding ────────────────────────────────────────

export interface ConceptWithEmbedding {
  name: string;
  definition: string;
  difficulty: number;
  chapter: number;
  embedding: number[];
  prerequisites: string[];
  relatedConcepts: string[];
}

export async function embedConcepts(
  concepts: ExtractedConcept[]
): Promise<ConceptWithEmbedding[]> {
  const texts = concepts.map(
    (c) => `${c.name}: ${c.definition}`
  );
  const embeddings = await Promise.all(
    texts.map((text) => getEmbedding(text))
  );

  return concepts.map((concept, i) => ({
    name: concept.name,
    definition: concept.definition,
    difficulty: concept.difficulty,
    chapter: concept.chapter,
    embedding: embeddings[i],
    prerequisites: concept.prerequisites,
    relatedConcepts: concept.relatedConcepts,
  }));
}

// ─── Content Chunking for RAG ─────────────────────────────────

export interface ContentChunk {
  content: string;
  heading: string;
  pageNumber?: number;
  chunkIndex: number;
  tokenCount: number;
  embedding?: number[];
}

export function createChunks(
  text: string,
  maxTokens: number = 500
): ContentChunk[] {
  const paragraphs = text.split(/\n\s*\n/);
  const chunks: ContentChunk[] = [];
  let currentChunk = "";
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    const wordCount = paragraph.split(/\s+/).length;
    const tokenEstimate = Math.ceil(wordCount * 1.3);

    if (tokenEstimate > maxTokens) {
      // Split long paragraphs
      const sentences = paragraph.match(/[^.!?\n]+[.!?]+/g) ?? [paragraph];
      for (const sentence of sentences) {
        const sentenceTokens = Math.ceil(sentence.split(/\s+/).length * 1.3);
        if ((currentChunk + " " + sentence).split(/\s+/).length * 1.3 > maxTokens && currentChunk) {
          chunks.push({
            content: currentChunk.trim(),
            heading: `Section ${chunkIndex + 1}`,
            chunkIndex,
            tokenCount: Math.ceil(currentChunk.split(/\s+/).length * 1.3),
          });
          chunkIndex++;
          currentChunk = sentence;
        } else {
          currentChunk += (currentChunk ? " " : "") + sentence;
        }
      }
    } else {
      if ((currentChunk + "\n\n" + paragraph).split(/\s+/).length * 1.3 > maxTokens && currentChunk) {
        chunks.push({
          content: currentChunk.trim(),
          heading: `Section ${chunkIndex + 1}`,
          chunkIndex,
          tokenCount: Math.ceil(currentChunk.split(/\s+/).length * 1.3),
        });
        chunkIndex++;
        currentChunk = paragraph;
      } else {
        currentChunk += (currentChunk ? "\n\n" : "") + paragraph;
      }
    }
  }

  if (currentChunk.trim()) {
    chunks.push({
      content: currentChunk.trim(),
      heading: `Section ${chunkIndex + 1}`,
      chunkIndex,
      tokenCount: Math.ceil(currentChunk.split(/\s+/).length * 1.3),
    });
  }

  return chunks;
}
