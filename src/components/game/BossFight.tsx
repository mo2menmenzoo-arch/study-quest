"use client";

import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { BossFight, BossPhase } from "@/types";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useParticleEffect } from "@/hooks/use-animation";
import { Skull, Swords, Shield, Zap, Timer, Trophy, Crosshair } from "lucide-react";

interface BossFightProps {
  boss: BossFight;
  onAnswer: (answer: string) => Promise<void>;
  currentQuestion?: { text: string; type: string; options?: string[] };
  questionNumber?: number;
  totalQuestions?: number;
  timeRemaining?: number;
  isProcessing?: boolean;
  className?: string;
}

export function BossFightPanel({
  boss,
  onAnswer,
  currentQuestion,
  questionNumber = 0,
  totalQuestions = 0,
  timeRemaining,
  isProcessing,
  className,
}: BossFightProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const currentPhase = boss.phases[boss.currentPhase - 1];
  const isDefeated = boss.status === "defeated";
  const isFailed = boss.status === "failed";
  const bossHpPercent = (boss.bossHp / boss.maxBossHp) * 100;
  const playerHpPercent = (boss.playerHp / boss.maxPlayerHp) * 100;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Boss Header */}
      <motion.div
        initial={{ opacity: 0, y: -30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-900/30 border border-red-700/30 mb-3">
          <Skull className="w-4 h-4 text-red-400" />
          <span className="text-xs text-red-300 font-semibold tracking-widest uppercase">
            Boss Encounter
          </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100 mb-1">{boss.name}</h2>
        <p className="text-sm text-slate-400 italic">{boss.title}</p>
      </motion.div>

      {/* HP Bars */}
      <div className="space-y-3 mb-6">
        <div className="p-3 rounded-xl bg-red-900/20 border border-red-800/30">
          <div className="flex items-center gap-2 mb-1">
            <Skull className="w-4 h-4 text-red-400" />
            <span className="text-sm font-semibold text-red-300">{boss.name}</span>
            <span className="text-xs text-slate-500 ml-auto">{boss.bossHp}/{boss.maxBossHp}</span>
          </div>
          <ProgressBar value={boss.bossHp} max={boss.maxBossHp} variant="boss" size="lg" showLabel={false} />
        </div>

        <div className="p-3 rounded-xl bg-green-900/20 border border-green-800/30">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-green-400" />
            <span className="text-sm font-semibold text-green-300">Your HP</span>
            <span className="text-xs text-slate-500 ml-auto">{boss.playerHp}/{boss.maxPlayerHp}</span>
          </div>
          <ProgressBar value={boss.playerHp} max={boss.maxPlayerHp} variant="hp" size="lg" showLabel={false} />
        </div>
      </div>

      {/* Phase Indicator */}
      <div className="flex items-center justify-center gap-2 mb-4">
        {boss.phases.map((phase, i) => (
          <div
            key={phase.phase}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium transition-all duration-300",
              i + 1 === boss.currentPhase
                ? "bg-red-500/20 text-red-300 border border-red-500/30"
                : i + 1 < boss.currentPhase
                ? "bg-green-500/20 text-green-300 border border-green-500/30"
                : "bg-slate-800 text-slate-500 border border-slate-700"
            )}
          >
            Phase {phase.phase}
          </div>
        ))}
      </div>

      {/* Current Phase Info */}
      {currentPhase && (
        <motion.div
          key={currentPhase.phase}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4"
        >
          <p className="text-xs text-slate-400">{currentPhase.name}</p>
          <p className="text-xs text-slate-500">{currentPhase.description}</p>
        </motion.div>
      )}

      {/* Question Area */}
      <AnimatePresence mode="wait">
        {currentQuestion && !isDefeated && !isFailed && (
          <motion.div
            key={questionNumber}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
          >
            <Card className="p-6 mb-4 border-red-500/20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-400 font-mono">
                  Question {questionNumber}/{totalQuestions}
                </span>
                {timeRemaining !== undefined && (
                  <span className={cn(
                    "text-xs font-mono flex items-center gap-1",
                    timeRemaining < 10 ? "text-red-400 animate-pulse" : "text-slate-400"
                  )}>
                    <Timer className="w-3 h-3" />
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
                      className="w-full text-left px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-200 disabled:opacity-50 text-sm"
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

      {/* Victory / Defeat Screens */}
      <AnimatePresence>
        {isDefeated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <Trophy className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
            <h3 className="text-xl font-bold text-yellow-400 mb-1">Victory!</h3>
            <p className="text-sm text-slate-400 mb-4">You have defeated {boss.name}!</p>
            <div className="flex justify-center gap-4">
              <Badge variant="gold" size="md">+{boss.rewards.xp} XP</Badge>
              <Badge variant="gold" size="md">+{boss.rewards.gold} Gold</Badge>
            </div>
          </motion.div>
        )}

        {isFailed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 0.8 }}
            className="text-center py-8"
          >
            <Skull className="w-10 h-10 text-red-400 mx-auto mb-2" />
            <h3 className="text-xl font-bold text-red-400 mb-1">Defeated</h3>
            <p className="text-sm text-slate-400">Study and return stronger!</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
