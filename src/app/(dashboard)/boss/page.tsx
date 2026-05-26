"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BossFightPanel } from "@/components/game/BossFight";
import { useGameStore } from "@/store/game-store";
import type { BossFight, BossPhase, BossReward } from "@/types";
import { Skull, Swords, Trophy, Clock } from "lucide-react";

export default function BossPage() {
  const { activeBoss, setActiveBoss } = useGameStore();

  const mockBoss: BossFight = {
    id: "b1", subjectId: "s1", userId: "1",
    name: "The Knowledge Lich", title: "Guardian of Forgotten Wisdom",
    description: "A powerful entity that guards the secrets of the material.",
    lore: "Born from accumulated knowledge untold, this being has guarded the sacred texts for millennia.",
    difficulty: 3, currentPhase: 1, maxPhases: 3,
    bossHp: 100, maxBossHp: 100, playerHp: 100, maxPlayerHp: 100,
    status: "available",
    phases: [
      { phase: 1, name: "The Awakening", description: "Testing fundamental knowledge", bossHpThreshold: 100, questionCount: 8, questionTypes: ["mcq", "true_false"], timePerQuestion: 30 },
      { phase: 2, name: "The Descent", description: "Questions grow more complex", bossHpThreshold: 60, questionCount: 10, questionTypes: ["mcq", "short_answer", "multi_select"], timePerQuestion: 25, specialAttack: { name: "Time Warp", description: "Reduces answer time by 50%", effect: "timer_reduction", triggerCondition: "phase_2" } },
      { phase: 3, name: "The Final Stand", description: "Only true mastery prevails", bossHpThreshold: 25, questionCount: 12, questionTypes: ["short_answer", "ordering"], timePerQuestion: 20, specialAttack: { name: "Mind Fog", description: "Creates confusion", effect: "multi_answer", triggerCondition: "phase_3" } },
    ],
    rewards: { xp: 500, gold: 200, items: ["rare_relic"] },
    xpReward: 500, goldReward: 200,
  };

  const handleStartBoss = () => {
    setActiveBoss({ ...mockBoss, status: "active", startedAt: new Date() });
  };

  const handleAnswer = async (answer: string) => {
    console.log("Answer:", answer);
  };

  if (activeBoss && activeBoss.status === "active") {
    return (
      <AppShell>
        <div className="max-w-2xl mx-auto">
          <BossFightPanel
            boss={activeBoss}
            onAnswer={handleAnswer}
            currentQuestion={{ text: "What is the primary function of the system described in the material?", type: "mcq", options: ["Information processing", "Energy conversion", "Data storage", "Signal transmission"] }}
            questionNumber={1}
            totalQuestions={8}
            timeRemaining={30}
          />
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

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-red-500/30 overflow-hidden">
            <div className="bg-gradient-to-r from-red-900/20 to-purple-900/20 p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/30">
                  <Skull className="w-8 h-8 text-red-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-100">{mockBoss.name}</h2>
                  <p className="text-sm text-slate-400 italic">{mockBoss.title}</p>
                </div>
                <Badge variant="danger" size="lg" className="ml-auto" glow>
                  Lv.{mockBoss.difficulty}
                </Badge>
              </div>
              <p className="text-sm text-slate-300 mb-4">{mockBoss.description}</p>
              {mockBoss.lore && (
                <p className="text-xs italic text-slate-500 bg-slate-900/50 rounded-lg px-3 py-2 mb-4">{mockBoss.lore}</p>
              )}

              <div className="grid grid-cols-3 gap-3 mb-4">
                {mockBoss.phases.map((phase, i) => (
                  <div key={i} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 text-center">
                    <div className="text-xs text-slate-500 mb-1">Phase {i + 1}</div>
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
                  <span className="text-sm text-yellow-400 flex items-center gap-1">
                    <Trophy className="w-4 h-4" /> +{mockBoss.rewards.xp} XP
                  </span>
                  <span className="text-sm text-yellow-400">+{mockBoss.rewards.gold} Gold</span>
                </div>
                <Button variant="danger" size="lg" glow onClick={handleStartBoss}>
                  <Swords className="w-5 h-5 mr-2" /> Challenge Boss
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Boss History */}
        <div>
          <h2 className="text-lg font-semibold text-slate-200 mb-3">Defeated Bosses</h2>
          <div className="text-center py-8 text-slate-600">
            <Skull className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No bosses defeated yet. Face your first challenge!</p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
