"use client";

import { useCallback, useEffect } from "react";
import { useGameStore } from "@/store/game-store";
import type { GameClass } from "@/types";

export function useGameState() {
  const store = useGameStore();

  const answerQuestion = useCallback(
    async (questId: string, answer: string) => {
      store.setIsProcessing(true);
      try {
        const response = await fetch(`/api/quests/${questId}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answer }),
        });
        const result = await response.json();

        if (result.success) {
          store.setSessionQuestionsAnswered(store.sessionQuestionsAnswered + 1);
          if (result.data.correct) {
            store.setSessionCorrectAnswers(store.sessionCorrectAnswers + 1);
            store.setSessionStreak(store.sessionStreak + 1);
          } else {
            store.setSessionStreak(0);
          }
        }

        return result;
      } finally {
        store.setIsProcessing(false);
      }
    },
    [store]
  );

  const startQuest = useCallback(
    async (subjectId: string) => {
      store.setIsProcessing(true);
      try {
        const response = await fetch("/api/quests/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subjectId }),
        });
        const result = await response.json();
        if (result.success && result.data) {
          store.setActiveQuest(result.data.quest);
        }
        return result;
      } finally {
        store.setIsProcessing(false);
      }
    },
    [store]
  );

  const startBoss = useCallback(
    async (subjectId: string) => {
      store.setIsProcessing(true);
      try {
        const response = await fetch(`/api/bosses/${subjectId}/start`, {
          method: "POST",
        });
        const result = await response.json();
        if (result.success && result.data) {
          store.setActiveBoss(result.data.boss);
        }
        return result;
      } finally {
        store.setIsProcessing(false);
      }
    },
    [store]
  );

  const uploadDocument = useCallback(
    async (file: File) => {
      store.setIsProcessing(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch("/api/documents/upload", {
          method: "POST",
          body: formData,
        });
        return await response.json();
      } finally {
        store.setIsProcessing(false);
      }
    },
    [store]
  );

  const claimDailyReward = useCallback(async () => {
    const response = await fetch("/api/rewards/daily", { method: "POST" });
    return response.json();
  }, []);

  const equipItem = useCallback(
    async (itemId: string, slot: string) => {
      const response = await fetch("/api/users/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, slot, action: "equip" }),
      });
      return response.json();
    },
    []
  );

  return {
    ...store,
    answerQuestion,
    startQuest,
    startBoss,
    uploadDocument,
    claimDailyReward,
    equipItem,
  };
}

export function useClassName() {
  // Generate a thematic class name and description
  const classInfo: Record<GameClass, { title: string; description: string }> = {
    warrior: { title: "Warrior", description: "Brute force learner. High repetition, high retention." },
    mage: { title: "Mage", description: "Conceptual learner. Sees the big picture and connections." },
    rogue: { title: "Rogue", description: "Efficient learner. Speed and precision." },
    paladin: { title: "Paladin", description: "Disciplined learner. Steady and consistent." },
    scholar: { title: "Scholar", description: "Deep learner. Perfect understanding or nothing." },
  };

  return classInfo;
}
