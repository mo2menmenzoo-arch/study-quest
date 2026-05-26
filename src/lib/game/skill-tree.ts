import type { SkillTree, SkillNode, SkillEffect, SkillEffectType, GameClass } from "@/types";

// ─── Universal Skill Trees ────────────────────────────────────

const BASE_SKILL_TREES: Record<string, SkillNode[]> = {
  warrior: [
    { id: "war_double_strike", name: "Double Strike", description: "Answer 2 questions at once", icon: "swords", position: { x: 0, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "damage_boost", value: 20, target: "questions" }] },
    { id: "war_shield_wall", name: "Shield Wall", description: "Block one wrong answer per day", icon: "shield", position: { x: 1, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "special_ability", value: 1, target: "block_wrong" }] },
    { id: "war_battle_cry", name: "Battle Cry", description: "Start quests with a 10% XP bonus", icon: "volume-2", position: { x: 0.5, y: 1 }, tier: 2, maxLevel: 3, prerequisites: ["war_double_strike", "war_shield_wall"], cost: 2, effects: [{ type: "xp_multiplier", value: 1.1, target: "quest_start" }] },
    { id: "war_berserker", name: "Berserker", description: "Increased damage at low HP", icon: "flame", position: { x: 1.5, y: 1 }, tier: 2, maxLevel: 5, prerequisites: ["war_shield_wall"], cost: 2, effects: [{ type: "damage_boost", value: 50, target: "low_hp" }] },
    { id: "war_execute", name: "Execute", description: "Deal 3x damage to boss final phase", icon: "crosshair", position: { x: 1, y: 2 }, tier: 3, maxLevel: 3, prerequisites: ["war_battle_cry", "war_berserker"], cost: 3, effects: [{ type: "damage_boost", value: 200, target: "boss_final_phase" }] },
  ],
  mage: [
    { id: "mage_arcane_insight", name: "Arcane Insight", description: "Get hints on difficult questions", icon: "eye", position: { x: 0, y: 0 }, tier: 1, maxLevel: 5, prerequisites: [], cost: 1, effects: [{ type: "special_ability", value: 1, target: "hints" }] },
    { id: "mage_chain_lightning", name: "Chain Lightning", description: "Correct answers chain to related concepts", icon: "zap", position: { x: 1, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "special_ability", value: 1, target: "chain_knowledge" }] },
    { id: "mage_mana_pool", name: "Mana Pool", description: "Extended study sessions", icon: "droplets", position: { x: 0.5, y: 1 }, tier: 2, maxLevel: 5, prerequisites: ["mage_arcane_insight"], cost: 2, effects: [{ type: "time_bonus", value: 10, target: "session_duration" }] },
    { id: "mage_arcane_explosion", name: "Arcane Explosion", description: "Area-of-effect knowledge on multi-answer questions", icon: "sparkles", position: { x: 1.5, y: 1 }, tier: 2, maxLevel: 3, prerequisites: ["mage_chain_lightning"], cost: 2, effects: [{ type: "damage_boost", value: 15, target: "multi_answer" }] },
    { id: "mage_wisdom_well", name: "Wisdom Well", description: "Greater XP from conceptual understanding", icon: "gem", position: { x: 1, y: 2 }, tier: 3, maxLevel: 3, prerequisites: ["mage_mana_pool", "mage_arcane_explosion"], cost: 3, effects: [{ type: "xp_multiplier", value: 1.25, target: "conceptual_answers" }] },
  ],
  rogue: [
    { id: "rogue_quick_study", name: "Quick Study", description: "Reduced time pressure on questions", icon: "wind", position: { x: 0, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "time_bonus", value: 10, target: "question_time" }] },
    { id: "rogue_backstab", name: "Backstab", description: "Bonus XP on first correct answer", icon: "crosshair", position: { x: 1, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "xp_multiplier", value: 1.5, target: "first_answer" }] },
    { id: "rogue_evasion", name: "Evasion", description: "Chance to avoid damage on wrong answer", icon: "shuffle", position: { x: 0.5, y: 1 }, tier: 2, maxLevel: 5, prerequisites: ["rogue_quick_study"], cost: 2, effects: [{ type: "special_ability", value: 20, target: "evade_chance" }] },
    { id: "rogue_lucky_find", name: "Lucky Find", description: "Better loot from all sources", icon: "clover", position: { x: 1.5, y: 1 }, tier: 2, maxLevel: 5, prerequisites: ["rogue_backstab"], cost: 2, effects: [{ type: "special_ability", value: 15, target: "luck_bonus" }] },
    { id: "rogue_ambush", name: "Ambush", description: "Start boss fights with a free hit", icon: "target", position: { x: 1, y: 2 }, tier: 3, maxLevel: 1, prerequisites: ["rogue_evasion", "rogue_lucky_find"], cost: 3, effects: [{ type: "damage_boost", value: 30, target: "boss_start" }] },
  ],
  paladin: [
    { id: "pal_aura", name: "Aura of Focus", description: "Party-wide focus boost (when in guild)", icon: "sun", position: { x: 0, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "special_ability", value: 5, target: "party_focus" }] },
    { id: "pal_divine_shield", name: "Divine Shield", description: "Protects streak when you miss a day", icon: "shield", position: { x: 1, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "special_ability", value: 1, target: "streak_protect" }] },
    { id: "pal_holy_light", name: "Holy Light", description: "Heal after wrong answers", icon: "heart", position: { x: 0.5, y: 1 }, tier: 2, maxLevel: 3, prerequisites: ["pal_aura"], cost: 2, effects: [{ type: "special_ability", value: 15, target: "heal_amount" }] },
    { id: "pal_blessing", name: "Blessing of Knowledge", description: "Bonus XP for review sessions", icon: "star", position: { x: 1.5, y: 1 }, tier: 2, maxLevel: 3, prerequisites: ["pal_divine_shield"], cost: 2, effects: [{ type: "xp_multiplier", value: 1.3, target: "review_sessions" }] },
    { id: "pal_sacred_mission", name: "Sacred Mission", description: "Double gold from all sources", icon: "crown", position: { x: 1, y: 2 }, tier: 3, maxLevel: 3, prerequisites: ["pal_holy_light", "pal_blessing"], cost: 3, effects: [{ type: "special_ability", value: 100, target: "gold_multiplier" }] },
  ],
  scholar: [
    { id: "sch_focus", name: "Deep Focus", description: "Eliminate time pressure entirely", icon: "brain", position: { x: 0, y: 0 }, tier: 1, maxLevel: 1, prerequisites: [], cost: 1, effects: [{ type: "time_bonus", value: 999, target: "untimed" }] },
    { id: "sch_encyclopedia", name: "Encyclopedia", description: "Extended answer length for complex questions", icon: "book", position: { x: 1, y: 0 }, tier: 1, maxLevel: 3, prerequisites: [], cost: 1, effects: [{ type: "special_ability", value: 1, target: "extended_answer" }] },
    { id: "sch_photographic", name: "Photographic Memory", description: "Improved retention for all concepts", icon: "camera", position: { x: 0.5, y: 1 }, tier: 2, maxLevel: 5, prerequisites: ["sch_focus"], cost: 2, effects: [{ type: "retention_boost", value: 15, target: "all_concepts" }] },
    { id: "sch_synthesis", name: "Synthesis", description: "Bonus for cross-concept connections", icon: "git-branch", position: { x: 1.5, y: 1 }, tier: 2, maxLevel: 3, prerequisites: ["sch_encyclopedia"], cost: 2, effects: [{ type: "special_ability", value: 25, target: "connection_bonus" }] },
    { id: "sch_eureka", name: "Eureka!", description: "Chance to instantly master concepts", icon: "lightbulb", position: { x: 1, y: 2 }, tier: 3, maxLevel: 3, prerequisites: ["sch_photographic", "sch_synthesis"], cost: 3, effects: [{ type: "special_ability", value: 5, target: "instant_mastery_chance" }] },
  ],
};

