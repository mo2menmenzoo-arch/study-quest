import type { GameItem, ItemStats, ItemRequirements, Rarity, GameClass } from "@/types";
import { pickRandom, randomBetween } from "@/lib/utils/cn";

// ─── Item Definitions ─────────────────────────────────────────

const ITEM_DEFINITIONS: Record<string, Omit<GameItem, "id">> = {
  // Weapons
  knowledge_sword: {
    name: "Knowledge Sword",
    description: "A blade forged from pure understanding. Cuts through ignorance.",
    type: "weapon",
    rarity: "common",
    icon: "sword",
    stats: { xpBoost: 1.1, damageBonus: 5 },
    stackable: false, maxStack: 1,
  },
  wisdom_staff: {
    name: "Wisdom Staff",
    description: "Channels the power of deep understanding through its crystalline core.",
    type: "weapon", rarity: "uncommon", icon: "wand",
    stats: { xpBoost: 1.15, retentionBonus: 5 },
    requirements: { level: 3 },
    stackable: false, maxStack: 1,
  },
  arcane_tome: {
    name: "Arcane Tome",
    description: "Contains the secrets of accelerated learning. Each page is a revelation.",
    type: "weapon", rarity: "rare", icon: "book",
    stats: { xpBoost: 1.25, damageBonus: 8, retentionBonus: 10 },
    requirements: { level: 5 },
    stackable: false, maxStack: 1,
  },

  // Armor
  scholars_robe: {
    name: "Scholar's Robe",
    description: "Woven from the fabric of focus. Enhances concentration.",
    type: "armor", rarity: "common", icon: "shirt",
    stats: { defenseBonus: 3, timeBonus: 5 },
    stackable: false, maxStack: 1,
  },
  enchanted_vestments: {
    name: "Enchanted Vestments",
    description: "Infused with protective learning enchantments.",
    type: "armor", rarity: "uncommon", icon: "shirt",
    stats: { defenseBonus: 8, retentionBonus: 5 },
    requirements: { level: 4 },
    stackable: false, maxStack: 1,
  },

  // Accessories
  ring_of_focus: {
    name: "Ring of Focus",
    description: "Sharpens your mind and blocks distractions.",
    type: "accessory", rarity: "rare", icon: "ring",
    stats: { timeBonus: 15, luckBonus: 5 },
    requirements: { level: 3 },
    stackable: false, maxStack: 1,
  },
  amulet_of_wisdom: {
    name: "Amulet of Wisdom",
    description: "An ancient amulet that amplifies learning capabilities.",
    type: "accessory", rarity: "epic", icon: "gem",
    stats: { xpBoost: 1.3, retentionBonus: 15, luckBonus: 10 },
    requirements: { level: 7 },
    stackable: false, maxStack: 1,
  },

  // Consumables
  xp_boost_potion: {
    name: "XP Boost Potion",
    description: "Doubles XP gained for the next 30 minutes.",
    type: "consumable", rarity: "uncommon", icon: "flask",
    stats: { xpBoost: 2.0 },
    stackable: true, maxStack: 10,
  },
  knowledge_crystal: {
    name: "Knowledge Crystal",
    description: "Contains concentrated knowledge. Instantly boosts retention.",
    type: "consumable", rarity: "uncommon", icon: "diamond",
    stats: { retentionBonus: 25 },
    stackable: true, maxStack: 20,
  },
  focus_elixir: {
    name: "Focus Elixir",
    description: "Grants exceptional focus for challenging content.",
    type: "consumable", rarity: "rare", icon: "flask",
    stats: { timeBonus: 30, luckBonus: 10 },
    stackable: true, maxStack: 5,
  },

  // Relics
  ancient_scroll: {
    name: "Ancient Scroll",
    description: "A scroll containing forgotten wisdom. Increases understanding.",
    type: "relic", rarity: "legendary", icon: "scroll",
    stats: { xpBoost: 1.5, retentionBonus: 30, luckBonus: 15 },
    requirements: { level: 10 },
    stackable: false, maxStack: 1,
  },

  // Key Items
  dungeon_key: {
    name: "Dungeon Key",
    description: "Unlocks a special challenge dungeon.",
    type: "key_item", rarity: "uncommon", icon: "key",
    stats: {},
    stackable: true, maxStack: 5,
  },
};

// ─── Loot Generation ──────────────────────────────────────────

interface LootTableEntry {
  itemId: string;
  weight: number;
  minQuantity: number;
  maxQuantity: number;
}

