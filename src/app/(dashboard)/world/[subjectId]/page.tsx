"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { useGameStore } from "@/store/game-store";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { WorldMap } from "@/components/game/WorldMap";
import type { GameWorld, Zone } from "@/types";
import { Compass, Target, Loader2, Sword } from "lucide-react";
import Link from "next/link";

interface RawQuest { id: string; title: string; description: string; type: string; status: string; difficulty: number; xpReward: number; goldReward: number; timeLimit: number | null; zoneId: string | null; orderIndex: number | null; objectives: Array<{ completed: boolean }>; }

interface RawZone { id: string; name: string; description: string; chapter: number | null; status: string; positionX: number; positionY: number; connections: unknown; orderIndex: number | null; }

interface SubjectData { id: string; userId: string; name: string; description: string | null; theme: string; status: string; sourceType: string; zones: RawZone[]; _count: { quests: number; bosses: number }; }

export default function WorldPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const { user } = useGameStore();
  const [subject, setSubject] = useState<SubjectData | null>(null);
  const [quests, setQuests] = useState<RawQuest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!subjectId) return;
    Promise.all([
      fetch(`/api/subjects/${subjectId}`).then((r) => r.json()),
      fetch(`/api/subjects/${subjectId}/quests`).then((r) => r.json()),
    ]).then(([subRes, questsRes]) => {
      if (subRes.success) setSubject(subRes.data);
      if (questsRes.success) setQuests(questsRes.data);
    }).finally(() => setLoading(false));
  }, [subjectId]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!subject) {
    return (
      <AppShell>
        <div className="text-center py-12 text-slate-500">
          <Compass className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Subject not found</p>
          <Link href="/world"><Button variant="ghost" className="mt-4">Back to worlds</Button></Link>
        </div>
      </AppShell>
    );
  }

  const completedQuests = quests.filter((q) => q.status === "completed").length;
  const totalQuests = quests.length;
  const progress = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;

  const zones: Zone[] = subject.zones.map((z) => ({
    id: z.id,
    name: z.name,
    description: z.description,
    chapter: z.chapter ?? 1,
    status: z.status as Zone["status"],
    questCount: quests.filter((q) => q.zoneId === z.id).length,
    completedQuests: quests.filter((q) => q.zoneId === z.id && q.status === "completed").length,
    discoveries: 0,
    totalDiscoveries: 0,
    position: { x: z.positionX, y: z.positionY },
    connections: Array.isArray(z.connections) ? z.connections : [],
  }));

  const world: GameWorld = {
    id: subject.id,
    subjectId: subject.id,
    name: subject.name,
    theme: subject.theme as GameWorld["theme"],
    description: subject.description ?? "A world of knowledge",
    lore: `Master the ${subject.name} material.`,
    zones,
    totalZones: zones.length,
    completedZones: zones.filter((z) => z.status === "completed").length,
    unlockedZones: zones.filter((z) => z.status !== "locked").length,
    bossAvailable: subject._count.bosses > 0,
  };

  const handleZoneClick = (zone: Zone) => {};

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">{subject.name}</h1>
            <p className="text-sm text-slate-400">{subject.description ?? "Explore the realms of knowledge"}</p>
          </div>
          <Badge variant="info">
            <Compass className="w-3 h-3 mr-1" />
            {world.unlockedZones}/{world.totalZones} Zones
          </Badge>
        </motion.div>

        <Card>
          <CardContent className="p-6">
            <WorldMap world={world} zones={world.zones} onZoneClick={handleZoneClick} onBossClick={() => {}} />
          </CardContent>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-200">Mastery Progress</span>
            <span className="text-xs text-slate-400">{completedQuests}/{totalQuests}</span>
          </div>
          <ProgressBar value={completedQuests} max={Math.max(totalQuests, 1)} variant="xp" size="lg" label={`${progress}%`} />
        </Card>

        <div>
          <h2 className="text-lg font-semibold text-slate-200 mb-3">Quests</h2>
          {quests.length === 0 ? (
            <div className="text-center py-8 text-slate-600">
              <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No quests yet for this subject.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {quests.map((quest) => (
                <Link key={quest.id} href="/quest">
                  <Card hover className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-slate-200">{quest.title}</h3>
                      <Badge variant={quest.status === "completed" ? "success" : "default"} size="sm">{quest.status}</Badge>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">{quest.description}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Sword className="w-3 h-3" /> +{quest.xpReward} XP</span>
                      <span>Lv.{quest.difficulty}</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
