const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.gameEvent.deleteMany();
  await prisma.skillAllocation.deleteMany();
  await prisma.skillDefinition.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.gameItem.deleteMany();
  await prisma.questObjective.deleteMany();
  await prisma.quest.deleteMany();
  await prisma.bossFight.deleteMany();
  await prisma.conceptMastery.deleteMany();
  await prisma.discovery.deleteMany();
  await prisma.zone.deleteMany();
  await prisma.concept.deleteMany();
  await prisma.document.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.reviewSession.deleteMany();
  await prisma.dailyLog.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  console.log("  Clean slate");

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
  console.log("  User:", user.name, "(level", user.level + ")");

  const subjects = await Promise.all([
    prisma.subject.create({ data: { userId: user.id, name: "Biology 101", description: "The study of living organisms, from cells to ecosystems.", theme: "forest", status: "ready", sourceType: "pdf" } }),
    prisma.subject.create({ data: { userId: user.id, name: "World History", description: "Journey through human civilization from ancient times to the modern era.", theme: "ancient", status: "ready", sourceType: "manual" } }),
    prisma.subject.create({ data: { userId: user.id, name: "Calculus", description: "Master the mathematics of change.", theme: "celestial", status: "ready", sourceType: "manual" } }),
    prisma.subject.create({ data: { userId: user.id, name: "Physics", description: "Understand the laws that govern the universe.", theme: "elemental", status: "ready", sourceType: "pdf" } }),
  ]);
  const [biology, history, calculus, physics] = subjects;
  console.log("  Subjects:", subjects.map(s => s.name).join(", "));

  const bioConcepts = [
    { name: "Cell Structure", definition: "The basic structural and functional unit of all living organisms.", diff: 2, ch: 1 },
    { name: "Photosynthesis", definition: "The process by which plants convert light energy into chemical energy.", diff: 3, ch: 2 },
    { name: "DNA Replication", definition: "The biological process of producing two identical replicas of DNA.", diff: 4, ch: 3 },
    { name: "Evolution by Natural Selection", definition: "The process where organisms better adapted to their environment tend to survive.", diff: 3, ch: 4 },
    { name: "Cellular Respiration", definition: "The process by which cells break down glucose to produce ATP energy.", diff: 3, ch: 2 },
  ];
  const histConcepts = [
    { name: "Ancient Egypt", definition: "One of the world's oldest civilizations.", diff: 2, ch: 1 },
    { name: "The Renaissance", definition: "A period of cultural and intellectual rebirth in Europe.", diff: 3, ch: 3 },
    { name: "World War II", definition: "A global war from 1939-1945.", diff: 3, ch: 5 },
    { name: "The Industrial Revolution", definition: "The transition to new manufacturing processes.", diff: 3, ch: 4 },
  ];
  const calcConcepts = [
    { name: "Limits", definition: "The value that a function approaches as the input approaches some value.", diff: 2, ch: 1 },
    { name: "Derivatives", definition: "The rate at which a function changes at a given point.", diff: 3, ch: 2 },
    { name: "Integrals", definition: "The area under a curve.", diff: 4, ch: 3 },
    { name: "The Chain Rule", definition: "A formula for computing the derivative of a composite function.", diff: 4, ch: 2 },
  ];
  const physConcepts = [
    { name: "Newton's Laws of Motion", definition: "Three fundamental laws describing the relationship between a body and the forces acting upon it.", diff: 2, ch: 1 },
    { name: "Thermodynamics", definition: "The study of heat, work, temperature, and their relation to energy.", diff: 4, ch: 3 },
    { name: "Quantum Mechanics", definition: "The branch of physics dealing with phenomena on a very small scale.", diff: 5, ch: 5 },
  ];

  const allConceptData = [
    ...bioConcepts.map(c => ({ ...c, subjectId: biology.id })),
    ...histConcepts.map(c => ({ ...c, subjectId: history.id })),
    ...calcConcepts.map(c => ({ ...c, subjectId: calculus.id })),
    ...physConcepts.map(c => ({ ...c, subjectId: physics.id })),
  ];
  const concepts = [];
  for (const c of allConceptData) {
    concepts.push(await prisma.concept.create({
      data: { subjectId: c.subjectId, name: c.name, definition: c.definition, difficulty: c.diff, chapter: c.ch },
    }));
  }
  console.log("  Concepts:", concepts.length, "created");

  for (let i = 0; i < Math.min(concepts.length, 8); i++) {
    const c = concepts[i];
    const confidences = [0.85, 0.7, 0.6, 0.9, 0.75, 0.8, 0.5, 0.65];
    await prisma.conceptMastery.create({
      data: {
        userId: user.id, conceptId: c.id,
        level: Math.min(3, Math.floor(i / 2) + 1),
        confidence: confidences[i] || 0.5,
        reviewCount: Math.floor(Math.random() * 10) + 3,
        correctCount: Math.floor(Math.random() * 8) + 2,
        incorrectCount: Math.floor(Math.random() * 3),
        streakCount: Math.floor(Math.random() * 5),
        lastReviewed: new Date(Date.now() - Math.random() * 86400000 * 2),
        nextReview: new Date(Date.now() + Math.random() * 86400000 * 3),
      },
    });
  }
  console.log("  Concept Mastery: recorded for 8 concepts");

  const bioZones = await Promise.all([
    prisma.zone.create({ data: { subjectId: biology.id, name: "Cell Sanctuary", description: "Master the building blocks of life", orderIndex: 1, status: "completed" } }),
    prisma.zone.create({ data: { subjectId: biology.id, name: "Energy Garden", description: "Harness the power of photosynthesis", orderIndex: 2, status: "unlocked" } }),
    prisma.zone.create({ data: { subjectId: biology.id, name: "Genetics Laboratory", description: "Unlock the secrets of DNA", orderIndex: 3, status: "locked" } }),
  ]);
  const histZones = await Promise.all([
    prisma.zone.create({ data: { subjectId: history.id, name: "Ancient Ruins", description: "Explore the cradle of civilization", orderIndex: 1, status: "unlocked" } }),
    prisma.zone.create({ data: { subjectId: history.id, name: "Renaissance City", description: "Witness the rebirth of knowledge", orderIndex: 2, status: "locked" } }),
  ]);
  console.log("  Zones:", bioZones.length + histZones.length, "created");

  const quests = await Promise.all([
    prisma.quest.create({ data: { userId: user.id, subjectId: biology.id, zoneId: bioZones[0].id, title: "The Cell Explorer", description: "Journey into the microscopic world of cells.", type: "exploration", status: "completed", difficulty: 2, xpReward: 200, goldReward: 50, orderIndex: 1, createdAt: new Date(Date.now() - 86400000 * 5), completedAt: new Date(Date.now() - 86400000 * 3) } }),
    prisma.quest.create({ data: { userId: user.id, subjectId: biology.id, zoneId: bioZones[0].id, title: "Photosynthesis Puzzle", description: "Piece together the reactions of photosynthesis.", type: "challenge", status: "active", difficulty: 3, xpReward: 300, goldReward: 80, orderIndex: 2, createdAt: new Date(Date.now() - 86400000 * 2) } }),
    prisma.quest.create({ data: { userId: user.id, subjectId: history.id, zoneId: histZones[0].id, title: "Timeline of Empires", description: "Place the great empires in correct chronological order.", type: "challenge", status: "active", difficulty: 2, xpReward: 150, goldReward: 40, orderIndex: 1, createdAt: new Date(Date.now() - 86400000) } }),
    prisma.quest.create({ data: { userId: user.id, subjectId: calculus.id, title: "Limitless Possibilities", description: "Conquer the concept of limits.", type: "boss_preparation", status: "available", difficulty: 2, xpReward: 180, goldReward: 60, orderIndex: 1, createdAt: new Date() } }),
  ]);
  console.log("  Quests:", quests.length, "created");

  for (const quest of quests) {
    await prisma.questObjective.create({
      data: {
        questId: quest.id, type: "answer_questions",
        description: quest.status === "completed" ? "Answer questions about cell biology" : "Complete quest challenges",
        target: 5, current: quest.status === "completed" ? 5 : quest.status === "active" ? 2 : 0,
      },
    });
  }
  console.log("  Quest Objectives:", quests.length, "created");

  const bosses = await Promise.all([
    prisma.bossFight.create({ data: { userId: user.id, subjectId: biology.id, zoneId: bioZones[0].id, name: "Mitochondria Overlord", title: "The Energy Tyrant", description: "The mighty Mitochondria Overlord drains the energy of all who enter.", lore: "A rogue mitochondria discovered it could hoard all ATP for itself.", difficulty: 3, bossHp: 100, maxBossHp: 100, playerHp: 80, maxPlayerHp: 80, currentPhase: 1, maxPhases: 3, status: "defeated", xpReward: 400, goldReward: 150, completedAt: new Date(Date.now() - 86400000) } }),
    prisma.bossFight.create({ data: { userId: user.id, subjectId: history.id, zoneId: histZones[0].id, name: "Chronos the Time Weaver", title: "The Timeline Guardian", description: "Chronos guards the threads of history.", lore: "Born from the first tick of time itself.", difficulty: 2, bossHp: 60, maxBossHp: 60, playerHp: 100, maxPlayerHp: 100, currentPhase: 1, maxPhases: 2, status: "active", xpReward: 300, goldReward: 100, startedAt: new Date(Date.now() - 3600000) } }),
  ]);
  console.log("  Boss Fights:", bosses.length, "created");

  const items = await Promise.all([
    prisma.gameItem.create({ data: { id: "sword-knowledge", name: "Sword of Knowledge", description: "A blade forged from pure understanding. Deals +5 damage.", type: "weapon", rarity: "uncommon", icon: "sword", stats: JSON.stringify({ damage: 5, critChance: 0.1 }), stackable: false, buyPrice: 200, sellPrice: 50 } }),
    prisma.gameItem.create({ data: { id: "shield-wisdom", name: "Shield of Wisdom", description: "Ancient wisdom made manifest. Blocks 3 damage.", type: "armor", rarity: "uncommon", icon: "shield", stats: JSON.stringify({ defense: 3, blockChance: 0.15 }), stackable: false, buyPrice: 180, sellPrice: 45 } }),
    prisma.gameItem.create({ data: { id: "ring-focus", name: "Ring of Focus", description: "Enhances concentration. +10% XP from quests.", type: "accessory", rarity: "rare", icon: "ring", stats: JSON.stringify({ xpMultiplier: 1.1 }), stackable: false, buyPrice: 500, sellPrice: 125 } }),
    prisma.gameItem.create({ data: { id: "potion-energy", name: "Energy Potion", description: "Restores 25 HP during a boss fight.", type: "consumable", rarity: "common", icon: "flask", stats: JSON.stringify({ healAmount: 25 }), stackable: true, maxStack: 10, buyPrice: 30, sellPrice: 8 } }),
    prisma.gameItem.create({ data: { id: "scroll-memory", name: "Scroll of Perfect Recall", description: "Guarantees correct answer on the next question.", type: "consumable", rarity: "rare", icon: "scroll", stats: JSON.stringify({ autoCorrect: true }), stackable: true, maxStack: 3, buyPrice: 150, sellPrice: 38 } }),
    prisma.gameItem.create({ data: { id: "gem-intellect", name: "Gem of Intellect", description: "A crystalline shard of pure intelligence.", type: "relic", rarity: "epic", icon: "gem", stats: JSON.stringify({ damage: 2, defense: 2, xpMultiplier: 1.05 }), stackable: false, buyPrice: 1000, sellPrice: 250 } }),
    prisma.gameItem.create({ data: { id: "tome-biology", name: "Tome of Cellular Secrets", description: "Contains the accumulated knowledge of a thousand biologists.", type: "key_item", rarity: "rare", icon: "book", stats: JSON.stringify({ subjectBonus: "biology", bonusValue: 0.15 }), stackable: false, buyPrice: 0, sellPrice: 0 } }),
  ]);
  console.log("  Items:", items.length, "created");

  await Promise.all([
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "sword-knowledge", quantity: 1, equipped: true, slot: "weapon" } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "shield-wisdom", quantity: 1, equipped: true, slot: "armor" } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "ring-focus", quantity: 1, equipped: false } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "potion-energy", quantity: 5, equipped: false } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "scroll-memory", quantity: 1, equipped: false } }),
    prisma.inventoryItem.create({ data: { userId: user.id, itemId: "tome-biology", quantity: 1, equipped: false } }),
  ]);
  console.log("  Inventory: 6 items added");

  const achievementDefs = [
    { id: "first-quest", name: "First Steps", desc: "Complete your first quest", cat: "quest", tier: "bronze", icon: "target", xp: 50, reqs: { questsCompleted: 1 } },
    { id: "quest-master", name: "Quest Master", desc: "Complete 10 quests", cat: "quest", tier: "gold", icon: "star", xp: 500, reqs: { questsCompleted: 10 } },
    { id: "boss-slayer", name: "Boss Slayer", desc: "Defeat your first boss", cat: "combat", tier: "silver", icon: "sword", xp: 150, reqs: { bossesDefeated: 1 } },
    { id: "streak-7", name: "Weekly Warrior", desc: "Maintain a 7-day study streak", cat: "streak", tier: "silver", icon: "flame", xp: 200, reqs: { streakDays: 7 } },
    { id: "streak-30", name: "Monthly Champion", desc: "Maintain a 30-day study streak", cat: "streak", tier: "gold", icon: "flame", xp: 1000, reqs: { streakDays: 30 } },
    { id: "level-5", name: "Rising Star", desc: "Reach level 5", cat: "milestone", tier: "bronze", icon: "zap", xp: 100, reqs: { level: 5 } },
    { id: "level-10", name: "Seasoned Adventurer", desc: "Reach level 10", cat: "milestone", tier: "silver", icon: "zap", xp: 300, reqs: { level: 10 } },
    { id: "scholar", name: "Scholar", desc: "Complete 50 study sessions", cat: "learning", tier: "gold", icon: "book", xp: 750, reqs: { reviewSessions: 50 } },
    { id: "collector", name: "Collector", desc: "Collect 10 unique items", cat: "exploration", tier: "silver", icon: "gem", xp: 250, reqs: { uniqueItems: 10 } },
    { id: "first-upload", name: "Knowledge Seeker", desc: "Upload your first study document", cat: "exploration", tier: "bronze", icon: "upload", xp: 50, reqs: { documentsUploaded: 1 } },
  ];
  const achievements = [];
  for (const a of achievementDefs) {
    achievements.push(await prisma.achievement.create({
      data: { id: a.id, name: a.name, description: a.desc, category: a.cat, tier: a.tier, icon: a.icon, xpReward: a.xp, requirements: JSON.stringify(a.reqs) },
    }));
  }
  console.log("  Achievements:", achievements.length, "created");

  await Promise.all([
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "first-quest", completed: true, completedAt: new Date(Date.now() - 86400000 * 4) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "boss-slayer", completed: true, completedAt: new Date(Date.now() - 86400000) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "level-5", completed: true, completedAt: new Date(Date.now() - 86400000 * 2) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "streak-7", completed: true, completedAt: new Date(Date.now() - 86400000 * 3) } }),
    prisma.userAchievement.create({ data: { userId: user.id, achievementId: "first-upload", completed: true, completedAt: new Date(Date.now() - 86400000 * 5) } }),
  ]);
  console.log("  User Achievements: 5 unlocked");

  const skillDefs = [
    { name: "Arcane Intellect", desc: "Increases XP gained from quests by 10% per level", cls: "mage", t: 1, ml: 5, icon: "brain", pos: { x: 0, y: 0 }, pre: [], cost: 1, fx: [{ type: "xp_multiplier", value: 0.1, target: "quest" }] },
    { name: "Mana Surge", desc: "Restores HP when answering correctly", cls: "mage", t: 1, ml: 3, icon: "zap", pos: { x: 1, y: 0 }, pre: [], cost: 1, fx: [{ type: "heal_on_correct", value: 5, target: "self" }] },
    { name: "Spellweaver", desc: "Chain correct answers for bonus XP", cls: "mage", t: 2, ml: 3, icon: "sparkles", pos: { x: 0.5, y: 1 }, pre: ["Arcane Intellect"], cost: 2, fx: [{ type: "streak_bonus", value: 0.15, target: "xp" }] },
    { name: "Ancient Knowledge", desc: "Gain bonus XP from boss fights", cls: "mage", t: 2, ml: 3, icon: "book", pos: { x: 1.5, y: 1 }, pre: ["Mana Surge"], cost: 2, fx: [{ type: "xp_multiplier", value: 0.15, target: "boss" }] },
    { name: "Archmage", desc: "All abilities enhanced by 50%", cls: "mage", t: 3, ml: 1, icon: "crown", pos: { x: 1, y: 2 }, pre: ["Spellweaver", "Ancient Knowledge"], cost: 3, fx: [{ type: "all_effects_multiplier", value: 0.5, target: "self" }] },
    { name: "Iron Will", desc: "Reduces damage from wrong answers", cls: "warrior", t: 1, ml: 5, icon: "shield", pos: { x: 0, y: 0 }, pre: [], cost: 1, fx: [{ type: "damage_reduction", value: 0.1, target: "self" }] },
    { name: "Berserker Rage", desc: "Deal bonus damage on correct answers", cls: "warrior", t: 1, ml: 3, icon: "sword", pos: { x: 1, y: 0 }, pre: [], cost: 1, fx: [{ type: "bonus_damage", value: 5, target: "boss" }] },
    { name: "Battle Cry", desc: "Start boss fights with bonus HP", cls: "warrior", t: 2, ml: 3, icon: "zap", pos: { x: 0.5, y: 1 }, pre: ["Iron Will"], cost: 2, fx: [{ type: "bonus_hp", value: 20, target: "self" }] },
    { name: "Tactician", desc: "See answer hints for difficult questions", cls: "warrior", t: 2, ml: 3, icon: "target", pos: { x: 1.5, y: 1 }, pre: ["Berserker Rage"], cost: 2, fx: [{ type: "hint_chance", value: 0.3, target: "self" }] },
    { name: "Warlord", desc: "All abilities enhanced by 50%", cls: "warrior", t: 3, ml: 1, icon: "crown", pos: { x: 1, y: 2 }, pre: ["Battle Cry", "Tactician"], cost: 3, fx: [{ type: "all_effects_multiplier", value: 0.5, target: "self" }] },
  ];
  for (const s of skillDefs) {
    const created = await prisma.skillDefinition.create({
      data: {
        name: s.name, description: s.desc, class: s.cls, tier: s.t, maxLevel: s.ml, icon: s.icon,
        position: JSON.stringify(s.pos), prerequisites: JSON.stringify(s.pre),
        costPerLevel: s.cost, cost: s.cost, effects: JSON.stringify(s.fx),
      },
    });
    s._id = created.id;
  }
  console.log("  Skill Definitions:", skillDefs.length, "created");

  await Promise.all([
    prisma.skillAllocation.create({ data: { userId: user.id, skillId: skillDefs.find(s => s.name === "Arcane Intellect")._id, level: 2 } }),
    prisma.skillAllocation.create({ data: { userId: user.id, skillId: skillDefs.find(s => s.name === "Mana Surge")._id, level: 1 } }),
  ]);
  console.log("  Skill Allocations: 2 assigned");

  await Promise.all([
    prisma.gameEvent.create({ data: { userId: user.id, type: "level_up", title: "Level 5 Reached!", description: "You've reached level 5!", rewards: JSON.stringify({ xp: 0 }), read: true } }),
    prisma.gameEvent.create({ data: { userId: user.id, type: "achievement", title: "First Steps Unlocked", description: "You completed your first quest!", rewards: JSON.stringify({ xp: 50 }), read: true } }),
    prisma.gameEvent.create({ data: { userId: user.id, type: "boss_defeated", title: "Mitochondria Overlord Defeated!", description: "The Cell Sanctuary is free!", rewards: JSON.stringify({ xp: 400, gold: 150 }), read: false } }),
  ]);
  console.log("  Game Events: 3 created");

  console.log("\n Seed complete! Login with: hero@studyquests.com / quest123");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
