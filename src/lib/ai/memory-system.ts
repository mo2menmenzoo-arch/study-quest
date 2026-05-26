import type { NarrativeContext } from "@/types";

// ─── AI Memory System ─────────────────────────────────────────

export interface AIAgentMemory {
  userId: string;
  sessionHistory: SessionEntry[];
  narrativeMemory: NarrativeMemory;
  emotionalState: EmotionalState;
  interactionSummary: string;
  lastUpdated: Date;
}

interface SessionEntry {
  type: "question" | "answer" | "action" | "event" | "narrative";
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

interface NarrativeMemory {
  currentQuestId?: string;
  completedQuests: string[];
  defeatedBosses: string[];
  lastLocation?: string;
  keyDecisions: string[];
  discoveredLore: string[];
}

interface EmotionalState {
  valence: number;  // -1 (negative) to +1 (positive)
  arousal: number;  // 0 (calm) to 1 (excited)
  dominant: "frustrated" | "engaged" | "bored" | "excited" | "neutral";
}

export class AgentMemorySystem {
  private memories: Map<string, AIAgentMemory> = new Map();

  // ─── Session Tracking ──────────────────────────────────────

  initializeMemory(userId: string): AIAgentMemory {
    const memory: AIAgentMemory = {
      userId,
      sessionHistory: [],
      narrativeMemory: {
        completedQuests: [],
        defeatedBosses: [],
        keyDecisions: [],
        discoveredLore: [],
      },
      emotionalState: {
        valence: 0.5,
        arousal: 0.3,
        dominant: "neutral",
      },
      interactionSummary: "",
      lastUpdated: new Date(),
    };

    this.memories.set(userId, memory);
    return memory;
  }

  getMemory(userId: string): AIAgentMemory {
    return this.memories.get(userId) ?? this.initializeMemory(userId);
  }

  addEntry(
    userId: string,
    type: SessionEntry["type"],
    content: string,
    metadata?: Record<string, unknown>
  ): void {
    const memory = this.getMemory(userId);
    memory.sessionHistory.push({
      type,
      content,
      timestamp: new Date(),
      metadata,
    });

    // Keep last 100 entries
    if (memory.sessionHistory.length > 100) {
      memory.sessionHistory = memory.sessionHistory.slice(-100);
    }

    memory.lastUpdated = new Date();
    this.updateSummary(userId);
  }

  // ─── Narrative Memory ──────────────────────────────────────

  recordQuestCompletion(userId: string, questId: string): void {
    const memory = this.getMemory(userId);
    if (!memory.narrativeMemory.completedQuests.includes(questId)) {
      memory.narrativeMemory.completedQuests.push(questId);
    }
  }

  recordBossDefeat(userId: string, bossId: string): void {
    const memory = this.getMemory(userId);
    if (!memory.narrativeMemory.defeatedBosses.includes(bossId)) {
      memory.narrativeMemory.defeatedBosses.push(bossId);
    }
  }

  recordDecision(userId: string, decision: string): void {
    const memory = this.getMemory(userId);
    memory.narrativeMemory.keyDecisions.push(decision);
    // Keep last 20 decisions
    if (memory.narrativeMemory.keyDecisions.length > 20) {
      memory.narrativeMemory.keyDecisions = memory.narrativeMemory.keyDecisions.slice(-20);
    }
  }

  recordLoreDiscovery(userId: string, loreId: string): void {
    const memory = this.getMemory(userId);
    if (!memory.narrativeMemory.discoveredLore.includes(loreId)) {
      memory.narrativeMemory.discoveredLore.push(loreId);
    }
  }

  // ─── Emotional State ───────────────────────────────────────

  updateEmotion(userId: string, correct: boolean, streak: number): void {
    const memory = this.getMemory(userId);
    const emotion = memory.emotionalState;

    if (correct) {
      emotion.valence = Math.min(1, emotion.valence + 0.1);
      emotion.arousal = Math.min(1, emotion.arousal + 0.05);

      if (streak >= 5) {
        emotion.dominant = "excited";
      } else if (streak >= 3) {
        emotion.dominant = "engaged";
      }
    } else {
      emotion.valence = Math.max(-1, emotion.valence - 0.15);
      emotion.arousal = Math.min(1, emotion.arousal + 0.1);

      if (emotion.valence < -0.3) {
        emotion.dominant = "frustrated";
      }
    }

    // Decay over time
    if (memory.sessionHistory.length === 0) {
      emotion.arousal = Math.max(0, emotion.arousal - 0.1);
    }

    // Boredom detection
    if (emotion.arousal < 0.2 && emotion.valence < 0.3) {
      emotion.dominant = "bored";
    }
  }

  getEmotionalState(userId: string): EmotionalState {
    return this.getMemory(userId).emotionalState;
  }

  // ─── Context Building ──────────────────────────────────────

  buildNarrativeContext(userId: string, subjectId: string): NarrativeContext {
    const memory = this.getMemory(userId);

    return {
      userId,
      subjectId,
      currentQuestId: memory.narrativeMemory.currentQuestId,
      completedQuests: memory.narrativeMemory.completedQuests,
      defeatedBosses: memory.narrativeMemory.defeatedBosses,
      masteryLevels: {},
      playerChoices: memory.narrativeMemory.keyDecisions,
    };
  }

  getRecentInteractions(userId: string, count: number = 5): SessionEntry[] {
    const memory = this.getMemory(userId);
    return memory.sessionHistory.slice(-count);
  }

  // ─── Summary Generation ────────────────────────────────────

  private updateSummary(userId: string): void {
    const memory = this.getMemory(userId);
    const recentEntries = memory.sessionHistory.slice(-20);

    const correctCount = recentEntries.filter(
      (e) => e.type === "answer" && e.metadata?.correct === true
    ).length;
    const totalCount = recentEntries.filter(
      (e) => e.type === "answer"
    ).length;

    memory.interactionSummary = [
      `Recent accuracy: ${totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0}%`,
      `Quests completed: ${memory.narrativeMemory.completedQuests.length}`,
      `Bosses defeated: ${memory.narrativeMemory.defeatedBosses.length}`,
      `Current mood: ${memory.emotionalState.dominant}`,
    ].join(" | ");
  }

  // ─── Cleanup ───────────────────────────────────────────────

  clearUserMemory(userId: string): void {
    this.memories.delete(userId);
  }
}

export const agentMemory = new AgentMemorySystem();
