"use client";

import { cn } from "@/lib/utils/cn";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trophy, Zap, Star, Flame, Sword, Shield, Brain, Book, Crown, Gem, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

// ─── Icon Map ─────────────────────────────────────────────────

const iconMap: Record<string, ReactNode> = {
  trophy: <Trophy className="w-5 h-5" />,
  zap: <Zap className="w-5 h-5" />,
  star: <Star className="w-5 h-5" />,
  flame: <Flame className="w-5 h-5" />,
  sword: <Sword className="w-5 h-5" />,
  shield: <Shield className="w-5 h-5" />,
  brain: <Brain className="w-5 h-5" />,
  book: <Book className="w-5 h-5" />,
  crown: <Crown className="w-5 h-5" />,
  gem: <Gem className="w-5 h-5" />,
  sparkles: <Sparkles className="w-5 h-5" />,
};

export function getIcon(iconName: string): ReactNode {
  return iconMap[iconName] ?? <Star className="w-5 h-5" />;
}

// ─── Modal ────────────────────────────────────────────────────

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={cn(
              "relative bg-gradient-to-b from-slate-800 to-slate-900 border border-slate-700 rounded-2xl shadow-2xl shadow-indigo-500/10 p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto",
              className
            )}
          >
            {title && (
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-100">{title}</h2>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ─── Floating Notification ────────────────────────────────────

interface NotificationProps {
  show: boolean;
  message: string;
  type?: "success" | "error" | "info" | "reward";
  duration?: number;
  onClose?: () => void;
}

export function FloatingNotification({ show, message, type = "info", duration = 3000, onClose }: NotificationProps) {
  const typeStyles = {
    success: "bg-green-900/80 border-green-700/50 text-green-200",
    error: "bg-red-900/80 border-red-700/50 text-red-200",
    info: "bg-blue-900/80 border-blue-700/50 text-blue-200",
    reward: "bg-amber-900/80 border-amber-700/50 text-amber-200",
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className={cn(
            "fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-sm",
            typeStyles[type]
          )}
        >
          <div className="flex items-center gap-3">
            {type === "reward" && <Sparkles className="w-5 h-5" />}
            {type === "success" && <Zap className="w-5 h-5" />}
            {type === "error" && <X className="w-5 h-5" />}
            <span className="text-sm font-medium">{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Loading Spinner ─────────────────────────────────────────

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-slate-700" />
        <div className="absolute inset-0 rounded-full border-2 border-t-indigo-500 animate-spin" />
      </div>
    </div>
  );
}
