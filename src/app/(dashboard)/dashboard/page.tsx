"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/game-store";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Sword, BookOpen, Trophy, Zap, Flame, TrendingUp, Clock, Star,
  Users, Target, Activity, Compass, Loader2
} from "lucide-react";
import Link from "next/link";

interface ProfileData {
  id: string; name: string; email: string; image?: string;
  gameClass: string; level: number; totalXp: number;
  adventurerRank: number; streakDays: number; longestStreak: number;
  lastLoginAt: string; createdAt: string;
  stats: { subjects: number; questsDone: number; bossesDefeated: number; achievementsUnlocked: number };
  events: Array<{ id: string; type: string; title: string; description: string | null; read: boolean; createdAt: string }>;
}

export default function DashboardPage() {
  const { setUser } = useGameStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setProfile(res.data);
          setUser({
            id: res.data.id,
            email: res.data.email,
            name: res.data.name,
            gameClass: res.data.gameClass as any,
            level: res.data.level,
            totalXp: res.data.totalXp,
            xpToNextLevel: res.data.level * 1000,
            adventurerRank: res.data.adventurerRank,
            streakDays: res.data.streakDays,
            longestStreak: res.data.longestStreak,
            lastLoginAt: new Date(res.data.lastLoginAt),
            createdAt: new Date(res.data.createdAt),
          });
        }
      })
      .finally(() => setLoading(false));
  }, [setUser]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell>
        <div className="text-center py-12 text-slate-500">
          <p>Could not load profile. Make sure you are signed in.</p>
          <Link href="/login"><Button variant="primary" className="mt-4">Sign In</Button></Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-slate-100">
              Welcome back, {profile.name}
            </h1>
            <p className="text-sm text-slate-400">Ready for today&apos;s adventure?</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="gold" size="md" glow>
              <Flame className="w-3 h-3 mr-1" />
              {profile.streakDays} Day Streak
            </Badge>
            <Badge variant="info" size="md">
              Lv.{profile.level}
            </Badge>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { icon: Trophy, label: "Total XP", value: profile.totalXp.toLocaleString() },
            { icon: BookOpen, label: "Subjects", value: profile.stats.subjects.toString() },
            { icon: Sword, label: "Quests Done", value: profile.stats.questsDone.toString() },
            { icon: TrendingUp, label: "Bosses Defeated", value: profile.stats.bossesDefeated.toString() },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
                    <stat.icon className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">{stat.label}</div>
                    <div className="text-lg font-bold text-slate-100">{stat.value}</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="text-sm font-semibold text-slate-200">Experience Progress</span>
            </div>
            <span className="text-xs text-slate-400">
              Rank {profile.adventurerRank} Adventurer
            </span>
          </div>
          <ProgressBar
            value={profile.totalXp % 1000}
            max={1000}
            variant="xp"
            size="lg"
            label={`Level ${profile.level}`}
          />
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Sword, title: "Quick Quest", subtitle: "Start studying", href: "/quest" },
            { icon: Compass, title: "World Map", subtitle: "Explore realms", href: "/world" },
            { icon: BookOpen, title: "Upload", subtitle: "New material", href: "/library" },
            { icon: Trophy, title: "Achievements", subtitle: "View progress", href: "/achievements" },
          ].map((action, i) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.05 }}
            >
              <Link href={action.href}>
                <Card hover className="p-4 text-center cursor-pointer">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 mb-2">
                    <action.icon className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div className="text-sm font-medium text-slate-200">{action.title}</div>
                  <div className="text-xs text-slate-500">{action.subtitle}</div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                Recent Activity
              </h3>
              {profile.events.length === 0 ? (
                <div className="text-center py-6 text-slate-600">
                  <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent activity. Start a quest!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {profile.events.map((event) => (
                    <div key={event.id} className="flex items-center gap-2 text-sm text-slate-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                      {event.title}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400" />
                Daily Goals
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Complete 1 quest", done: profile.stats.questsDone > 0 },
                  { label: "Answer 10 questions", done: false },
                  { label: "Defeat 1 boss", done: profile.stats.bossesDefeated > 0 },
                  { label: "Maintain streak", done: profile.streakDays > 0 },
                ].map((goal, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      goal.done ? "border-green-500 bg-green-500/20" : "border-slate-600"
                    }`}>
                      {goal.done && (
                        <svg className="w-3 h-3 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className={`text-sm ${goal.done ? "text-slate-500 line-through" : "text-slate-300"}`}>
                      {goal.label}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
