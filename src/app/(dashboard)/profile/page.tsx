"use client";

import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { useGameStore } from "@/store/game-store";
import { User, Sword, BookOpen, Trophy, Zap, Calendar, Shield, Star } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const { user } = useGameStore();

  const profileUser = user ?? {
    id: "1", email: "hero@studyquests.com", name: "Hero Adventurer",
    gameClass: "warrior" as const, level: 7, totalXp: 3450, xpToNextLevel: 5500,
    adventurerRank: 3, streakDays: 12, longestStreak: 30,
    lastLoginAt: new Date(), createdAt: new Date(),
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-2xl font-bold text-slate-100">Profile</h1>
          <p className="text-sm text-slate-400">Your hero&apos;s journey</p>
        </motion.div>

        {/* Hero Card */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-900/30 to-purple-900/30 p-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-indigo-500/25">
                {profileUser.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-100">{profileUser.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="info">
                    <Star className="w-3 h-3 mr-1" />
                    Level {profileUser.level}
                  </Badge>
                  <Badge variant="gold">
                    <Sword className="w-3 h-3 mr-1" />
                    {profileUser.gameClass}
                  </Badge>
                  <Badge variant="default">
                    Rank {profileUser.adventurerRank}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="mb-4">
              <ProgressBar
                value={profileUser.totalXp}
                max={profileUser.xpToNextLevel}
                variant="xp"
                size="lg"
                label={`Level ${profileUser.level} Progress`}
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Zap, label: "Total XP", value: profileUser.totalXp.toLocaleString() },
                { icon: Calendar, label: "Streak", value: `${profileUser.streakDays} days` },
                { icon: Trophy, label: "Best Streak", value: `${profileUser.longestStreak} days` },
                { icon: Shield, label: "Rank", value: `#${profileUser.adventurerRank}` },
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

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Learning Stats
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Quests Completed", value: "28" },
                  { label: "Bosses Defeated", value: "5" },
                  { label: "Concepts Mastered", value: "47" },
                  { label: "Questions Answered", value: "342" },
                  { label: "Accuracy Rate", value: "82%" },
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
                <Trophy className="w-4 h-4 text-yellow-400" />
                Recent Achievements
              </h3>
              <div className="space-y-3">
                {[
                  { name: "First Steps", desc: "Complete first quest", tier: "bronze" as const },
                  { name: "Week Warrior", desc: "7-day streak", tier: "bronze" as const },
                  { name: "Boss Slayer", desc: "Defeat first boss", tier: "silver" as const },
                ].map((ach) => (
                  <div key={ach.name} className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30">
                    <div className="w-8 h-8 rounded-lg bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                      <Trophy className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-200">{ach.name}</div>
                      <div className="text-xs text-slate-500">{ach.desc}</div>
                    </div>
                    <Badge size="sm" variant={ach.tier === "bronze" ? "warning" : ach.tier === "silver" ? "info" : "gold"} className="ml-auto">{ach.tier}</Badge>
                  </div>
                ))}
              </div>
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
