"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "gold" | "outline";
  size?: "sm" | "md" | "lg" | "xl";
  glow?: boolean;
  loading?: boolean;
}

const variantStyles: Record<string, string> = {
  primary:
    "bg-gradient-to-b from-indigo-500 to-indigo-700 text-white border-indigo-400 hover:from-indigo-400 hover:to-indigo-600 shadow-lg shadow-indigo-500/25",
  secondary:
    "bg-gradient-to-b from-slate-700 to-slate-900 text-slate-200 border-slate-600 hover:from-slate-600 hover:to-slate-800",
  ghost:
    "bg-transparent text-slate-300 border-transparent hover:bg-slate-800/50",
  danger:
    "bg-gradient-to-b from-red-500 to-red-700 text-white border-red-400 hover:from-red-400 hover:to-red-600 shadow-lg shadow-red-500/25",
  gold:
    "bg-gradient-to-b from-amber-400 to-amber-600 text-black border-amber-300 hover:from-amber-300 hover:to-amber-500 shadow-lg shadow-amber-500/25 font-bold",
  outline:
    "bg-transparent text-slate-200 border-slate-500 hover:bg-slate-800/50 hover:border-slate-400",
};

const sizeStyles: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-4 py-2 text-sm rounded-xl",
  lg: "px-6 py-3 text-base rounded-xl",
  xl: "px-8 py-4 text-lg rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", glow, loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "relative inline-flex items-center justify-center font-semibold transition-all duration-200 border cursor-pointer",
        "hover:scale-[1.02] active:scale-[0.98]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900",
        variantStyles[variant],
        sizeStyles[size],
        glow && "animate-pulse-glow",
        loading && "cursor-wait",
        className
      )}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
);
Button.displayName = "Button";
