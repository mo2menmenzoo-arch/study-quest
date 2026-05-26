import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { calculateNextReview } from "@/lib/learning/spaced-repetition";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { answer, questionId, conceptId, timeSpent } = await request.json();

    // Fetch question
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) {
      return NextResponse.json({ success: false, error: "Question not found" }, { status: 404 });
    }

    // Evaluate answer
    const correct = answer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();

    // Update knowledge tracing
    if (conceptId) {
      const existing = await prisma.conceptMastery.findUnique({
        where: { conceptId_userId: { conceptId, userId: session.user.id } },
      });

      const result = calculateNextReview(
        {
          confidence: existing?.confidence ?? 0,
          level: existing?.level ?? 0,
          reviewCount: existing?.reviewCount ?? 0,
          nextReview: existing?.nextReview ?? undefined,
        },
        correct,
        0.7
      );

      await prisma.conceptMastery.upsert({
        where: { conceptId_userId: { conceptId, userId: session.user.id } },
        create: {
          conceptId,
          userId: session.user.id,
          level: result.level,
          confidence: result.newConfidence,
          nextReview: result.nextReview,
          reviewCount: 1,
          correctCount: correct ? 1 : 0,
          incorrectCount: correct ? 0 : 1,
        },
        update: {
          level: result.level,
          confidence: result.newConfidence,
          nextReview: result.nextReview,
          reviewCount: { increment: 1 },
          correctCount: correct ? { increment: 1 } : undefined,
          incorrectCount: correct ? undefined : { increment: 1 },
        },
      });
    }

    // Update question stats
    await prisma.question.update({
      where: { id: questionId },
      data: {
        timesAnswered: { increment: 1 },
        timesCorrect: correct ? { increment: 1 } : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        correct,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        hint: question.hint,
        xpEarned: correct ? 25 : 5,
      },
    });
  } catch (error) {
    console.error("Answer error:", error);
    return NextResponse.json({ success: false, error: "Answer processing failed" }, { status: 500 });
  }
}
