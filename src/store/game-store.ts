"use client";

import { create } from "zustand";
import type {
  UserProfile,
  Quest,
  BossFight,
  GameItem,
  GameEvent,
  ConceptMastery,
} from "@/types";

interface GameState {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;

  activeQuest: Quest | null;
  setActiveQuest: (quest: Quest | null) => void;
  quests: Quest[];
  setQuests: (quests: Quest[]) => void;

  activeBoss: BossFight | null;
  setActiveBoss: (boss: BossFight | null) => void;

  inventory: GameItem[];
  setInventory: (items: GameItem[]) => void;

  conceptMastery: ConceptMastery[];
  setConceptMastery: (mastery: ConceptMastery[]) => void;

  events: GameEvent[];
  addEvent: (event: GameEvent) => void;
  markEventRead: (eventId: string) => void;

  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
  showLevelUp: boolean;
  setShowLevelUp: (show: boolean) => void;
  showReward: boolean;
  setShowReward: (show: boolean) => void;
  currentReward: { xp: number; gold: number; items: string[]; title?: string } | null;
  setCurrentReward: (reward: { xp: number; gold: number; items: string[]; title?: string } | null) => void;

  sessionAccuracy: number;
  setSessionAccuracy: (accuracy: number) => void;
  sessionStreak: number;
  setSessionStreak: (streak: number) => void;
  sessionQuestionsAnswered: number;
  setSessionQuestionsAnswered: (count: number) => void;
  sessionCorrectAnswers: number;
  setSessionCorrectAnswers: (count: number) => void;

  reset: () => void;
}

const initialState = {
  user: null,
  activeQuest: null,
  quests: [],
  activeBoss: null,
  inventory: [],
  conceptMastery: [],
  events: [],
  isProcessing: false,
  showLevelUp: false,
  showReward: false,
  currentReward: null,
  sessionAccuracy: 0,
  sessionStreak: 0,
  sessionQuestionsAnswered: 0,
  sessionCorrectAnswers: 0,
};

export const useGameStore = create<GameState>((set) => ({
  ...initialState,

  setUser: (user) => set({ user }),
  setActiveQuest: (quest) => set({ activeQuest: quest }),
  setQuests: (quests) => set({ quests }),
  setActiveBoss: (boss) => set({ activeBoss: boss }),
  setInventory: (items) => set({ inventory: items }),
  setConceptMastery: (mastery) => set({ conceptMastery: mastery }),

  addEvent: (event) =>
    set((state) => ({ events: [event, ...state.events].slice(0, 50) })),

  markEventRead: (eventId) =>
    set((state) => ({
      events: state.events.map((e) =>
        e.id === eventId ? { ...e, read: true } : e
      ),
    })),

  setIsProcessing: (processing) => set({ isProcessing: processing }),
  setShowLevelUp: (show) => set({ showLevelUp: show }),
  setShowReward: (show) => set({ showReward: show }),
  setCurrentReward: (reward) => set({ currentReward: reward }),

  setSessionAccuracy: (accuracy) => set({ sessionAccuracy: accuracy }),
  setSessionStreak: (streak) => set({ sessionStreak: streak }),
  setSessionQuestionsAnswered: (count) => set({ sessionQuestionsAnswered: count }),
  setSessionCorrectAnswers: (count) =>
    set((state) => {
      const accuracy = state.sessionQuestionsAnswered > 0
        ? count / state.sessionQuestionsAnswered
        : 0;
      return { sessionCorrectAnswers: count, sessionAccuracy: accuracy };
    }),

  reset: () => set(initialState),
}));
