"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { GameItem, Rarity } from "@/types";
import { RARITY_COLORS, RARITY_BG_COLORS, RARITY_GLOW } from "@/lib/game/loot-engine";
import { Badge } from "@/components/ui/badge";
import { Sword, Shield, Gem, FlaskConical, Scroll, Key, Sparkles, Package } from "lucide-react";

interface InventoryProps {
  items: GameItem[];
  onEquip: (itemId: string, slot: string) => void;
  onUse: (itemId: string) => void;
  equippedItems: Record<string, GameItem | null>;
  className?: string;
}

const itemIcons: Record<string, React.ReactNode> = {
  sword: <Sword className="w-4 h-4" />,
  wand: <Sparkles className="w-4 h-4" />,
  book: <Scroll className="w-4 h-4" />,
  shirt: <Shield className="w-4 h-4" />,
  ring: <Gem className="w-4 h-4" />,
  gem: <Gem className="w-4 h-4" />,
  flask: <FlaskConical className="w-4 h-4" />,
  diamond: <Sparkles className="w-4 h-4" />,
  scroll: <Scroll className="w-4 h-4" />,
  key: <Key className="w-4 h-4" />,
};

const slotLabels: Record<string, string> = {
  weapon: "Weapon",
  armor: "Armor",
  accessory: "Accessory",
  consumable: "Consumable",
};

export function InventoryView({
  items,
  onEquip,
  onUse,
  equippedItems,
  className,
}: InventoryProps) {
  const grouped = items.reduce<Record<string, GameItem[]>>((acc, item) => {
    const slot = item.type === "weapon" || item.type === "armor" || item.type === "accessory" ? "equipment" : "consumable";
    if (!acc[slot]) acc[slot] = [];
    acc[slot].push(item);
    return acc;
  }, {});

  return (
    <div className={cn("relative", className)}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-6"
      >
        <h2 className="text-xl font-bold text-slate-100 mb-1">Inventory</h2>
        <p className="text-xs text-slate-400">{items.length} items</p>
      </motion.div>

      {/* Equipment Slots */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        {["weapon", "armor", "accessory"].map((slot) => {
          const equipped = equippedItems[slot];
          return (
            <div
              key={slot}
              className={cn(
                "p-3 rounded-xl border border-dashed text-center",
                equipped
                  ? "bg-indigo-900/20 border-indigo-700/30"
                  : "bg-slate-800/30 border-slate-700/30"
              )}
            >
              <div className="text-xs text-slate-500 mb-1 uppercase tracking-wider">
                {slotLabels[slot]}
              </div>
              {equipped ? (
                <div className="text-xs text-slate-300">{equipped.name}</div>
              ) : (
                <div className="text-xs text-slate-600">Empty</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Item Grid */}
      {Object.entries(grouped).map(([category, categoryItems]) => (
        <div key={category} className="mb-4">
          <h3 className="text-sm font-semibold text-slate-400 mb-2 capitalize">{category}</h3>
          <div className="grid grid-cols-2 gap-2">
            {categoryItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                  "p-3 rounded-xl border cursor-pointer transition-all duration-200 hover:scale-[1.02]",
                  RARITY_BG_COLORS[item.rarity as Rarity] || RARITY_BG_COLORS.common,
                  RARITY_GLOW[item.rarity as Rarity] || "",
                )}
                onClick={() => {
                  if (item.type === "consumable") onUse(item.id);
                  else onEquip(item.id, item.type);
                }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={RARITY_COLORS[item.rarity as Rarity] || "text-slate-300"}>
                    {itemIcons[item.icon] || <Package className="w-4 h-4" />}
                  </span>
                  <span className="text-xs font-semibold text-slate-200 truncate">{item.name}</span>
                </div>
                <p className="text-xs text-slate-500 truncate">{item.description}</p>
                <Badge variant={`rarity-${item.rarity}` as "default"} size="sm" className="mt-1">
                  {item.rarity}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>
      ))}

      {items.length === 0 && (
        <div className="text-center py-8 text-slate-600">
          <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No items yet. Complete quests to earn loot!</p>
        </div>
      )}
    </div>
  );
}
