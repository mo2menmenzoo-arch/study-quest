"use client";

import { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Compass, Loader2 } from "lucide-react";
import Link from "next/link";

interface SubjectItem {
  id: string; name: string; sourceType: string; status: string;
  quests?: { _count: number; completed: number };
}

export default function WorldRedirectPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/documents")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setSubjects(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-100">Your Worlds</h1>
        <p className="text-sm text-slate-400">Select a subject to explore its world</p>

        {subjects.length === 0 ? (
          <div className="text-center py-12 text-slate-600">
            <Compass className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No study materials yet</p>
            <p className="text-xs text-slate-700 mt-1">Upload a PDF to create your first world</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {subjects.map((subject) => {
              const progress = subject.status === "ready" ? 100 : subject.status === "processing" ? 50 : 0;
              return (
                <Link key={subject.id} href={`/world/${subject.id}`}>
                  <Card hover className="p-6 cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center">
                        <Compass className="w-6 h-6 text-indigo-400" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-200">{subject.name}</h3>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-400" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      <span className="text-sm text-slate-500">{progress}%</span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
