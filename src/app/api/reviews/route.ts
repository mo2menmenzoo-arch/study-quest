import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getConceptsDueForReview, getOptimalReviewOrder } from "@/lib/learning/spaced-repetition";
import type { ConceptMastery } from "@/types";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const conceptMastery = await prisma.conceptMastery.findMany({
      where: { userId: session.user.id },
      include: { concept: true },
    });

    const dueForReview = getConceptsDueForReview(conceptMastery as unknown as ConceptMastery[]);
    const optimalOrder = getOptimalReviewOrder(conceptMastery as unknown as ConceptMastery[], 10);

    return NextResponse.json({
      success: true,
      data: {
        total: conceptMastery.length,
        dueForReview: dueForReview.length,
        optimalOrder: optimalOrder.map((cm) => ({
          conceptId: cm.conceptId,
          conceptName: cm.concept?.name ?? "Unknown",
          confidence: cm.confidence,
          level: cm.level,
          nextReview: cm.nextReview,
        })),
      },
    });
  } catch (error) {
    console.error("Reviews fetch error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { conceptId, correct, confidence } = await request.json();

    const existing = await prisma.conceptMastery.findUnique({
      where: { conceptId_userId: { conceptId, userId: session.user.id } },
    });

    const newConfidence = correct
      ? Math.min(1, (existing?.confidence ?? 0) + (confidence ?? 0.3))
      : Math.max(0, (existing?.confidence ?? 0) - 0.3);

    const newLevel = correct
      ? Math.min(5, (existing?.level ?? 0) + 1)
      : Math.max(0, (existing?.level ?? 0) - 1);

    const daysToAdd = correct ? Math.pow(2, (existing?.reviewCount ?? 0)) : 1;

    await prisma.conceptMastery.upsert({
      where: { conceptId_userId: { conceptId, userId: session.user.id } },
      create: {
        conceptId,
        userId: session.user.id,
        level: newLevel,
        confidence: newConfidence,
        nextReview: new Date(Date.now() + daysToAdd * 86400000),
        reviewCount: 1,
        correctCount: correct ? 1 : 0,
        incorrectCount: correct ? 0 : 1,
      },
      update: {
        level: newLevel,
        confidence: newConfidence,
        nextReview: new Date(Date.now() + daysToAdd * 86400000),
        reviewCount: { increment: 1 },
        correctCount: correct ? { increment: 1 } : undefined,
        incorrectCount: correct ? undefined : { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: { newLevel, newConfidence } });
  } catch (error) {
    console.error("Review update error:", error);
    return NextResponse.json({ success: false, error: "Review failed" }, { status: 500 });
  }
}
