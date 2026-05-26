import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateQuest } from "@/lib/game/quest-engine";
import { generateQuestions } from "@/lib/ai/quest-generator";
import { vectorStore } from "@/lib/ai/rag";
import { prisma } from "@/lib/db/prisma";
import type { GeneratedQuestion } from "@/types";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { subjectId, type = "main_story", difficulty = 3, topic } = await request.json();

    if (!subjectId) {
      return NextResponse.json({ success: false, error: "Subject ID required" }, { status: 400 });
    }

    // Generate quest structure
    const quest = generateQuest({
      subjectId,
      userId: session.user.id,
      type,
      difficulty,
      topic,
    });

    // Generate AI-powered questions from content
    const chunks = vectorStore.getChunksBySubject(subjectId);
    const context = chunks.slice(0, 3).map((c) => c.content).join("\n\n");

    let questions: GeneratedQuestion[] = [];
    if (context) {
      questions = await generateQuestions(context, quest.objectives[0]?.target ?? 5, difficulty);
    }

    // Save quest
    await prisma.quest.create({
      data: {
        id: quest.id,
        subjectId,
        userId: session.user.id,
        title: quest.title,
        description: quest.description,
        lore: quest.lore,
        type: quest.type,
        difficulty: quest.difficulty,
        status: "active",
        xpReward: quest.xpReward,
        goldReward: quest.goldReward,
        timeLimit: quest.timeLimit,
        orderIndex: quest.orderIndex,
      },
    });

    // Save questions
    for (const q of questions.slice(0, 10)) {
      await prisma.question.create({
        data: {
          subjectId,
          questId: quest.id,
          text: q.text,
          type: q.type,
          difficulty: q.difficulty,
          correctAnswer: q.correctAnswer,
          distractors: q.distractors,
          explanation: q.explanation,
          hint: q.hint,
          sourceChunk: q.sourceChunk,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: { quest, questions: questions.slice(0, 10) },
    });
  } catch (error) {
    console.error("Quest generation error:", error);
    return NextResponse.json({ success: false, error: "Quest generation failed" }, { status: 500 });
  }
}
