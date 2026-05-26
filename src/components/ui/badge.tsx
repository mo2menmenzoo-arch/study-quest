"use client";

import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "gold" | "rarity-common" | "rarity-uncommon" | "rarity-rare" | "rarity-epic" | "rarity-legendary";
  size?: "sm" | "md" | "lg";
  className?: string;
  glow?: boolean;
}

const variantStyles: Record<string, string> = {
  default: "bg-slate-700 text-slate-200 border-slate-600",
  success: "bg-green-900/60 text-green-300 border-green-700/50",
  warning: "bg-yellow-900/60 text-yellow-300 border-yellow-700/50",
  danger: "bg-red-900/60 text-red-300 border-red-700/50",
  info: "bg-blue-900/60 text-blue-300 border-blue-700/50",
  gold: "bg-amber-900/60 text-amber-300 border-amber-700/50",
  "rarity-common": "bg-gray-800 text-gray-300 border-gray-600",
  "rarity-uncommon": "bg-green-900/40 text-green-300 border-green-700/40",
  "rarity-rare": "bg-blue-900/40 text-blue-300 border-blue-700/40",
  "rarity-epic": "bg-purple-900/40 text-purple-300 border-purple-700/40",
  "rarity-legendary": "bg-orange-900/40 text-orange-300 border-orange-700/40",
};

const sizeStyles = {
  sm: "px-1.5 py-0.5 text-xs rounded",
  md: "px-2.5 py-1 text-xs rounded-md",
  lg: "px-4 py-1.5 text-sm rounded-lg",
};

export function Badge({ children, variant = "default", size = "md", className, glow }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium border",
        variantStyles[variant],
        sizeStyles[size],
        glow && "animate-pulse-glow",
        className
      )}
    >
      {children}
    </span>
  );
}
