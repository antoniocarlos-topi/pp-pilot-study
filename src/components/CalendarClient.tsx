"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { ActivityEditorModal } from "@/components/ActivityEditorModal";
import { getWeekBounds } from "@/domain/schedule-engine";
import {
  addDaysToDateKey,
  formatDateBR,
  formatTime24h,
  getWeekdayFromDateKey,
  toDateKeyInTimezone,
} from "@/lib/timezone";
import { Badge, Card, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { ReviewItem, ScheduleActivity } from "@/types/domain";

type CalendarViewMode = "day" | "week" | "month";

export function CalendarClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = useMemo(() => toDateKeyInTimezone(new Date(), tz), [tz]);

  const [viewMode, setViewMode] = useState<CalendarViewMode>("week");
  const [cursorDateKey, setCursorDateKey] = useState(todayKey);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [editorState, setEditorState] = useState<{
    mode: "create" | "edit";
    activity: ScheduleActivity | null;
    dateKey: string;
  } | null>(null);

  const visibleDays = useMemo(() => {
    if (viewMode === "day") return [cursorDateKey];
    if (viewMode === "week") {
      const { weekStart } = getWeekBounds(cursorDateKey, tz);
      return Array.from({ length: 7 }, (_, i) => addDaysToDateKey(weekStart, i));
    }
    const [y, m] = cursorDateKey.split("-").map(Number);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const d = String(i + 1).padStart(2, "0");
      return `${y}-${String(m).padStart(2, "0")}-${d}`;
    });
  }, [viewMode, cursorDateKey, tz]);

  const activitiesByDate = useMemo(() => {
    const map = new Map<string, ScheduleActivity[]>();
    for (const a of snapshot.activities) {
      const arr = map.get(a.activity_date) ?? [];
      arr.push(a);
      map.set(a.activity_date, arr);
    }
    return map;
  }, [snapshot.activities]);

  const reviewsByDate = useMemo(() => {
    const map = new Map<string, ReviewItem[]>();
    for (const r of snapshot.reviews) {
      if (r.status === "cancelled") continue;
      const arr = map.get(r.scheduled_for) ?? [];
      arr.push(r);
      map.set(r.scheduled_for, arr);
    }
    return map;
  }, [snapshot.reviews]);

  const topicMap = useMemo(
    () => new Map(snapshot.topics.map((t) => [t.id, t])),
    [snapshot.topics]
  );

  function shiftCursor(direction: -1 | 1) {
    if (viewMode === "day") setCursorDateKey(addDaysToDateKey(cursorDateKey, direction));
    else if (viewMode === "week") setCursorDateKey(addDaysToDateKey(cursorDateKey, direction * 7));
    else setCursorDateKey(addDaysToDateKey(cursorDateKey, direction * 30));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-cyan-300" />
            Calendário e Reagendamento
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Visualizações diária, semanal e mensal com verificação automática de conflitos e associação de materiais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-700 bg-[#080e1b] p-0.5 text-xs">
            {(["day", "week", "month"] as CalendarViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`rounded-md px-3 py-1.5 font-medium ${
                  viewMode === m ? "bg-blue-600 text-white" : "text-slate-300"
                }`}
              >
                {m === "day" ? "Diária" : m === "week" ? "Semanal" : "Mensal"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => shiftCursor(-1)}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            aria-label="Período anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursorDateKey(todayKey)}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
          >
            Hoje
          </button>
          <button
            type="button"
            onClick={() => shiftCursor(1)}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            aria-label="Próximo período"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setEditorState({
                mode: "create",
                activity: null,
                dateKey: cursorDateKey,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Nova atividade
          </button>
        </div>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Grade de dias */}
      <div
        className={`grid gap-3 ${
          viewMode === "day"
            ? "grid-cols-1"
            : viewMode === "week"
            ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7"
            : "grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7"
        }`}
      >
        {visibleDays.map((dayKey) => {
          const weekday = getWeekdayFromDateKey(dayKey, tz);
          const isSunday = weekday === 0;
          const isOff =
            !snapshot.preferences.active_weekdays.includes(weekday) ||
            (isSunday && snapshot.preferences.sunday_intensity === "off");
          const acts = activitiesByDate.get(dayKey) ?? [];
          const revs = reviewsByDate.get(dayKey) ?? [];

          return (
            <Card
              key={dayKey}
              className={`p-3 ${dayKey === todayKey ? "border-cyan-500/50" : ""}`}
            >
              <div className="flex items-center justify-between gap-1 pb-2 mb-2 border-b border-slate-800 text-xs">
                <span className="font-semibold text-white">{formatDateBR(dayKey, tz)}</span>
                <div className="flex items-center gap-1">
                  {isOff ? (
                    <Badge tone="neutral">Descanso</Badge>
                  ) : isSunday ? (
                    <Badge tone="amber">Dom. leve</Badge>
                  ) : null}
                  <button
                    type="button"
                    onClick={() =>
                      setEditorState({
                        mode: "create",
                        activity: null,
                        dateKey: dayKey,
                      })
                    }
                    className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
                    aria-label={`Adicionar atividade em ${formatDateBR(dayKey, tz)}`}
                    title="Adicionar atividade neste dia"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                {acts.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() =>
                      setEditorState({
                        mode: "edit",
                        activity: act,
                        dateKey: act.activity_date,
                      })
                    }
                    className={`w-full text-left rounded-md border p-2 transition-colors hover:border-cyan-500/50 ${
                      act.activity_type === "break"
                        ? "border-cyan-500/20 bg-cyan-950/15 text-cyan-200"
                        : act.status === "completed"
                        ? "border-emerald-500/30 bg-emerald-950/15"
                        : "border-slate-800 bg-[#080e1b]"
                    }`}
                  >
                    <div className="font-mono text-[10px] text-cyan-300">
                      {formatTime24h(act.start_time, tz)} ({act.planned_minutes}m)
                    </div>
                    <div className="font-medium text-slate-100 truncate">{act.title}</div>
                  </button>
                ))}

                {revs.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-md border border-amber-500/30 bg-amber-950/20 p-1.5 text-[11px] text-amber-200"
                  >
                    Revisão: {topicMap.get(rev.topic_id)?.title ?? "Assunto"}
                  </div>
                ))}

                {acts.length === 0 && revs.length === 0 && (
                  <p className="text-[11px] text-slate-500">Sem eventos</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <ActivityEditorModal
        open={Boolean(editorState)}
        mode={editorState?.mode ?? "create"}
        activity={editorState?.activity ?? null}
        initialDateKey={editorState?.dateKey ?? cursorDateKey}
        snapshot={snapshot}
        onClose={() => setEditorState(null)}
        onSaved={(message) => setFeedback({ kind: "success", message })}
      />
    </div>
  );
}
