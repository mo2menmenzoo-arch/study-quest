import type { ContentChunk } from "@/lib/ai/knowledge-extractor";

export interface ParseResult {
  text: string;
  metadata: {
    title?: string;
    pages?: number;
    author?: string;
    wordCount: number;
    headings: string[];
  };
  chunks: ContentChunk[];
}

export async function parsePdf(buffer: Buffer): Promise<ParseResult> {
  const { PDFParse } = await import("pdf-parse");

  const pdf = new PDFParse({ data: buffer });
  const textResult = await pdf.getText();
  const text = textResult.text;
  const infoResult = await pdf.getInfo();

  const headings = extractHeadings(text);
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return {
    text,
    metadata: {
      title: infoResult.info?.Title ?? undefined,
      pages: infoResult.total,
      author: infoResult.info?.Author ?? undefined,
      wordCount,
      headings,
    },
    chunks: createChunksFromText(text, headings),
  };
}

function extractHeadings(text: string): string[] {
  const lines = text.split("\n");
  return lines
    .filter((line) => {
      const trimmed = line.trim();
      return trimmed.length > 0 && trimmed.length < 100 &&
        /^[A-Z]/.test(trimmed) &&
        /^[A-Z\s\-:,]+$/.test(trimmed.toUpperCase());
    })
    .slice(0, 50);
}

function createChunksFromText(text: string, headings: string[]): ContentChunk[] {
  const MAX_CHUNK_WORDS = 500;
  const paragraphs = text.split(/\n\s*\n/);
  const chunks: ContentChunk[] = [];
  let currentChunk = "";
  let chunkIndex = 0;
  let currentHeading = "Introduction";

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    // Check if this paragraph is a heading
    const isHeading = headings.some((h) => trimmed.startsWith(h));

    if (isHeading) {
      if (currentChunk) {
        chunks.push({
          content: currentChunk.trim(),
          heading: currentHeading,
          chunkIndex,
          tokenCount: Math.ceil(currentChunk.split(/\s+/).length * 1.3),
        });
        chunkIndex++;
      }
      currentHeading = trimmed;
      currentChunk = "";
      continue;
    }

    const words = currentChunk.split(/\s+/).filter(Boolean).length;
    const paraWords = trimmed.split(/\s+/).filter(Boolean).length;

    if (words + paraWords > MAX_CHUNK_WORDS && currentChunk) {
      chunks.push({
        content: currentChunk.trim(),
        heading: currentHeading,
        chunkIndex,
        tokenCount: Math.ceil(currentChunk.split(/\s+/).length * 1.3),
      });
      chunkIndex++;
      currentChunk = trimmed;
    } else {
      currentChunk += (currentChunk ? "\n\n" : "") + trimmed;
    }
  }

  if (currentChunk.trim()) {
    chunks.push({
      content: currentChunk.trim(),
      heading: currentHeading,
      chunkIndex,
      tokenCount: Math.ceil(currentChunk.split(/\s+/).length * 1.3),
    });
  }

  return chunks;
}
