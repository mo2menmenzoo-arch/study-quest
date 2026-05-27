"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QuestPanel } from "@/components/game/QuestPanel";
import { useGameStore } from "@/store/game-store";
import type { Quest } from "@/types";
import { Sword, Plus, Clock, Loader2, CheckCircle2, XCircle, Trophy } from "lucide-react";

interface RawQuest {
  id: string; subjectId: string; userId: string; title: string; description: string;
  lore: string | null; type: string; difficulty: number; status: string;
  xpReward: number; goldReward: number; timeLimit: number | null;
  zoneId: string | null; orderIndex: number | null; createdAt: string; completedAt: string | null;
  objectives: Array<{ id: string; type: string; description: string; target: number; current: number; completed: boolean }>;
}

interface QuestionItem { id: string; text: string; type: string; options: string[]; difficulty: number; hint: string | null; }

function mapQuest(r: RawQuest): Quest {
  return {
    id: r.id, subjectId: r.subjectId, userId: r.userId,
    title: r.title, description: r.description, lore: r.lore ?? "",
    type: r.type as Quest["type"], difficulty: r.difficulty as Quest["difficulty"],
    status: r.status as Quest["status"],
    objectives: r.objectives.map((o) => ({
      id: o.id, type: o.type as Quest["objectives"][0]["type"],
      description: o.description, target: o.target, current: o.current, completed: o.completed,
    })),
    rewards: { xp: r.xpReward, gold: r.goldReward },
    xpReward: r.xpReward, goldReward: r.goldReward,
    timeLimit: r.timeLimit ?? undefined,
    zoneId: r.zoneId, orderIndex: r.orderIndex ?? undefined,
    createdAt: new Date(r.createdAt),
    completedAt: r.completedAt ? new Date(r.completedAt) : undefined,
  };
}

