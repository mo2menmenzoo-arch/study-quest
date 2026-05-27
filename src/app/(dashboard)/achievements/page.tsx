"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAllAchievements, getTierColor, getTierBgColor, ACHIEVEMENT_TIER_ORDER } from "@/lib/game/achievement-engine";
import type { AchievementCategory, AchievementTier } from "@/types";
import { Trophy, Lock, Loader2 } from "lucide-react";

export default function AchievementsPage() {
  const [category, setCategory] = useState<AchievementCategory | "all">("all");
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/achievements")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setUnlocked(new Set(res.data.map((ua: { achievementId: string }) => ua.achievementId)));
        }
      })
      .finally(() => setLoading(false));
  }, []);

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
          <h1 className="text-2xl font-bold text-slate-100">Achievements</h1>
          <p className="text-sm text-slate-400">{unlocked.size} / {allAchievements.length} unlocked</p>
        </motion.div>

        <div className="grid grid-cols-4 gap-3">
          {ACHIEVEMENT_TIER_ORDER.map((tier) => {
            const total = allAchievements.filter((a) => a.tier === tier).length;
            const earned = allAchievements.filter((a) => a.tier === tier && unlocked.has(a.id)).length;
            return (
              <Card key={tier} className="p-3 text-center">
                <div className={`text-lg font-bold ${getTierColor(tier)}`}>{earned}/{total}</div>
                <div className="text-xs text-slate-500 capitalize">{tier}</div>
              </Card>
            );
          })}
        </div>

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

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((achievement, i) => {
            const isUnlocked = unlocked.has(achievement.id);
            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className={`p-4 ${!isUnlocked ? "opacity-60" : ""} ${getTierBgColor(achievement.tier)}`}>
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${isUnlocked ? "bg-yellow-500/20 border border-yellow-500/30" : "bg-slate-800"}`}>
                      {isUnlocked ? <Trophy className="w-4 h-4 text-yellow-400" /> : <Lock className="w-4 h-4 text-slate-500" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-200">{isUnlocked ? achievement.name : "???"}</h3>
                        <Badge size="sm" variant={achievement.tier === "bronze" ? "warning" : achievement.tier === "silver" ? "info" : achievement.tier === "gold" ? "gold" : "default"}>
                          {achievement.tier}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {achievement.secret && !isUnlocked ? "Secret achievement" : achievement.description}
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
