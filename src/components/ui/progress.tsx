"use client";

import { cn } from "@/lib/utils/cn";

interface ProgressBarProps {
  value: number;
  max: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "xp" | "hp" | "boss" | "gradient";
}

export function ProgressBar({
  value,
  max,
  className,
  barClassName,
  showLabel = true,
  label,
  size = "md",
  variant = "default",
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const variantStyles: Record<string, string> = {
    default: "bg-indigo-500",
    xp: "bg-gradient-to-r from-indigo-400 to-purple-400",
    hp: "bg-gradient-to-r from-red-400 to-red-500",
    boss: "bg-gradient-to-r from-red-500 to-purple-600",
    gradient: "bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400",
  };

  const sizeStyles: Record<string, string> = {
    sm: "h-1.5 rounded",
    md: "h-2.5 rounded-lg",
    lg: "h-4 rounded-xl",
  };

  return (
    <div className={cn("w-full", className)}>
      {showLabel && label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-400">{label}</span>
          <span className="text-xs font-mono text-slate-400">
            {Math.round(value)}/{max}
          </span>
        </div>
      )}
      <div className={cn("w-full bg-slate-700/50 overflow-hidden", sizeStyles[size])}>
        <div
          className={cn(
            "transition-all duration-500 ease-out",
            variantStyles[variant],
            sizeStyles[size]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && !label && (
        <span className="text-xs font-mono text-slate-400 mt-1 block">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