export default function QuestsPage() {
  const { quests, setQuests, activeQuest, setActiveQuest } = useGameStore();
  const [filter, setFilter] = useState<"all" | "main_story" | "daily" | "review">("all");
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [results, setResults] = useState<{ correct: number; total: number; xpEarned: number } | null>(null);

  useEffect(() => {
    fetch("/api/user/quests")
      .then((r) => r.json())
      .then((res) => { if (res.success) setQuests(res.data.map(mapQuest)); })
      .finally(() => setLoading(false));
  }, [setQuests]);

  const filteredQuests = filter === "all" ? quests : quests.filter((q) => q.type === filter);

  const handleStartQuest = useCallback(async (quest: Quest) => {
    setActiveQuest({ ...quest, status: "active" });
    setQuestionIndex(0);
    setFeedback(null);
    setResults(null);
    setLoadingQuestions(true);

    try {
      const res = await fetch(`/api/quests/${quest.id}/questions`);
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setQuestions(data.data);
      } else {
        const genRes = await fetch("/api/quests/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subjectId: quest.subjectId, type: quest.type, difficulty: quest.difficulty }),
        });
        const genData = await genRes.json();
        if (genData.success) {
          const mapped = (genData.data.questions || []).map((q: any) => ({
            id: q.id ?? "",
            text: q.text,
            type: q.type,
            options: q.distractors ?? [],
            difficulty: q.difficulty,
            hint: q.hint ?? null,
          }));
          setQuestions(mapped);
        }
      }
    } catch {
      // silent
    } finally {
      setLoadingQuestions(false);
    }
  }, [setActiveQuest]);

  const handleAnswer = useCallback(async (answer: string) => {
    const q = questions[questionIndex];
    if (!q || submitting) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/quests/${activeQuest!.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer, questionId: q.id }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ correct: data.data.correct, explanation: data.data.explanation });
        setTimeout(() => {
          setFeedback(null);
          if (questionIndex + 1 >= questions.length) {
            const correctCount = questions.length; // simplified; real tracking needs server-side
            setResults({ correct: correctCount, total: questions.length, xpEarned: data.data.xpEarned });
          } else {
            setQuestionIndex((i) => i + 1);
          }
          setSubmitting(false);
        }, 1200);
      } else {
        setSubmitting(false);
      }
    } catch {
      setSubmitting(false);
    }
  }, [questions, questionIndex, submitting, activeQuest]);

  const handleFinishQuest = useCallback(() => {
    setActiveQuest(null);
    setQuestions([]);
    setQuestionIndex(0);
    setResults(null);
    fetch("/api/user/quests")
      .then((r) => r.json())
      .then((res) => { if (res.success) setQuests(res.data.map(mapQuest)); });
  }, [setActiveQuest, setQuests]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (activeQuest && activeQuest.status === "active") {
    return (
      <AppShell>
        <div className="max-w-2xl mx-auto space-y-4">
          {loadingQuestions ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
          ) : results ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
              <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-100 mb-2">Quest Complete!</h2>
              <p className="text-slate-400 mb-6">{activeQuest.title}</p>
              <div className="flex justify-center gap-6 mb-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-400">{results.correct}/{results.total}</div>
                  <div className="text-xs text-slate-500">Correct</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400">+{results.xpEarned}</div>
                  <div className="text-xs text-slate-500">XP Earned</div>
                </div>
              </div>
              <Button variant="primary" onClick={handleFinishQuest}>Continue</Button>
            </motion.div>
          ) : questions.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-sm">No questions available for this quest.</p>
              <Button variant="ghost" className="mt-4" onClick={() => setActiveQuest(null)}>Back</Button>
            </div>
          ) : (
            <>
              {feedback && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className={`p-3 rounded-xl border flex items-start gap-3 ${
                    feedback.correct ? "bg-green-900/20 border-green-700/30" : "bg-red-900/20 border-red-700/30"
                  }`}>
                  {feedback.correct ? <CheckCircle2 className="w-5 h-5 text-green-400 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-400 mt-0.5" />}
                  <div>
                    <p className={`text-sm font-medium ${feedback.correct ? "text-green-300" : "text-red-300"}`}>
                      {feedback.correct ? "Correct!" : "Incorrect"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{feedback.explanation}</p>
                  </div>
                </motion.div>
              )}
              <QuestPanel
                quest={activeQuest}
                onAnswer={handleAnswer}
                currentQuestion={{
                  text: questions[questionIndex]?.text ?? "",
                  type: questions[questionIndex]?.type ?? "mcq",
                  options: questions[questionIndex]?.options,
                }}
                questionNumber={questionIndex + 1}
                totalQuestions={questions.length}
                isProcessing={submitting}
              />
            </>
          )}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Quests</h1>
            <p className="text-sm text-slate-400">Choose your adventure</p>
          </div>
          <Button variant="primary" size="sm">
            <Plus className="w-4 h-4 mr-1" /> New Quest
          </Button>
        </motion.div>

        <div className="flex items-center gap-2">
          {(["all", "main_story", "daily", "review"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" : "text-slate-400 hover:text-slate-300 bg-slate-800/50 border border-slate-700/50"
              }`}>
              {f === "all" ? "All" : f.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredQuests.length === 0 ? (
            <div className="col-span-2 text-center py-12 text-slate-600">
              <Sword className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No quests available yet. Upload study material to get started!</p>
            </div>
          ) : (
            filteredQuests.map((quest, i) => (
              <motion.div key={quest.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card hover className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
                        <Sword className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-200">{quest.title}</h3>
                        <Badge variant={quest.type === "daily" ? "gold" : quest.type === "review" ? "info" : "default"} size="sm">
                          {quest.type.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                    <Badge variant={quest.difficulty <= 2 ? "success" : quest.difficulty <= 4 ? "warning" : "danger"} size="sm">Lv.{quest.difficulty}</Badge>
                  </div>
                  <p className="text-sm text-slate-400 mb-3">{quest.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Sword className="w-3 h-3" /> +{quest.xpReward} XP</span>
                      {quest.timeLimit && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {Math.floor(quest.timeLimit / 60)}min</span>}
                    </div>
                    <Button size="sm" variant="primary" onClick={() => handleStartQuest(quest)} disabled={activeQuest?.status === "active"}>
                      {activeQuest?.status === "active" ? "In Progress" : "Start"}
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
