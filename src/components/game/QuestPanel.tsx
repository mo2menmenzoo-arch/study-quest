"use client";

import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { Quest, QuestObjective } from "@/types";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useParticleEffect } from "@/hooks/use-animation";
import { Sword, ScrollText, Clock, Trophy, CheckCircle2, XCircle } from "lucide-react";

interface QuestPanelProps {
  quest: Quest;
  onAnswer: (answer: string) => Promise<void>;
  currentQuestion?: { text: string; type: string; options?: string[] };
  questionNumber?: number;
  totalQuestions?: number;
  timeRemaining?: number;
  isProcessing?: boolean;
  className?: string;
}

export function QuestPanel({
  quest,
  onAnswer,
  currentQuestion,
  questionNumber = 0,
  totalQuestions = 0,
  timeRemaining,
  isProcessing,
  className,
}: QuestPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const completedObjectives = quest.objectives.filter((o) => o.completed).length;
  const allDone = quest.objectives.every((o) => o.completed);

  return (
    <div ref={panelRef} className={cn("relative", className)}>
      {/* Quest Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
            <ScrollText className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-100">{quest.title}</h2>
              <Badge variant={quest.difficulty <= 2 ? "success" : quest.difficulty <= 4 ? "warning" : "danger"}>
                Lv.{quest.difficulty}
              </Badge>
            </div>
            <p className="text-sm text-slate-400">{quest.description}</p>
          </div>
        </div>
        {quest.lore && (
          <p className="text-xs italic text-slate-500 bg-slate-800/50 rounded-lg px-3 py-2 border border-slate-700/30">
            {quest.lore}
          </p>
        )}
      </motion.div>

      {/* Objectives */}
      <div className="space-y-2 mb-4">
        {quest.objectives.map((obj, i) => (
          <ObjectiveRow key={obj.id} objective={obj} index={i} />
        ))}
      </div>

      {/* Question Area */}
      <AnimatePresence mode="wait">
        {currentQuestion && !allDone && (
          <motion.div
            key={questionNumber}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className="p-6 mb-4 border-indigo-500/20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-400 font-mono">
                  Question {questionNumber}/{totalQuestions}
                </span>
                {timeRemaining !== undefined && (
                  <span className={cn("text-xs font-mono flex items-center gap-1",
                    timeRemaining < 10 ? "text-red-400" : "text-slate-400"
                  )}>
                    <Clock className="w-3 h-3" />
                    {timeRemaining}s
                  </span>
                )}
              </div>
              <p className="text-slate-200 text-base mb-4">{currentQuestion.text}</p>
              {currentQuestion.options && (
                <div className="grid gap-2">
                  {currentQuestion.options.map((option, i) => (
                    <button
                      key={i}
                      onClick={() => onAnswer(option)}
                      disabled={isProcessing}
                      className="w-full text-left px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all duration-200 disabled:opacity-50 text-sm"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rewards Preview */}
      <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/30 border border-slate-700/30">
        <div className="flex items-center gap-1 text-amber-400">
          <Trophy className="w-4 h-4" />
          <span className="text-sm font-bold">{quest.xpReward} XP</span>
        </div>
        <div className="flex items-center gap-1 text-yellow-400">
          <span className="text-sm font-bold">{quest.goldReward} Gold</span>
        </div>
        {quest.timeLimit && (
          <div className="flex items-center gap-1 text-slate-400 ml-auto">
            <Clock className="w-4 h-4" />
            <span className="text-xs">{Math.floor(quest.timeLimit / 60)} min</span>
          </div>
        )}
      </div>
    </div>
  );
}

function ObjectiveRow({ objective, index }: { objective: QuestObjective; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "flex items-center gap-3 p-2 rounded-lg transition-all duration-300",
        objective.completed
          ? "bg-green-900/20 border border-green-700/30"
          : "bg-slate-800/30 border border-slate-700/30"
      )}
    >
      <div className={cn(
        "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0",
        objective.completed
          ? "border-green-500 bg-green-500/20"
          : "border-slate-600"
      )}>
        {objective.completed && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-3 h-3 text-green-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <path d="M5 13l4 4L19 7" />
          </motion.svg>
        )}
      </div>
      <div className="flex-1">
        <p className={cn(
          "text-sm",
          objective.completed ? "text-green-300" : "text-slate-300"
        )}>
          {objective.description}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1 rounded-full bg-slate-700 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                objective.completed ? "bg-green-500" : "bg-indigo-500"
              )}
              style={{ width: `${(objective.current / objective.target) * 100}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-500">
            {objective.current}/{objective.target}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
