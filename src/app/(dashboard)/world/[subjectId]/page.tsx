"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/game-store";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { WorldMap } from "@/components/game/WorldMap";
import type { GameWorld, Zone } from "@/types";
import { Compass, Lock, Unlock, Target } from "lucide-react";

export default function WorldPage() {
  const [selectedWorld, setSelectedWorld] = useState<string | null>(null);
  const { user } = useGameStore();

  const mockWorld: GameWorld = {
    id: "w1",
    subjectId: "s1",
    name: "The Realm of Knowledge",
    theme: "fantasy",
    description: "A vast world of learning and discovery",
    lore: "In the age of enlightenment, knowledge was scattered across this realm. Each zone holds ancient wisdom waiting to be rediscovered.",
    zones: [
      { id: "z1", name: "The Awakening", description: "Begin your journey", chapter: 1, status: "completed", questCount: 3, completedQuests: 3, discoveries: 2, totalDiscoveries: 3, position: { x: 0, y: 0 }, connections: ["z2"] },
      { id: "z2", name: "The Scholar's Path", description: "Deepen your understanding", chapter: 2, status: "unlocked", questCount: 3, completedQuests: 1, discoveries: 0, totalDiscoveries: 3, position: { x: 100, y: 50 }, connections: ["z1", "z3"] },
      { id: "z3", name: "The Tower of Wisdom", description: "Face greater challenges", chapter: 3, status: "locked", questCount: 3, completedQuests: 0, discoveries: 0, totalDiscoveries: 3, position: { x: 200, y: 0 }, connections: ["z2"] },
    ],
    totalZones: 3,
    completedZones: 1,
    unlockedZones: 2,
    bossAvailable: true,
  };

  const handleZoneClick = (zone: Zone) => {
    console.log("Zone clicked:", zone.name);
  };

  const handleBossClick = () => {
    console.log("Boss fight triggered");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-slate-100">World Map</h1>
            <p className="text-sm text-slate-400">Explore the realms of knowledge</p>
          </div>
          <Badge variant="info">
            <Compass className="w-3 h-3 mr-1" />
            {mockWorld.zones.filter((z) => z.status === "unlocked" || z.status === "completed").length}/{mockWorld.totalZones} Unlocked
          </Badge>
        </motion.div>

        {/* World Card */}
        <Card>
          <CardContent className="p-6">
            <WorldMap
              world={mockWorld}
              zones={mockWorld.zones}
              onZoneClick={handleZoneClick}
              onBossClick={handleBossClick}
            />
          </CardContent>
        </Card>

        {/* Subject Worlds */}
        <div>
          <h2 className="text-lg font-semibold text-slate-200 mb-3">Your Worlds</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {mockSubjects.map((subject, i) => (
              <motion.div
                key={subject.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card hover className="p-4 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center">
                      <subject.icon className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-200">{subject.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-400" style={{ width: `${subject.progress}%` }} />
                        </div>
                        <span className="text-xs text-slate-500">{subject.progress}%</span>
                      </div>
                    </div>
                    <Badge variant={subject.status === "active" ? "success" : "info"} size="sm">
                      {subject.status === "active" ? "Active" : "Ready"}
                    </Badge>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

const mockSubjects: Array<{
  name: string;
  progress: number;
  status: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { name: "Biology 101", progress: 65, status: "active", icon: Target },
  { name: "World History", progress: 30, status: "active", icon: Compass },
  { name: "Calculus", progress: 0, status: "ready", icon: Unlock },
  { name: "Physics", progress: 85, status: "active", icon: Target },
];