const LOOT_TABLES: Record<string, LootTableEntry[]> = {
  quest_reward: [
    { itemId: "knowledge_crystal", weight: 40, minQuantity: 1, maxQuantity: 3 },
    { itemId: "xp_boost_potion", weight: 25, minQuantity: 1, maxQuantity: 2 },
    { itemId: "knowledge_sword", weight: 15, minQuantity: 1, maxQuantity: 1 },
    { itemId: "scholars_robe", weight: 15, minQuantity: 1, maxQuantity: 1 },
    { itemId: "ring_of_focus", weight: 5, minQuantity: 1, maxQuantity: 1 },
  ],
  boss_reward: [
    { itemId: "wisdom_staff", weight: 25, minQuantity: 1, maxQuantity: 1 },
    { itemId: "enchanted_vestments", weight: 20, minQuantity: 1, maxQuantity: 1 },
    { itemId: "arcane_tome", weight: 15, minQuantity: 1, maxQuantity: 1 },
    { itemId: "focus_elixir", weight: 20, minQuantity: 1, maxQuantity: 2 },
    { itemId: "amulet_of_wisdom", weight: 10, minQuantity: 1, maxQuantity: 1 },
    { itemId: "ancient_scroll", weight: 5, minQuantity: 1, maxQuantity: 1 },
    { itemId: "dungeon_key", weight: 5, minQuantity: 1, maxQuantity: 2 },
  ],
  daily_reward: [
    { itemId: "knowledge_crystal", weight: 50, minQuantity: 1, maxQuantity: 2 },
    { itemId: "xp_boost_potion", weight: 30, minQuantity: 1, maxQuantity: 1 },
    { itemId: "dungeon_key", weight: 20, minQuantity: 1, maxQuantity: 1 },
  ],
};

export function rollForLoot(tableKey: "quest_reward" | "boss_reward" | "daily_reward", luckBonus = 0): { itemId: string; quantity: number } | null {
  const table = LOOT_TABLES[tableKey];
  if (!table) return null;

  const roll = Math.random() * 100;
  let cumulative = 0;

  for (const entry of table) {
    cumulative += entry.weight + (luckBonus > 0 ? entry.weight * (luckBonus / 100) : 0);
    if (roll <= cumulative) {
      return {
        itemId: entry.itemId,
        quantity: randomBetween(entry.minQuantity, entry.maxQuantity),
      };
    }
  }

  return null;
}

export function rollMultipleLoot(
  tableKey: "quest_reward" | "boss_reward" | "daily_reward",
  rolls: number,
  luckBonus = 0
): { itemId: string; quantity: number }[] {
  return Array.from({ length: rolls }, () => rollForLoot(tableKey, luckBonus))
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .reduce<{ itemId: string; quantity: number }[]>((acc, curr) => {
      const existing = acc.find((i) => i.itemId === curr.itemId);
      if (existing) existing.quantity += curr.quantity;
      else acc.push(curr);
      return acc;
    }, []);
}

export function getItemDefinition(itemId: string): Omit<GameItem, "id"> | undefined {
  return ITEM_DEFINITIONS[itemId];
}

export function createItemInstance(itemId: string): GameItem | undefined {
  const def = ITEM_DEFINITIONS[itemId];
  if (!def) return undefined;
  return { id: crypto.randomUUID(), ...def };
}

// ─── Rarity Colors ────────────────────────────────────────────

export const RARITY_COLORS: Record<Rarity, string> = {
  common: "text-gray-300",
  uncommon: "text-green-400",
  rare: "text-blue-400",
  epic: "text-purple-400",
  legendary: "text-orange-400",
};

export const RARITY_BG_COLORS: Record<Rarity, string> = {
  common: "bg-gray-900/80 border-gray-700",
  uncommon: "bg-green-900/20 border-green-700/50",
  rare: "bg-blue-900/20 border-blue-700/50",
  epic: "bg-purple-900/20 border-purple-700/50",
  legendary: "bg-orange-900/20 border-orange-700/50",
};

export const RARITY_GLOW: Record<Rarity, string> = {
  common: "",
  uncommon: "shadow-[0_0_10px_rgba(74,222,128,0.3)]",
  rare: "shadow-[0_0_15px_rgba(96,165,250,0.4)]",
  epic: "shadow-[0_0_20px_rgba(192,132,252,0.5)]",
  legendary: "shadow-[0_0_30px_rgba(251,146,60,0.6)]",
};
