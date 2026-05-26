"use client";

import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  className?: string;
}

export function Tooltip({ content, children, position = "top", className }: TooltipProps) {
  const positionStyles: Record<string, string> = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  return (
    <div className="relative group inline-flex">
      {children}
      <div
        className={cn(
          "absolute z-50 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg shadow-xl backdrop-blur-sm",
          "opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200",
          "whitespace-nowrap pointer-events-none",
          positionStyles[position],
          className
        )}
      >
        {content}
        <div
          className={cn(
            "absolute w-2 h-2 bg-slate-800 border-slate-700 rotate-45",
            position === "top" && "top-full left-1/2 -translate-x-1/2 -mt-1 border-r border-b",
            position === "bottom" && "bottom-full left-1/2 -translate-x-1/2 -mb-1 border-l border-t",
            position === "left" && "left-full top-1/2 -translate-y-1/2 -ml-1 border-r border-t",
            position === "right" && "right-full top-1/2 -translate-y-1/2 -mr-1 border-l border-b",
          )}
        />
      </div>
    </div>
  );
}