// ─── Skill Tree Builder ───────────────────────────────────────

export function getSkillTreeForClass(gameClass: GameClass): SkillTree {
  const nodes = BASE_SKILL_TREES[gameClass];
  return {
    subjectId: gameClass,
    nodes,
    connections: buildConnections(nodes),
  };
}

function buildConnections(nodes: SkillNode[]): [string, string][] {
  const connections: [string, string][] = [];
  for (const node of nodes) {
    for (const prereq of node.prerequisites) {
      connections.push([prereq, node.id]);
    }
  }
  return connections;
}

// ─── Skill Calculations ──────────────────────────────────────

export function getSkillCost(
  skill: SkillNode,
  currentLevel: number
): number {
  return skill.cost * (1 + currentLevel * 0.5);
}

export function getSkillEffectValue(
  effect: SkillEffect,
  currentLevel: number,
  maxLevel: number
): number {
  return Math.floor((effect.value / maxLevel) * currentLevel);
}

export function calculateSkillEffects(
  allocations: { skillId: string; level: number }[],
  gameClass: GameClass
): SkillEffect[] {
  const tree = getSkillTreeForClass(gameClass);
  const effects: SkillEffect[] = [];

  for (const allocation of allocations) {
    const node = tree.nodes.find((n) => n.id === allocation.skillId);
    if (!node || allocation.level <= 0) continue;

    for (const effect of node.effects) {
      const currentValue = getSkillEffectValue(effect, allocation.level, node.maxLevel);
      effects.push({
        type: effect.type,
        value: effect.value > 0 ? Math.max(0, currentValue) : 0,
        target: effect.target,
      });
    }
  }

  return effects;
}
