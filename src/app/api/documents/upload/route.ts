import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { processDocument, detectDocumentType } from "@/lib/parsers/document-processor";
import { vectorStore } from "@/lib/ai/rag";
import { fileStorage } from "@/lib/storage/file-storage";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    // Validate file type before any processing
    const type = detectDocumentType(file.name, file.type);
    if (type === "image") {
      return NextResponse.json({
        success: false,
        error: "Image files are not supported. Please upload a PDF, DOCX, or TXT document.",
      }, { status: 400 });
    }
    if (type === "unknown") {
      return NextResponse.json({
        success: false,
        error: `Unsupported file type (.${file.name.split(".").pop()}). Please upload PDF, DOCX, or TXT files.`,
      }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Create subject/document record
    const subject = await prisma.subject.create({
      data: {
        userId: session.user.id,
        name: file.name.replace(/\.[^/.]+$/, ""),
        sourceType: type,
        status: "processing",
      },
    });

    await prisma.document.create({
      data: {
        subjectId: subject.id,
        userId: session.user.id,
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        status: "processing",
      },
    });

    // Save to file storage (S3 or local)
    const storagePath = await fileStorage.save(file.name, buffer, file.type);

    // Process asynchronously (fire and forget)
    processDocumentAsync(buffer, file.name, file.type, subject.id, session.user.id, storagePath).catch((err) => {
      console.error("Background processing failed:", err);
    });

    return NextResponse.json({
      success: true,
      data: { subjectId: subject.id, name: subject.name },
      message: "Document uploaded and processing started",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ success: false, error: "Upload failed" }, { status: 500 });
  }
}

async function processDocumentAsync(
  buffer: Buffer,
  filename: string,
  mimeType: string,
  subjectId: string,
  userId: string,
  storagePath?: string
) {
  try {
    const result = await processDocument(buffer, filename, mimeType);

    // Store chunks
    for (const chunk of result.chunks) {
      await prisma.chunk.create({
        data: {
          documentId: subjectId,
          subjectId,
          content: chunk.content,
          heading: chunk.heading,
          chunkIndex: chunk.chunkIndex,
          tokenCount: chunk.tokenCount,
        },
      });
    }

    // Add to vector store
    try {
      await vectorStore.addChunks(result.chunks, subjectId);
    } catch (vecErr) {
      console.error("Vector store error (non-fatal):", vecErr);
    }

    // Update document status
    await prisma.document.updateMany({
      where: { subjectId },
      data: { status: "parsed", text: result.text.slice(0, 100000), pages: result.metadata.pages },
    });

    // Update subject
    await prisma.subject.update({
      where: { id: subjectId },
      data: { status: "ready" },
    });

    console.log(`Document processed: ${filename}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Processing failed";
    console.error("Processing error:", error instanceof Error ? error.stack || error.message : error);
    await prisma.subject.update({
      where: { id: subjectId },
      data: { status: "error" },
    });
    await prisma.document.updateMany({
      where: { subjectId },
      data: { status: "error", error: message.slice(0, 1000) },
    });
  }
}
