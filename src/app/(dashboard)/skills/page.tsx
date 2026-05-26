"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillTreeView } from "@/components/game/SkillTree";
import { getSkillTreeForClass } from "@/lib/game/skill-tree";
import type { GameClass } from "@/types";
import { Sword, Zap, Star, Shield, Brain, ArrowRight } from "lucide-react";

const CLASSES: Array<{ id: GameClass; label: string; icon: React.ReactNode; description: string }> = [
  { id: "warrior", label: "Warrior", icon: <Sword className="w-5 h-5" />, description: "High repetition, high retention" },
  { id: "mage", label: "Mage", icon: <Zap className="w-5 h-5" />, description: "Conceptual understanding" },
  { id: "rogue", label: "Rogue", icon: <Star className="w-5 h-5" />, description: "Speed and efficiency" },
  { id: "paladin", label: "Paladin", icon: <Shield className="w-5 h-5" />, description: "Steady and consistent" },
  { id: "scholar", label: "Scholar", icon: <Brain className="w-5 h-5" />, description: "Deep understanding" },
];

export default function SkillsPage() {
  const [selectedClass, setSelectedClass] = useState<GameClass>("warrior");
  const [skillPoints, setSkillPoints] = useState(8);
  const [allocated, setAllocated] = useState<Map<string, number>>(new Map());

  const skillTree = getSkillTreeForClass(selectedClass);

  const handleAllocate = (skillId: string) => {
    if (skillPoints <= 0) return;
    const current = allocated.get(skillId) ?? 0;
    const node = skillTree.nodes.find((n) => n.id === skillId);
    if (!node || current >= node.maxLevel) return;

    setAllocated(new Map(allocated.set(skillId, current + 1)));
    setSkillPoints(skillPoints - 1);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Skill Trees</h1>
            <p className="text-sm text-slate-400">Customize your learning style</p>
          </div>
          <Badge variant="gold" size="lg" glow>
            {skillPoints} Points Available
          </Badge>
        </motion.div>

        {/* Class Selection */}
        <div className="grid grid-cols-5 gap-2">
          {CLASSES.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setSelectedClass(cls.id)}
              className={`p-3 rounded-xl border text-center transition-all ${
                selectedClass === cls.id
                  ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                  : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:border-slate-600"
              }`}
            >
              <div className="flex justify-center mb-1">{cls.icon}</div>
              <div className="text-xs font-medium">{cls.label}</div>
              <div className="text-[10px] text-slate-600 mt-0.5">{cls.description}</div>
            </button>
          ))}
        </div>

        {/* Skill Tree */}
        <Card>
          <CardContent className="p-6">
            <SkillTreeView
              skillTree={skillTree}
              allocatedSkills={allocated}
              availablePoints={skillPoints}
              onSkillAllocate={handleAllocate}
              gameClass={selectedClass}
            />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
