import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const subjects = await prisma.subject.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        documents: {
          select: { filename: true, mimeType: true, size: true, status: true, error: true, createdAt: true },
          take: 1,
        },
      },
    });

    const docs = subjects.map((s) => ({
      id: s.id,
      name: s.name,
      type: s.sourceType,
      status: s.status,
      filename: s.documents[0]?.filename,
      error: s.documents[0]?.error,
      createdAt: s.createdAt,
    }));

    return NextResponse.json({ success: true, data: docs });
  } catch (error) {
    console.error("Fetch documents error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch documents" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { subjectId } = await request.json();
    if (!subjectId) {
      return NextResponse.json({ success: false, error: "Subject ID required" }, { status: 400 });
    }

    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
      select: { userId: true },
    });

    if (!subject || subject.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    }

    await prisma.subject.delete({ where: { id: subjectId } });

    // Clean up vector store if it has this subject
    try {
      const { vectorStore } = await import("@/lib/ai/rag");
      vectorStore.removeSubject(subjectId);
    } catch {
      // ignore
    }

    return NextResponse.json({ success: true, message: "Document deleted" });
  } catch (error) {
    console.error("Delete document error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete document" }, { status: 500 });
  }
}
