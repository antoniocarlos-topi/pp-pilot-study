import React from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSupabaseEnvStatus } from "@/lib/env";
import { toDateKeyInTimezone } from "@/lib/timezone";
import { fetchWorkspaceSnapshot, type WorkspaceSnapshot } from "@/services/workspace-data";
import { AppShell } from "@/components/AppShell";

export async function AuthenticatedShell({
  children,
}: {
  children: (snapshot: WorkspaceSnapshot) => React.ReactNode;
}) {
  await connection();
  const env = getSupabaseEnvStatus();
  if (!env.configured) {
    redirect("/configurar-supabase");
  }

  const snapshot = await fetchWorkspaceSnapshot();
  if (!snapshot) {
    redirect("/login");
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
