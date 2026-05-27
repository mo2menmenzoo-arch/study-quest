"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BossFightPanel } from "@/components/game/BossFight";
import { useGameStore } from "@/store/game-store";
import type { BossFight, BossPhase, BossReward } from "@/types";
import { Skull, Swords, Trophy, Clock, Loader2 } from "lucide-react";

interface RawBoss {
  id: string; subjectId: string; userId: string; name: string; title: string;
  description: string; lore: string | null; difficulty: number;
  currentPhase: number; maxPhases: number;
  bossHp: number; maxBossHp: number; playerHp: number; maxPlayerHp: number;
  status: string; xpReward: number; goldReward: number;
  zoneId: string | null; startedAt: string | null; completedAt: string | null;
}

interface QuestionItem { id: string; text: string; type: string; options: string[]; difficulty: number; hint: string | null; }

function mapBoss(r: RawBoss): BossFight {
  const phases: BossPhase[] = [];
  for (let i = 1; i <= r.maxPhases; i++) {
    phases.push({
      phase: i, name: `Phase ${i}`, description: "",
      bossHpThreshold: 100 - ((i - 1) * 100) / r.maxPhases,
      questionCount: 8 + (i - 1) * 2,
      questionTypes: ["mcq", "true_false"] as any,
      timePerQuestion: 30 - (i - 1) * 5,
    });
  }
  return {
    id: r.id, subjectId: r.subjectId, userId: r.userId,
    name: r.name, title: r.title, description: r.description, lore: r.lore,
    difficulty: r.difficulty as BossFight["difficulty"],
    currentPhase: r.currentPhase, maxPhases: r.maxPhases,
    bossHp: r.bossHp, maxBossHp: r.maxBossHp,
    playerHp: r.playerHp, maxPlayerHp: r.maxPlayerHp,
    status: r.status as BossFight["status"],
    phases,
    rewards: { xp: r.xpReward, gold: r.goldReward, items: [] },
    xpReward: r.xpReward, goldReward: r.goldReward,
    zoneId: r.zoneId,
    startedAt: r.startedAt ? new Date(r.startedAt) : undefined,
    completedAt: r.completedAt ? new Date(r.completedAt) : undefined,
  };
}

