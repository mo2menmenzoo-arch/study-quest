"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { SkillTree, SkillNode, GameClass } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { Lock, Star, Zap, Brain, Shield, Sword } from "lucide-react";

interface SkillTreeProps {
  skillTree: SkillTree;
  allocatedSkills: Map<string, number>;
  availablePoints: number;
  onSkillAllocate: (skillId: string) => void;
  gameClass: GameClass;
  className?: string;
}

const classIcons: Record<GameClass, React.ReactNode> = {
  warrior: <Sword className="w-5 h-5" />,
  mage: <Zap className="w-5 h-5" />,
  rogue: <Star className="w-5 h-5" />,
  paladin: <Shield className="w-5 h-5" />,
  scholar: <Brain className="w-5 h-5" />,
};

const classColors: Record<GameClass, string> = {
  warrior: "from-red-500/10 to-red-900/10 border-red-700/30",
  mage: "from-blue-500/10 to-blue-900/10 border-blue-700/30",
  rogue: "from-green-500/10 to-green-900/10 border-green-700/30",
  paladin: "from-yellow-500/10 to-yellow-900/10 border-yellow-700/30",
  scholar: "from-purple-500/10 to-purple-900/10 border-purple-700/30",
};

export function SkillTreeView({
  skillTree,
  allocatedSkills,
  availablePoints,
  onSkillAllocate,
  gameClass,
  className,
}: SkillTreeProps) {
  return (
    <div className={cn("relative", className)}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className={cn(
            "p-2 rounded-lg bg-gradient-to-br",
            classColors[gameClass]
          )}>
            {classIcons[gameClass]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100 capitalize">{gameClass} Skill Tree</h2>
            <p className="text-xs text-slate-400">
              Available Points: <span className="text-yellow-400 font-bold">{availablePoints}</span>
            </p>
          </div>
        </div>
      </motion.div>

      {/* Skill Nodes */}
      <div className="grid grid-cols-2 gap-3">
        {skillTree.nodes.map((node, i) => {
          const currentLevel = allocatedSkills.get(node.id) ?? 0;
          const isMaxed = currentLevel >= node.maxLevel;
          const canAfford = availablePoints >= node.cost;
          const hasPrerequisites = node.prerequisites.every(
            (p) => (allocatedSkills.get(p) ?? 0) > 0
          );
          const isAvailable = hasPrerequisites && canAfford && !isMaxed;

          return (
            <motion.button
              key={node.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => isAvailable && onSkillAllocate(node.id)}
              disabled={!isAvailable}
              className={cn(
                "p-4 rounded-xl border text-left transition-all duration-300",
                isMaxed && "bg-green-900/20 border-green-700/30",
                currentLevel > 0 && !isMaxed && "bg-indigo-900/20 border-indigo-700/30",
                isAvailable && "bg-slate-800/50 border-slate-700/50 hover:border-indigo-500/50 cursor-pointer",
                !isAvailable && !isMaxed && currentLevel === 0 && "bg-slate-900/50 border-slate-800/50 opacity-60 cursor-not-allowed"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-200">{node.name}</span>
                {currentLevel > 0 && (
                  <Badge variant={isMaxed ? "success" : "info"} size="sm">
                    {currentLevel}/{node.maxLevel}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-2">{node.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5">
                  {Array.from({ length: node.maxLevel }, (_, i) => (
                    <div
                      key={i}
                      className={cn(
                        "w-2 h-2 rounded-full",
                        i < currentLevel ? "bg-indigo-400" : "bg-slate-700"
                      )}
                    />
                  ))}
                </div>
                {!isMaxed && (
                  <span className={cn(
                    "text-xs font-mono",
                    canAfford ? "text-yellow-400" : "text-slate-600"
                  )}>
                    {node.cost} SP
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
