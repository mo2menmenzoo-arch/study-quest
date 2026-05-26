"use client";

import { cn } from "@/lib/utils/cn";
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  borderless?: boolean;
  hover?: boolean;
}

export function Card({ className, glow, borderless, hover, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-gradient-to-b from-slate-800/80 to-slate-900/80 backdrop-blur-sm",
        !borderless && "border border-slate-700/50",
        glow && "shadow-[0_0_15px_rgba(99,102,241,0.15)]",
        hover && "hover:border-slate-600/50 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4 border-b border-slate-700/30", className)} {...props}>
      {children}
    </div>
  );
}

export function CardContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4 border-t border-slate-700/30", className)} {...props}>
      {children}
    </div>
  );
}
