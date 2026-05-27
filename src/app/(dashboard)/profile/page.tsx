"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { User, Sword, BookOpen, Trophy, Zap, Calendar, Shield, Star, Loader2 } from "lucide-react";
import Link from "next/link";

interface ProfileData {
  id: string; name: string; email: string; image?: string;
  gameClass: string; level: number; totalXp: number;
  adventurerRank: number; streakDays: number; longestStreak: number;
  lastLoginAt: string; createdAt: string;
  stats: { subjects: number; questsDone: number; bossesDefeated: number; achievementsUnlocked: number };
  recentAchievements: Array<{ id: string; name: string; description: string; tier: string; icon: string }>;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((res) => { if (res.success) setProfile(res.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </AppShell>
    );
  }

  const p = profile ?? {
    id: "", name: "Hero", email: "", gameClass: "warrior",
    level: 1, totalXp: 0, adventurerRank: 1, streakDays: 0, longestStreak: 0,
    lastLoginAt: new Date().toISOString(), createdAt: new Date().toISOString(),
    stats: { subjects: 0, questsDone: 0, bossesDefeated: 0, achievementsUnlocked: 0 },
    recentAchievements: [],
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-2xl font-bold text-slate-100">Profile</h1>
          <p className="text-sm text-slate-400">Your hero&apos;s journey</p>
        </motion.div>

        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-900/30 to-purple-900/30 p-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-indigo-500/25">
                {p.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-100">{p.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="info">
                    <Star className="w-3 h-3 mr-1" /> Level {p.level}
                  </Badge>
                  <Badge variant="gold">
                    <Sword className="w-3 h-3 mr-1" /> {p.gameClass}
                  </Badge>
                  <Badge variant="default">Rank {p.adventurerRank}</Badge>
                </div>
              </div>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="mb-4">
              <ProgressBar value={p.totalXp % 1000} max={1000} variant="xp" size="lg" label={`Level ${p.level} Progress`} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Zap, label: "Total XP", value: p.totalXp.toLocaleString() },
                { icon: Calendar, label: "Streak", value: `${p.streakDays} days` },
                { icon: Trophy, label: "Best Streak", value: `${p.longestStreak} days` },
                { icon: Shield, label: "Rank", value: `#${p.adventurerRank}` },
              ].map((stat) => (
                <div key={stat.label} className="text-center p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <stat.icon className="w-4 h-4 mx-auto mb-1 text-indigo-400" />
                  <div className="text-lg font-bold text-slate-100">{stat.value}</div>
                  <div className="text-xs text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" /> Learning Stats
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Subjects", value: p.stats.subjects.toString() },
                  { label: "Quests Completed", value: p.stats.questsDone.toString() },
                  { label: "Bosses Defeated", value: p.stats.bossesDefeated.toString() },
                  { label: "Achievements", value: p.stats.achievementsUnlocked.toString() },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between py-1">
                    <span className="text-sm text-slate-400">{s.label}</span>
                    <span className="text-sm font-semibold text-slate-200">{s.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-400" /> Recent Achievements
              </h3>
              {p.recentAchievements.length === 0 ? (
                <div className="text-center py-6 text-slate-600">
                  <Trophy className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No achievements yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {p.recentAchievements.map((ach) => (
                    <div key={ach.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30">
                      <div className="w-8 h-8 rounded-lg bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                        <Trophy className="w-4 h-4 text-yellow-400" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-200">{ach.name}</div>
                        <div className="text-xs text-slate-500">{ach.description}</div>
                      </div>
                      <Badge size="sm" variant="warning" className="ml-auto">{ach.tier}</Badge>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/achievements">
                <Button variant="ghost" size="sm" className="w-full mt-3">View All Achievements</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