export default function BossPage() {
  const { activeBoss, setActiveBoss } = useGameStore();
  const [bosses, setBosses] = useState<BossFight[]>([]);
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bossState, setBossState] = useState<{ bossHp: number; playerHp: number; currentPhase: number; status: string } | null>(null);

  const fetchBosses = useCallback(() => {
    fetch("/api/user/bosses")
      .then((r) => r.json())
      .then((res) => { if (res.success) setBosses(res.data.map(mapBoss)); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchBosses(); }, [fetchBosses]);

  const handleStartBoss = useCallback(async (boss: BossFight) => {
    setActiveBoss({ ...boss, status: "active", startedAt: new Date() });
    setQuestionIndex(0);
    setBossState(null);
    setLoadingQuestions(true);

    try {
      const res = await fetch(`/api/bosses/${boss.id}/questions`);
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setQuestions(data.data);
      }
      const startRes = await fetch(`/api/bosses/${boss.subjectId}/start`, { method: "POST" });
      const startData = await startRes.json();
      if (startData.success) {
        const b = startData.data.boss;
        setBossState({ bossHp: b.maxBossHp, playerHp: b.maxPlayerHp, currentPhase: 1, status: "active" });
      }
    } catch {
      // silent
    } finally {
      setLoadingQuestions(false);
    }
  }, [setActiveBoss]);

  const handleAnswer = useCallback(async (answer: string) => {
    const q = questions[questionIndex];
    if (!q || submitting) return;
    setSubmitting(true);

    try {
      const currentBoss = activeBoss!;
      const res = await fetch(`/api/bosses/${currentBoss.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer, correct: true, questionId: q.id }),
      });
      const data = await res.json();
      if (data.success) {
        const r = data.data;
        setBossState((prev) => prev ? {
          bossHp: Math.max(0, r.bossHp ?? prev.bossHp - (r.bossDamage ?? 10)),
          playerHp: Math.max(0, r.playerHp ?? prev.playerHp - (r.playerDamage ?? 5)),
          currentPhase: r.newPhase ? r.newPhase.phase + 1 : prev.currentPhase,
          status: r.status ?? "active",
        } : prev);

        setTimeout(() => {
          if (r.status === "defeated" || r.status === "failed") {
            setBossState((prev) => prev ? { ...prev, status: r.status } : prev);
            fetchBosses();
          } else if (questionIndex + 1 < questions.length) {
            setQuestionIndex((i) => i + 1);
          }
          setSubmitting(false);
        }, 1000);
      } else {
        setSubmitting(false);
      }
    } catch {
      setSubmitting(false);
    }
  }, [questions, questionIndex, submitting, activeBoss, fetchBosses]);

  const handleFinishBoss = useCallback(() => {
    setActiveBoss(null);
    setQuestions([]);
    setQuestionIndex(0);
    setBossState(null);
    fetchBosses();
  }, [setActiveBoss, fetchBosses]);

  if (activeBoss && activeBoss.status === "active") {
    const displayBoss = bossState ? {
      ...activeBoss,
      bossHp: bossState.bossHp,
      playerHp: bossState.playerHp,
      currentPhase: bossState.currentPhase,
      status: bossState.status as BossFight["status"],
    } : activeBoss;

    return (
      <AppShell>
        <div className="max-w-2xl mx-auto">
          {loadingQuestions ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-sm">No questions available for this boss.</p>
              <Button variant="ghost" className="mt-4" onClick={handleFinishBoss}>Back</Button>
            </div>
          ) : displayBoss.status === "defeated" ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
              <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-slate-100 mb-2">Victory!</h2>
              <p className="text-slate-400 mb-6">You defeated {activeBoss.name}!</p>
              <div className="flex justify-center gap-6 mb-6">
                <Badge variant="gold" size="lg">+{activeBoss.xpReward} XP</Badge>
                <Badge variant="gold" size="lg">+{activeBoss.goldReward} Gold</Badge>
              </div>
              <Button variant="primary" onClick={handleFinishBoss}>Continue</Button>
            </motion.div>
          ) : displayBoss.status === "failed" ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 0.95 }} className="text-center py-12">
              <Skull className="w-16 h-16 text-red-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-red-400 mb-2">Defeated</h2>
              <p className="text-slate-400 mb-6">Study and return stronger!</p>
              <Button variant="primary" onClick={handleFinishBoss}>Back to Bosses</Button>
            </motion.div>
          ) : (
            <BossFightPanel
              boss={displayBoss}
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
          )}
        </div>
      </AppShell>
    );
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-2xl font-bold text-slate-100">Boss Encounters</h1>
          <p className="text-sm text-slate-400">Test your mastery against powerful foes</p>
        </motion.div>

        {bosses.length === 0 ? (
          <div className="text-center py-12 text-slate-600">
            <Skull className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No boss encounters available yet.</p>
          </div>
        ) : (
          bosses.map((boss, i) => (
            <motion.div key={boss.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}>
              <Card className="border-red-500/30 overflow-hidden">
                <div className="bg-gradient-to-r from-red-900/20 to-purple-900/20 p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/30">
                      <Skull className="w-8 h-8 text-red-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-100">{boss.name}</h2>
                      <p className="text-sm text-slate-400 italic">{boss.title}</p>
                    </div>
                    <Badge variant="danger" size="lg" className="ml-auto" glow>Lv.{boss.difficulty}</Badge>
                  </div>
                  <p className="text-sm text-slate-300 mb-4">{boss.description}</p>
                  {boss.lore && (
                    <p className="text-xs italic text-slate-500 bg-slate-900/50 rounded-lg px-3 py-2 mb-4">{boss.lore}</p>
                  )}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {boss.phases.map((phase, pi) => (
                      <div key={pi} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 text-center">
                        <div className="text-xs text-slate-500 mb-1">Phase {pi + 1}</div>
                        <div className="text-sm font-semibold text-slate-200">{phase.name}</div>
                        <div className="text-xs text-slate-500">{phase.questionCount} questions</div>
                        <div className="text-xs text-slate-600 flex items-center justify-center gap-1 mt-1">
                          <Clock className="w-3 h-3" /> {phase.timePerQuestion}s
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-yellow-400 flex items-center gap-1"><Trophy className="w-4 h-4" /> +{boss.xpReward} XP</span>
                      <span className="text-sm text-yellow-400">+{boss.goldReward} Gold</span>
                    </div>
                    <Button variant="danger" size="lg" glow onClick={() => handleStartBoss(boss)}>
                      <Swords className="w-5 h-5 mr-2" /> Challenge Boss
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}

        <div>
          <h2 className="text-lg font-semibold text-slate-200 mb-3">Defeated Bosses</h2>
          {bosses.filter((b) => b.status === "defeated").length === 0 ? (
            <div className="text-center py-8 text-slate-600">
              <Skull className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No bosses defeated yet. Face your first challenge!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {bosses.filter((b) => b.status === "defeated").map((boss) => (
                <Card key={boss.id} className="p-4 border-green-500/20">
                  <div className="flex items-center gap-3">
                    <Skull className="w-5 h-5 text-green-400" />
                    <div>
                      <span className="text-sm font-medium text-slate-200">{boss.name}</span>
                      <p className="text-xs text-slate-500">Defeated - {boss.completedAt?.toLocaleDateString()}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
