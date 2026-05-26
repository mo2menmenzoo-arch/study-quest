"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { GameWorld, Zone } from "@/types";
import { Lock, CheckCircle2, Circle, Sword } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface WorldMapProps {
  world: GameWorld;
  zones: Zone[];
  onZoneClick: (zone: Zone) => void;
  onBossClick: () => void;
  className?: string;
}

export function WorldMap({
  world,
  zones,
  onZoneClick,
  onBossClick,
  className,
}: WorldMapProps) {
  const totalProgress = zones.filter((z) => z.status === "completed").length;
  const progressPercent = (totalProgress / zones.length) * 100;

  return (
    <div className={cn("relative", className)}>
      {/* World Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-slate-100">{world.name}</h1>
          <Badge variant="info">{world.theme.replace("_", " ")}</Badge>
        </div>
        <p className="text-sm text-slate-400 mb-3">{world.description}</p>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className="flex-1 h-1.5 rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span>{totalProgress}/{zones.length} Zones</span>
        </div>
      </motion.div>

      {/* World Lore */}
      {world.lore && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-3 rounded-xl bg-indigo-900/20 border border-indigo-800/30"
        >
          <p className="text-xs italic text-indigo-300/80">{world.lore}</p>
        </motion.div>
      )}

      {/* Zones */}
      <div className="grid gap-3">
        {zones.map((zone, i) => (
          <motion.button
            key={zone.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => zone.status === "unlocked" && onZoneClick(zone)}
            disabled={zone.status === "locked"}
            className={cn(
              "w-full text-left p-4 rounded-xl border transition-all duration-300",
              zone.status === "completed" && "bg-green-900/20 border-green-700/30",
              zone.status === "unlocked" && "bg-slate-800/50 border-slate-700/50 hover:border-indigo-500/50 hover:bg-indigo-500/10 cursor-pointer",
              zone.status === "locked" && "bg-slate-900/50 border-slate-800/50 opacity-50 cursor-not-allowed"
            )}
          >
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center",
                zone.status === "completed" && "bg-green-500/20",
                zone.status === "unlocked" && "bg-indigo-500/20",
                zone.status === "locked" && "bg-slate-800"
              )}>
                {zone.status === "completed" && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                {zone.status === "unlocked" && <Circle className="w-4 h-4 text-indigo-400" />}
                {zone.status === "locked" && <Lock className="w-4 h-4 text-slate-500" />}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-slate-200">{zone.name}</h3>
                <p className="text-xs text-slate-400">{zone.description}</p>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-slate-500">
                  {zone.completedQuests}/{zone.questCount}
                </div>
                <div className="text-xs text-slate-600">quests</div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Boss Button */}
      {world.bossAvailable && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <button
            onClick={onBossClick}
            className="w-full p-4 rounded-xl bg-gradient-to-r from-red-900/30 to-purple-900/30 border border-red-700/30 hover:border-red-500/50 transition-all duration-300 group"
          >
            <div className="flex items-center justify-center gap-3">
              <Sword className="w-5 h-5 text-red-400 group-hover:animate-pulse" />
              <span className="text-sm font-bold text-red-300">Challenge the Boss</span>
            </div>
          </button>
        </motion.div>
      )}
    </div>
  );
}
