"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QuestPanel } from "@/components/game/QuestPanel";
import { useGameStore } from "@/store/game-store";
import type { Quest, Difficulty, QuestObjective } from "@/types";
import { Sword, Plus, Clock, Filter } from "lucide-react";

export default function QuestsPage() {
  const { quests, setQuests, activeQuest, setActiveQuest } = useGameStore();
  const [filter, setFilter] = useState<"all" | "main_story" | "daily" | "review">("all");

  const mockQuests: Quest[] = [
    {
      id: "q1", subjectId: "s1", userId: "1",
      title: "The Awakening", description: "Begin your journey through the fundamentals", lore: "Ancient texts speak of a great power hidden within the basics...",
      type: "main_story", difficulty: 2, status: "available",
      objectives: [
        { id: "o1", type: "answer_questions", description: "Answer questions correctly", target: 5, current: 0 },
        { id: "o2", type: "achieve_score", description: "Achieve 80% accuracy", target: 80, current: 0 },
      ],
      rewards: { xp: 150, gold: 50 },
      xpReward: 150, goldReward: 50, createdAt: new Date(),
    },
    {
      id: "q2", subjectId: "s1", userId: "1",
      title: "Daily Practice", description: "Keep your skills sharp with daily review", lore: "Consistency is the key to mastery...",
      type: "daily", difficulty: 3, status: "available",
      objectives: [
        { id: "o3", type: "answer_questions", description: "Answer 10 questions", target: 10, current: 0 },
      ],
      rewards: { xp: 300, gold: 100 },
      xpReward: 300, goldReward: 100, createdAt: new Date(), timeLimit: 600,
    },
    {
      id: "q3", subjectId: "s1", userId: "1",
      title: "Memory Reinforcement", description: "Review past concepts to strengthen retention", lore: "Knowledge fades without practice...",
      type: "review", difficulty: 2, status: "available",
      objectives: [
        { id: "o4", type: "answer_questions", description: "Review 5 concepts", target: 5, current: 0 },
      ],
      rewards: { xp: 100, gold: 25 },
      xpReward: 100, goldReward: 25, createdAt: new Date(),
    },
  ];

  const filteredQuests = filter === "all" ? mockQuests : mockQuests.filter((q) => q.type === filter);

  const handleStartQuest = (quest: Quest) => {
    setActiveQuest({ ...quest, status: "active" });
  };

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

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          {(["all", "main_story", "daily", "review"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" : "text-slate-400 hover:text-slate-300 bg-slate-800/50 border border-slate-700/50"
              }`}
            >
              {f === "all" ? "All" : f.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Active Quest */}
        {activeQuest && activeQuest.status === "active" && (
          <Card className="border-indigo-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sword className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-lg font-semibold text-slate-100">Active Quest</h2>
                </div>
                <Badge variant="success" glow>In Progress</Badge>
              </div>
              <QuestPanel
                quest={activeQuest}
                onAnswer={async () => {}}
                currentQuestion={{ text: "What is the fundamental concept being studied?", type: "mcq", options: ["Option A", "Option B", "Option C", "Option D"] }}
                questionNumber={1}
                totalQuestions={5}
              />
            </CardContent>
          </Card>
        )}

        {/* Quest List */}
        <div className="grid md:grid-cols-2 gap-4">
          {filteredQuests.map((quest, i) => (
            <motion.div
              key={quest.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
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
                  <Badge variant={quest.difficulty <= 2 ? "success" : quest.difficulty <= 4 ? "warning" : "danger"} size="sm">
                    Lv.{quest.difficulty}
                  </Badge>
                </div>

                <p className="text-sm text-slate-400 mb-3">{quest.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Sword className="w-3 h-3" /> +{quest.xpReward} XP
                    </span>
                    {quest.timeLimit && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {Math.floor(quest.timeLimit / 60)}min
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleStartQuest(quest)}
                    disabled={activeQuest?.status === "active"}
                  >
                    {activeQuest?.status === "active" ? "In Progress" : "Start"}
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
