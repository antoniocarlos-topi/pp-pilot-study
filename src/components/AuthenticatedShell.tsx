"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plane, RefreshCw } from "lucide-react";
import { toDateKeyInTimezone } from "@/lib/timezone";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { type WorkspaceSnapshot } from "@/services/workspace-data";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { AppShell } from "@/components/AppShell";

export function AuthenticatedShell({
  children,
}: {
  children: (snapshot: WorkspaceSnapshot) => React.ReactNode;
}) {
  const router = useRouter();
  const { status, snapshot, error, refreshWorkspace } = useWorkspace();

  useEffect(() => {
    if (status === "unconfigured") {
      router.replace("/configurar-supabase");
    } else if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [router, status]);

  if (status === "error") {
    return (
      <main className="min-h-screen bg-[#060a13] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#0c1322] p-6 space-y-4">
          <h1 className="text-base font-semibold text-white">
            Não foi possível carregar o workspace
          </h1>
          <p className="text-xs text-rose-300">{error ?? "Erro inesperado ao conectar ao Supabase."}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refreshWorkspace()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Tentar novamente
            </button>
            <button
              type="button"
              onClick={async () => {
                const supabase = createSupabaseBrowserClient();
                await supabase.auth.signOut();
                router.replace("/login");
              }}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
            >
              Sair da conta
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (status !== "ready" || !snapshot) {
    return (
      <div className="min-h-screen bg-[#060a13] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/15 text-cyan-300 animate-pulse">
            <Plane className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium tracking-wide text-slate-400">
            Preparando Flight Deck...
          </p>
        </div>
      </div>
    );
  }

  const todayKey = toDateKeyInTimezone(new Date(), snapshot.profile.timezone);
  const openSession =
    snapshot.sessions.find((s) => s.status === "running" || s.status === "paused") ?? null;

  const nextActivity =
    snapshot.activities.find(
      (a) =>
        a.activity_date === todayKey &&
        a.status === "pending" &&
        a.activity_type !== "break"
    ) ?? null;

  const activeTopics = snapshot.topics.filter((t) => !t.archived_at);
  const coveredTopics = activeTopics.filter(
    (t) =>
      t.learning_status === "studied" ||
      t.learning_status === "reviewing" ||
      t.learning_status === "mastered"
  );
  const progressPercent =
    activeTopics.length > 0 ? (coveredTopics.length / activeTopics.length) * 100 : 0;

  return (
    <AppShell
      profile={snapshot.profile}
      preferences={snapshot.preferences}
      disciplines={snapshot.disciplines}
      openSession={openSession}
      openSessionEvents={snapshot.activeSessionEvents}
      nextActivity={nextActivity}
      overallSyllabusProgressPercent={progressPercent}
    >
      {children(snapshot)}
    </AppShell>
  );
}
