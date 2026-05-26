"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, Sword, BookOpen, Zap, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 overflow-hidden">
      {/* Aurora Background */}
      <div className="fixed inset-0 aurora opacity-30" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">SQ</span>
          </div>
          <span className="font-bold text-slate-100 text-lg">Study Quests</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" glow>Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-indigo-300 font-semibold">AI-Powered Educational RPG</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-slate-100 mb-6 leading-tight">
            Turn Your Studies Into An{" "}
            <span className="text-gradient">Epic Adventure</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Upload any educational material. Study Quests transforms it into an immersive RPG world
            with quests, boss fights, and rewards. Learning has never been this engaging.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link href="/register">
              <Button variant="primary" size="xl" glow>
                Start Your Journey
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="xl">
                Watch Trailer
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-3 gap-6 mt-32"
        >
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/30 hover:border-indigo-500/30 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center mb-4">
                <feature.icon className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200 mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-400">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-20 text-center"
        >
          <div className="inline-flex items-center gap-8 p-6 rounded-2xl bg-slate-800/20 border border-slate-700/30">
            <div>
              <div className="text-2xl font-bold text-gradient">AI-Powered</div>
              <div className="text-xs text-slate-500">Adaptive Learning Engine</div>
            </div>
            <div className="w-px h-10 bg-slate-700" />
            <div>
              <div className="text-2xl font-bold text-gradient-gold">RPG Systems</div>
              <div className="text-xs text-slate-500">Quests, Bosses & Rewards</div>
            </div>
            <div className="w-px h-10 bg-slate-700" />
            <div>
              <div className="text-2xl font-bold text-gradient">Spaced Repetition</div>
              <div className="text-xs text-slate-500">Optimized Memory Retention</div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

const features = [
  {
    icon: Sword,
    title: "RPG Gameplay",
    description: "Complete quests, defeat bosses, and earn loot while mastering your study material.",
  },
  {
    icon: BookOpen,
    title: "AI World Generation",
    description: "Upload any educational content and watch it transform into an immersive game world.",
  },
  {
    icon: Zap,
    title: "Adaptive Difficulty",
    description: "The AI adjusts challenge levels in real-time to keep you in the perfect learning flow.",
  },
];
