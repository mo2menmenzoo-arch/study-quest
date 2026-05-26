"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Compass, Sword, BookOpen } from "lucide-react";
import Link from "next/link";

export default function WorldRedirectPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-100">Your Worlds</h1>
        <p className="text-sm text-slate-400">Select a subject to explore its world</p>

        <div className="grid md:grid-cols-2 gap-4">
          {[
            { name: "Biology 101", progress: 65, href: "/world/s1" },
            { name: "World History", progress: 30, href: "/world/s2" },
            { name: "Calculus", progress: 0, href: "/world/s3" },
            { name: "Physics", progress: 85, href: "/world/s4" },
          ].map((subject) => (
            <Link key={subject.name} href={subject.href}>
              <Card hover className="p-6 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center">
                    <Compass className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-200">{subject.name}</h3>
                    <div className="mt-2 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-400" style={{ width: `${subject.progress}%` }} />
                    </div>
                  </div>
                  <span className="text-sm text-slate-500">{subject.progress}%</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
