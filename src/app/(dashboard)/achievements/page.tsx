"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAllAchievements, getTierColor, getTierBgColor, ACHIEVEMENT_TIER_ORDER } from "@/lib/game/achievement-engine";
import type { AchievementCategory, AchievementTier } from "@/types";
import { Trophy, Lock, Sparkles, Eye } from "lucide-react";

export default function AchievementsPage() {
  const [category, setCategory] = useState<AchievementCategory | "all">("all");

  const allAchievements = getAllAchievements();
  const filtered = category === "all" ? allAchievements : allAchievements.filter((a) => a.category === category);

  const categories: Array<{ value: AchievementCategory | "all"; label: string }> = [
    { value: "all", label: "All" },
    { value: "quest", label: "Quests" },
    { value: "boss", label: "Bosses" },
    { value: "streak", label: "Streaks" },
    { value: "mastery", label: "Mastery" },
    { value: "special", label: "Special" },
    { value: "hidden", label: "Hidden" },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-2xl font-bold text-slate-100">Achievements</h1>
          <p className="text-sm text-slate-400">Track your legendary feats</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          {ACHIEVEMENT_TIER_ORDER.map((tier) => {
            const count = allAchievements.filter((a) => a.tier === tier).length;
            return (
              <Card key={tier} className="p-3 text-center">
                <div className={`text-lg font-bold ${getTierColor(tier)}`}>{count}</div>
                <div className="text-xs text-slate-500 capitalize">{tier}</div>
              </Card>
            );
          })}
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                category === cat.value
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "text-slate-400 hover:text-slate-300 bg-slate-800/50 border border-slate-700/50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Achievement Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((achievement, i) => {
            const isLocked = true; // In real app, check user's progress
            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className={`p-4 ${isLocked ? "opacity-60" : ""} ${getTierBgColor(achievement.tier)}`}>
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${isLocked ? "bg-slate-800" : "bg-yellow-500/20 border border-yellow-500/30"}`}>
                      {isLocked ? <Lock className="w-4 h-4 text-slate-500" /> : <Trophy className="w-4 h-4 text-yellow-400" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-200">{isLocked ? "???" : achievement.name}</h3>
                        <Badge size="sm" variant={achievement.tier === "bronze" ? "warning" : achievement.tier === "silver" ? "info" : achievement.tier === "gold" ? "gold" : "default"}>
                          {achievement.tier}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {achievement.secret && isLocked ? "Secret achievement" : achievement.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-600">
                        <span>+{achievement.reward.xp} XP</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
