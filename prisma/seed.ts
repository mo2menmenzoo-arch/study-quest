import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ── Demo User ──
  const passwordHash = await bcrypt.hash("quest123", 10);
  const user = await prisma.user.upsert({
    where: { email: "hero@studyquests.com" },
    update: {},
    create: {
      email: "hero@studyquests.com",
      name: "Aria Questfinder",
      passwordHash,
      gameClass: "mage",
      level: 5,
      totalXp: 2450,
      adventurerRank: 3,
      streakDays: 7,
      longestStreak: 14,
    },
  });
  console.log(`  ✓ User: ${user.name} (level ${user.level})`);

  // ── Subjects ──
  const biology = await prisma.subject.create({
    data: {
      userId: user.id,
      name: "Biology 101",
      description: "The study of living organisms, from cells to ecosystems. Explore the fundamental principles of life.",
      theme: "forest",
      status: "ready",
      sourceType: "pdf",
    },
  });

  const history = await prisma.subject.create({
    data: {
      userId: user.id,
      name: "World History",
      description: "Journey through human civilization from ancient times to the modern era. Discover the events that shaped our world.",
      theme: "ancient",
      status: "ready",
      sourceType: "manual",
    },
  });

  const calculus = await prisma.subject.create({
    data: {
      userId: user.id,
      name: "Calculus",
      description: "Master the mathematics of change — derivatives, integrals, and infinite series.",
      theme: "celestial",
      status: "ready",
      sourceType: "manual",
    },
  });

  const physics = await prisma.subject.create({
    data: {
      userId: user.id,
      name: "Physics",
      description: "Understand the laws that govern the universe — from classical mechanics to quantum theory.",
      theme: "elemental",
      status: "ready",
      sourceType: "pdf",
    },
  });
  console.log(`  ✓ Subjects: ${[biology, history, calculus, physics].map(s => s.name).join(", ")}`);

  // ── Concepts ──
  const concepts = await Promise.all([
    prisma.concept.create({ data: { subjectId: biology.id, name: "Cell Structure", definition: "The basic structural and functional unit of all living organisms.", difficulty: 2, chapter: 1 } }),
    prisma.concept.create({ data: { subjectId: biology.id, name: "Photosynthesis", definition: "The process by which plants convert light energy into chemical energy.", difficulty: 3, chapter: 2 } }),
    prisma.concept.create({ data: { subjectId: biology.id, name: "DNA Replication", definition: "The biological process of producing two identical replicas of DNA.", difficulty: 4, chapter: 3 } }),
    prisma.concept.create({ data: { subjectId: biology.id, name: "Evolution by Natural Selection", definition: "The process where organisms better adapted to their environment tend to survive and produce more offspring.", difficulty: 3, chapter: 4 } }),
    prisma.concept.create({ data: { subjectId: biology.id, name: "Cellular Respiration", definition: "The process by which cells break down glucose to produce ATP energy.", difficulty: 3, chapter: 2 } }),
    prisma.concept.create({ data: { subjectId: history.id, name: "Ancient Egypt", definition: "One of the world's oldest civilizations, known for pyramids, pharaohs, and the Nile River.", difficulty: 2, chapter: 1 } }),
    prisma.concept.create({ data: { subjectId: history.id, name: "The Renaissance", definition: "A period of cultural, artistic, and intellectual rebirth in Europe from the 14th to 17th centuries.", difficulty: 3, chapter: 3 } }),
    prisma.concept.create({ data: { subjectId: history.id, name: "World War II", definition: "A global war from 1939-1945 involving most of the world's nations, resulting in significant geopolitical change.", difficulty: 3, chapter: 5 } }),
    prisma.concept.create({ data: { subjectId: history.id, name: "The Industrial Revolution", definition: "The transition to new manufacturing processes in Europe and the US during the 18th-19th centuries.", difficulty: 3, chapter: 4 } }),
    prisma.concept.create({ data: { subjectId: calculus.id, name: "Limits", definition: "The value that a function approaches as the input approaches some value.", difficulty: 2, chapter: 1 } }),
    prisma.concept.create({ data: { subjectId: calculus.id, name: "Derivatives", definition: "The rate at which a function changes at a given point; the slope of the tangent line.", difficulty: 3, chapter: 2 } }),
    prisma.concept.create({ data: { subjectId: calculus.id, name: "Integrals", definition: "The area under a curve; the reverse operation of differentiation.", difficulty: 4, chapter: 3 } }),
    prisma.concept.create({ data: { subjectId: calculus.id, name: "The Chain Rule", definition: "A formula for computing the derivative of a composite function.", difficulty: 4, chapter: 2 } }),
    prisma.concept.create({ data: { subjectId: physics.id, name: "Newton's Laws of Motion", definition: "Three fundamental laws describing the relationship between a body and the forces acting upon it.", difficulty: 2, chapter: 1 } }),
    prisma.concept.create({ data: { subjectId: physics.id, name: "Thermodynamics", definition: "The study of heat, work, temperature, and their relation to energy and entropy.", difficulty: 4, chapter: 3 } }),
    prisma.concept.create({ data: { subjectId: physics.id, name: "Quantum Mechanics", definition: "The branch of physics dealing with phenomena on a very small scale, such as atoms and subatomic particles.", difficulty: 5, chapter: 5 } }),
  ]);
  console.log(`  ✓ Concepts: ${concepts.length} created`);

  // ── Concept Mastery ──
  await Promise.all(concepts.slice(0, 8).map((c, i) =>
    prisma.conceptMastery.create({
      data: {
        userId: user.id,
        conceptId: c.id,
        level: Math.min(3, Math.floor(i / 2) + 1),
        confidence: [0.85, 0.7, 0.6, 0.9, 0.75, 0.8, 0.5, 0.65][i] ?? 0.5,
        reviewCount: Math.floor(Math.random() * 10) + 3,
        correctCount: Math.floor(Math.random() * 8) + 2,
        incorrectCount: Math.floor(Math.random() * 3),
        streakCount: Math.floor(Math.random() * 5),
        lastReviewed: new Date(Date.now() - Math.random() * 86400000 * 2),
        nextReview: new Date(Date.now() + Math.random() * 86400000 * 3),
      },
    })
  ));
  console.log(`  ✓ Concept Mastery: recorded for ${concepts.slice(0, 8).length} concepts`);

  // ── Zones ──
  const biologyZones = await Promise.all([
    prisma.zone.create({ data: { subjectId: biology.id, name: "Cell Sanctuary", description: "Master the building blocks of life", order: 1, status: "completed", requiredMastery: 0.4, xpReward: 150 } }),
    prisma.zone.create({ data: { subjectId: biology.id, name: "Energy Garden", description: "Harness the power of photosynthesis", order: 2, status: "unlocked", requiredMastery: 0.5, xpReward: 200 } }),
    prisma.zone.create({ data: { subjectId: biology.id, name: "Genetics Laboratory", description: "Unlock the secrets of DNA", order: 3, status: "locked", requiredMastery: 0.7, xpReward: 350 } }),
  ]);

  const historyZones = await Promise.all([
    prisma.zone.create({ data: { subjectId: history.id, name: "Ancient Ruins", description: "Explore the cradle of civilization", order: 1, status: "unlocked", requiredMastery: 0.3, xpReward: 150 } }),
    prisma.zone.create({ data: { subjectId: history.id, name: "Renaissance City", description: "Witness the rebirth of knowledge", order: 2, status: "locked", requiredMastery: 0.5, xpReward: 250 } }),
  ]);
  console.log(`  ✓ Zones: ${biologyZones.length + historyZones.length} created`);

  // ── Quests ──
  const quests = await Promise.all([
    prisma.quest.create({
      data: {
        userId: user.id,
        subjectId: biology.id,
        zoneId: biologyZones[0].id,
        title: "The Cell Explorer",
        description: "Journey into the microscopic world of cells. Identify organelles and understand their functions.",
        type: "exploration",
        status: "completed",
        difficulty: 2,
        xpReward: 200,
        goldReward: 50,
        orderIndex: 1,
        createdAt: new Date(Date.now() - 86400000 * 5),
        completedAt: new Date(Date.now() - 86400000 * 3),
      },
    }),
    prisma.quest.create({
      data: {
        userId: user.id,
        subjectId: biology.id,
        zoneId: biologyZones[0].id,
        title: "Photosynthesis Puzzle",
        description: "Piece together the light-dependent and light-independent reactions of photosynthesis.",
        type: "challenge",
        status: "active",
        difficulty: 3,
        xpReward: 300,
        goldReward: 80,
        orderIndex: 2,
        createdAt: new Date(Date.now() - 86400000 * 2),
      },
    }),
    prisma.quest.create({
      data: {
        userId: user.id,
        subjectId: history.id,
        zoneId: historyZones[0].id,
        title: "Timeline of Empires",
        description: "Travel through time and place the great empires in their correct chronological order.",
        type: "challenge",
        status: "active",
        difficulty: 2,
        xpReward: 150,
        goldReward: 40,
        orderIndex: 1,
        createdAt: new Date(Date.now() - 86400000),
      },
    }),
    prisma.quest.create({
      data: {
        userId: user.id,
        subjectId: calculus.id,
        title: "Limitless Possibilities",
        description: "Conquer the concept of limits and prepare for the world of calculus.",
        type: "boss_preparation",
        status: "available",
        difficulty: 2,
        xpReward: 180,
        goldReward: 60,
        orderIndex: 1,
        createdAt: new Date(),
      },
    }),
  ]);
  console.log(`  ✓ Quests: ${quests.length} created`);

  // ── Quest Objectives ──
  for (const quest of quests) {
    await prisma.questObjective.create({
      data: {
        questId: quest.id,
        type: "answer_questions",
        description: quest.status === "completed" ? "Answer questions about cell biology" : "Complete quest challenges",
        target: 5,
        current: quest.status === "completed" ? 5 : quest.status === "active" ? 2 : 0,
      },
    });
  }
  console.log(`  ✓ Quest Objectives: created for ${quests.length} quests`);

  // ── Boss Fights ──
  const bosses = await Promise.all([
    prisma.bossFight.create({
      data: {
        userId: user.id,
        subjectId: biology.id,
        zoneId: biologyZones[0].id,
        name: "Mitochondria Overlord",
        title: "The Energy Tyrant",
        description: "The mighty Mitochondria Overlord drains the energy of all who enter the Cell Sanctuary.",
        lore: "Long ago, a rogue mitochondria discovered it could hoard all ATP for itself. Now it rules the cellular realm with an iron membrane, demanding tribute from every passing organelle.",
        difficulty: 3,
        bossHp: 100,
        maxBossHp: 100,
        playerHp: 80,
        maxPlayerHp: 80,
        currentPhase: 1,
        maxPhases: 3,
        status: "defeated",
        xpReward: 400,
        goldReward: 150,
        completedAt: new Date(Date.now() - 86400000),
      },
    }),
    prisma.bossFight.create({
      data: {
        userId: user.id,
        subjectId: history.id,
        zoneId: historyZones[0].id,
        name: "Chronos the Time Weaver",
        title: "The Timeline Guardian",
        description: "Chronos guards the threads of history, challenging those who would alter the past.",
        lore: "Born from the first tick of time itself, Chronos has witnessed every era. He tests adventurers by throwing them into pivotal moments, demanding they prove their understanding of history's tapestry.",
        difficulty: 2,
        bossHp: 60,
        maxBossHp: 60,
        playerHp: 100,
        maxPlayerHp: 100,
        currentPhase: 1,
        maxPhases: 2,
        status: "active",
        xpReward: 300,
        goldReward: 100,
        startedAt: new Date(Date.now() - 3600000),
      },
    }),
  ]);
  console.log(`  ✓ Boss Fights: ${bosses.length} created`);

  // ── Game Items ──
  const items = await Promise.all([
    prisma.gameItem.create({ data: { id: "sword-knowledge", name: "Sword of Knowledge", description: "A blade forged from pure understanding. Deals +5 damage to ignorance.", type: "weapon", rarity: "uncommon", icon: "sword", stats: JSON.stringify({ damage: 5, critChance: 0.1 }), stackable: false, buyPrice: 200, sellPrice: 50 } }),
    prisma.gameItem.create({ data: { id: "shield-wisdom", name: "Shield of Wisdom", description: "Ancient wisdom made manifest. Blocks 3 damage from wrong answers.", type: "armor", rarity: "uncommon", icon: "shield", stats: JSON.stringify({ defense: 3, blockChance: 0.15 }), stackable: false, buyPrice: 180, sellPrice: 45 } }),
    prisma.gameItem.create({ data: { id: "ring-focus", name: "Ring of Focus", description: "Enhances concentration. +10% XP from quests.", type: "accessory", rarity: "rare", icon: "ring", stats: JSON.stringify({ xpMultiplier: 1.1 }), stackable: false, buyPrice: 500, sellPrice: 125 } }),
    prisma.gameItem.create({ data: { id: "potion-energy", name: "Energy Potion", description: "Restores 25 HP during a boss fight.", type: "consumable", rarity: "common", icon: "flask", stats: JSON.stringify({ healAmount: 25 }), stackable: true, maxStack: 10, buyPrice: 30, sellPrice: 8 } }),
    prisma.gameItem.create({ data: { id: "scroll-memory", name: "Scroll of Perfect Recall", description: "Guarantees correct answer on the next question in a boss fight.", type: "consumable", rarity: "rare", icon: "scroll", stats: JSON.stringify({ autoCorrect: true }), stackable: true, maxStack: 3, buyPrice: 150, sellPrice: 38 } }),
    prisma.gameItem.create({ data: { id: "gem-intellect", name: "Gem of Intellect", description: "A crystalline shard of pure intelligence. +2 to all stats.", type: "relic", rarity: "epic", icon: "gem", stats: JSON.stringify({ damage: 2, defense: 2, xpMultiplier: 1.05 }), stackable: false, buyPrice: 1000, sellPrice: 250 } }),
    prisma.gameItem.create({ data: { id: "tome-biology", name: "Tome of Cellular Secrets", description: "Contains the accumulated knowledge of a thousand biologists. Provides context for biology questions.", type: "key_item", rarity: "rare", icon: "book", stats: JSON.stringify({ subjectBonus: "biology", bonusValue: 0.15 }), stackable: false, buyPrice: 0, sellPrice: 0 } }),
  ]);
  console.log(`  ✓ Items: ${items.length} created`);

  // ── Inventory ──
  await Promise.all([
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "sword-knowledge", quantity: 1, equipped: true, slot: "weapon" } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "shield-wisdom", quantity: 1, equipped: true, slot: "armor" } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "ring-focus", quantity: 1, equipped: false } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "potion-energy", quantity: 5, equipped: false } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "scroll-memory", quantity: 1, equipped: false } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "tome-biology", quantity: 1, equipped: false } }),
  ]);
  console.log(`  ✓ Inventory: 6 items added`);

  // ── Achievements ──
  const achievements = await Promise.all([
    prisma.achievement.create({ data: { id: "first-quest", name: "First Steps", description: "Complete your first quest", category: "quest", tier: "bronze", icon: "target", xpReward: 50, requirements: JSON.stringify({ questsCompleted: 1 }) } }),
    prisma.achievement.create({ data: { id: "quest-master", name: "Quest Master", description: "Complete 10 quests", category: "quest", tier: "gold", icon: "star", xpReward: 500, requirements: JSON.stringify({ questsCompleted: 10 }) } }),
    prisma.achievement.create({ data: { id: "boss-slayer", name: "Boss Slayer", description: "Defeat your first boss", category: "combat", tier: "silver", icon: "sword", xpReward: 150, requirements: JSON.stringify({ bossesDefeated: 1 }) } }),
    prisma.achievement.create({ data: { id: "streak-7", name: "Weekly Warrior", description: "Maintain a 7-day study streak", category: "streak", tier: "silver", icon: "flame", xpReward: 200, requirements: JSON.stringify({ streakDays: 7 }) } }),
    prisma.achievement.create({ data: { id: "streak-30", name: "Monthly Champion", description: "Maintain a 30-day study streak", category: "streak", tier: "gold", icon: "flame", xpReward: 1000, requirements: JSON.stringify({ streakDays: 30 }) } }),
    prisma.achievement.create({ data: { id: "level-5", name: "Rising Star", description: "Reach level 5", category: "milestone", tier: "bronze", icon: "zap", xpReward: 100, requirements: JSON.stringify({ level: 5 }) } }),
    prisma.achievement.create({ data: { id: "level-10", name: "Seasoned Adventurer", description: "Reach level 10", category: "milestone", tier: "silver", icon: "zap", xpReward: 300, requirements: JSON.stringify({ level: 10 }) } }),
    prisma.achievement.create({ data: { id: "scholar", name: "Scholar", description: "Complete 50 study sessions", category: "learning", tier: "gold", icon: "book", xpReward: 750, requirements: JSON.stringify({ reviewSessions: 50 }) } }),
    prisma.achievement.create({ data: { id: "collector", name: "Collector", description: "Collect 10 unique items", category: "exploration", tier: "silver", icon: "gem", xpReward: 250, requirements: JSON.stringify({ uniqueItems: 10 }) } }),
    prisma.achievement.create({ data: { id: "first-upload", name: "Knowledge Seeker", description: "Upload your first study document", category: "exploration", tier: "bronze", icon: "upload", xpReward: 50, requirements: JSON.stringify({ documentsUploaded: 1 }) } }),
  ]);

  // ── User Achievements ──
  await Promise.all([
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "first-quest", unlockedAt: new Date(Date.now() - 86400000 * 4) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "boss-slayer", unlockedAt: new Date(Date.now() - 86400000) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "level-5", unlockedAt: new Date(Date.now() - 86400000 * 2) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "streak-7", unlockedAt: new Date(Date.now() - 86400000 * 3) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "first-upload", unlockedAt: new Date(Date.now() - 86400000 * 5) } }),
  ]);
  console.log(`  ✓ Achievements: ${achievements.length} defined, 5 unlocked`);

  // ── Skill Definitions ──
  await Promise.all([
    // Mage skills
    prisma.skillDefinition.create({ data: { name: "Arcane Intellect", description: "Increases XP gained from quests by 10% per level", class: "mage", tier: 1, maxLevel: 5, icon: "brain", position: JSON.stringify({ x: 0, y: 0 }), prerequisites: JSON.stringify([]), cost: 1, effects: JSON.stringify([{ type: "xp_multiplier", value: 0.1, target: "quest" }]) }),
    prisma.skillDefinition.create({ data: { name: "Mana Surge", description: "Restores HP when answering correctly", class: "mage", tier: 1, maxLevel: 3, icon: "zap", position: JSON.stringify({ x: 1, y: 0 }), prerequisites: JSON.stringify([]), cost: 1, effects: JSON.stringify([{ type: "heal_on_correct", value: 5, target: "self" }]) }),
    prisma.skillDefinition.create({ data: { name: "Spellweaver", description: "Chain correct answers for bonus XP", class: "mage", tier: 2, maxLevel: 3, icon: "sparkles", position: JSON.stringify({ x: 0.5, y: 1 }), prerequisites: JSON.stringify(["Arcane Intellect"]), cost: 2, effects: JSON.stringify([{ type: "streak_bonus", value: 0.15, target: "xp" }]) }),
    prisma.skillDefinition.create({ data: { name: "Ancient Knowledge", description: "Gain bonus XP from boss fights", class: "mage", tier: 2, maxLevel: 3, icon: "book", position: JSON.stringify({ x: 1.5, y: 1 }), prerequisites: JSON.stringify(["Mana Surge"]), cost: 2, effects: JSON.stringify([{ type: "xp_multiplier", value: 0.15, target: "boss" }]) }),
    prisma.skillDefinition.create({ data: { name: "Archmage", description: "All abilities enhanced by 50%", class: "mage", tier: 3, maxLevel: 1, icon: "crown", position: JSON.stringify({ x: 1, y: 2 }), prerequisites: JSON.stringify(["Spellweaver", "Ancient Knowledge"]), cost: 3, effects: JSON.stringify([{ type: "all_effects_multiplier", value: 0.5, target: "self" }]) }),
    // Warrior skills
    prisma.skillDefinition.create({ data: { name: "Iron Will", description: "Reduces damage from wrong answers", class: "warrior", tier: 1, maxLevel: 5, icon: "shield", position: JSON.stringify({ x: 0, y: 0 }), prerequisites: JSON.stringify([]), cost: 1, effects: JSON.stringify([{ type: "damage_reduction", value: 0.1, target: "self" }]) }),
    prisma.skillDefinition.create({ data: { name: "Berserker Rage", description: "Deal bonus damage on correct answers", class: "warrior", tier: 1, maxLevel: 3, icon: "sword", position: JSON.stringify({ x: 1, y: 0 }), prerequisites: JSON.stringify([]), cost: 1, effects: JSON.stringify([{ type: "bonus_damage", value: 5, target: "boss" }]) }),
    prisma.skillDefinition.create({ data: { name: "Battle Cry", description: "Start boss fights with bonus HP", class: "warrior", tier: 2, maxLevel: 3, icon: "zap", position: JSON.stringify({ x: 0.5, y: 1 }), prerequisites: JSON.stringify(["Iron Will"]), cost: 2, effects: JSON.stringify([{ type: "bonus_hp", value: 20, target: "self" }]) }),
    prisma.skillDefinition.create({ data: { name: "Tactician", description: "See answer hints for difficult questions", class: "warrior", tier: 2, maxLevel: 3, icon: "target", position: JSON.stringify({ x: 1.5, y: 1 }), prerequisites: JSON.stringify(["Berserker Rage"]), cost: 2, effects: JSON.stringify([{ type: "hint_chance", value: 0.3, target: "self" }]) }),
    prisma.skillDefinition.create({ data: { name: "Warlord", description: "All abilities enhanced by 50%", class: "warrior", tier: 3, maxLevel: 1, icon: "crown", position: JSON.stringify({ x: 1, y: 2 }), prerequisites: JSON.stringify(["Battle Cry", "Tactician"]), cost: 3, effects: JSON.stringify([{ type: "all_effects_multiplier", value: 0.5, target: "self" }]) }),
  ]);
  console.log(`  ✓ Skill Definitions: 10 created`);

  // ── Skill Allocations ──
  await Promise.all([
    prisma.skillAllocation.create({ data: { userId: user.id, skillName: "Arcane Intellect", level: 2 } }),
    prisma.skillAllocation.create({ data: { userId: user.id, skillName: "Mana Surge", level: 1 } }),
  ]);
  console.log(`  ✓ Skill Allocations: 2 assigned`);

  // ── Game Events ──
  await Promise.all([
    prisma.gameEvent.create({ data: { userId: user.id, type: "level_up", title: "Level 5 Reached!", description: "You've reached level 5! New abilities and challenges await.", metadata: JSON.stringify({ level: 5 }), read: true } }),
    prisma.gameEvent.create({ data: { userId: user.id, type: "achievement", title: "First Steps Unlocked", description: "You completed your first quest! The journey has begun.", metadata: JSON.stringify({ achievement: "first-quest" }), read: true } }),
    prisma.gameEvent.create({ data: { userId: user.id, type: "boss_defeated", title: "Mitochondria Overlord Defeated!", description: "You've conquered the Energy Tyrant! The Cell Sanctuary is free.", metadata: JSON.stringify({ boss: "Mitochondria Overlord", xpReward: 400 }), read: false } }),
  ]);
  console.log(`  ✓ Game Events: 3 created`);

  console.log("\n✅ Seed complete! Login with: hero@studyquests.com / quest123");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
