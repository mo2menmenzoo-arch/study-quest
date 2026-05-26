import { parsePdf, type ParseResult } from "./pdf-parser";
import { createChunks } from "@/lib/ai/knowledge-extractor";

export type DocumentType = "pdf" | "docx" | "txt" | "image" | "unknown";

export interface ProcessDocumentResult {
  text: string;
  chunks: import("@/lib/ai/knowledge-extractor").ContentChunk[];
  metadata: {
    title: string;
    type: DocumentType;
    wordCount: number;
    headings: string[];
    pages?: number;
  };
}

const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "gif", "bmp", "webp", "svg", "ico", "tiff", "tif"]);
const IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/gif", "image/bmp", "image/webp", "image/svg+xml", "image/tiff"]);

export function detectDocumentType(filename: string, mimeType: string): DocumentType {
  const ext = filename.split(".").pop()?.toLowerCase();

  if (ext === "pdf" || mimeType === "application/pdf") return "pdf";
  if (ext === "docx" || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "docx";
  if (ext === "txt" || mimeType === "text/plain") return "txt";
  if ((ext && IMAGE_EXTS.has(ext)) || IMAGE_MIMES.has(mimeType)) return "image";

  return "unknown";
}

export async function processDocument(
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<ProcessDocumentResult> {
  const type = detectDocumentType(filename, mimeType);

  if (type === "image") {
    throw new Error(`Cannot process image files. Please upload PDF, DOCX, or TXT documents.`);
  }

  switch (type) {
    case "pdf":
      return processPdf(buffer, filename);
    case "txt":
      return processText(buffer, filename);
    case "docx":
      return processDocx(buffer, filename);
    default:
      throw new Error(`Unsupported file type: .${filename.split(".").pop()}. Please upload PDF, DOCX, or TXT files.`);
  }
}

async function processPdf(buffer: Buffer, filename: string): Promise<ProcessDocumentResult> {
  const result = await parsePdf(buffer);
  return {
    text: result.text,
    chunks: result.chunks,
    metadata: {
      title: result.metadata.title || filename.replace(/\.[^/.]+$/, ""),
      type: "pdf",
      wordCount: result.metadata.wordCount,
      headings: result.metadata.headings,
      pages: result.metadata.pages,
    },
  };
}

async function processText(buffer: Buffer, filename: string): Promise<ProcessDocumentResult> {
  const text = buffer.toString("utf-8");
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const chunks = createChunks(text);

  return {
    text,
    chunks,
    metadata: {
      title: filename.replace(/\.[^/.]+$/, ""),
      type: "txt",
      wordCount,
      headings: [],
    },
  };
}

async function processDocx(buffer: Buffer, filename: string): Promise<ProcessDocumentResult> {
  try {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value;
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const chunks = createChunks(text);

    return {
      text,
      chunks,
      metadata: {
        title: filename.replace(/\.[^/.]+$/, ""),
        type: "docx",
        wordCount,
        headings: [],
      },
    };
  } catch (err) {
    throw new Error(`Failed to parse DOCX file: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}


