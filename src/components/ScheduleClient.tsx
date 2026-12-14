"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  clearScheduleAction,
  deleteActivityAction,
  deleteDayActivitiesAction,
  generateScheduleAction,
  skipMultipleActivitiesAction,
  startSessionAction,
  swapScheduleActivitySlotsAction,
  updateActivityStatusAction,
} from "@/app/actions/schedule-timer-actions";
import { ACTIVITY_STATUS_LABELS, ACTIVITY_TYPE_LABELS } from "@/lib/labels";
import { generateWeeklyAdaptationAction } from "@/app/actions/evaluations-reviews-actions";
import {
  computeDisciplinePriorities,
  getWeekBounds,
} from "@/domain/schedule-engine";
import { getDailyPlanForDate, getOrderedDailyStudyPlan } from "@/domain/daily-guide-engine";
import {
  addDaysToDateKey,
  formatDateBR,
  formatDurationMinutes,
  formatTime24h,
  getWeekdayFromDateKey,
  toDateKeyInTimezone,
} from "@/lib/timezone";
import { ActivityEditorModal } from "@/components/ActivityEditorModal";
import { Badge, Card, ConfirmModal, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { ScheduleActivity } from "@/types/domain";

const WEEKDAY_NAMES_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function ScheduleClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = useMemo(() => toDateKeyInTimezone(new Date(), tz), [tz]);
  const baseWeekStart = useMemo(() => getWeekBounds(todayKey, tz).weekStart, [todayKey, tz]);

  const [weekOffset, setWeekOffset] = useState(0);
  const weekStart = useMemo(
    () => addDaysToDateKey(baseWeekStart, weekOffset * 7),
    [baseWeekStart, weekOffset]
  );
  const weekEnd = useMemo(() => addDaysToDateKey(weekStart, 6), [weekStart]);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);

  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: "create" | "edit";
    activity: ScheduleActivity | null;
    initialDateKey: string;
  }>({
    open: false,
    mode: "create",
    activity: null,
    initialDateKey: todayKey,
  });

  const [deletingActivity, setDeletingActivity] = useState<ScheduleActivity | null>(null);
  const [clearingDayKey, setClearingDayKey] = useState<string | null>(null);
  const [clearModalOpen, setClearModalOpen] = useState(false);

  const priorities = useMemo(
    () =>
      computeDisciplinePriorities({
        disciplines: snapshot.disciplines,
        topics: snapshot.topics,
        evaluations: snapshot.evaluations,
        fullMockExams: snapshot.fullMockExams,
        reviews: snapshot.reviews,
        weights: snapshot.preferences.algorithm_weights,
        todayDateKey: todayKey,
      }),
    [snapshot, todayKey]
  );

  const weekActivities = useMemo(
    () =>
      snapshot.activities
        .filter((a) => a.activity_date >= weekStart && a.activity_date <= weekEnd)
        .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()),
    [snapshot.activities, weekStart, weekEnd]
  );

  const groupedByDate = useMemo(() => {
    const map = new Map<string, ScheduleActivity[]>();
    for (let i = 0; i < 7; i++) {
      map.set(addDaysToDateKey(weekStart, i), []);
    }
    for (const act of weekActivities) {
      const arr = map.get(act.activity_date) ?? [];
      arr.push(act);
      map.set(act.activity_date, arr);
    }
    return Array.from(map.entries());
  }, [weekActivities, weekStart]);

  const overduePending = useMemo(
    () =>
      snapshot.activities.filter(
        (a) =>
          a.activity_date < todayKey &&
          a.status === "pending" &&
          a.activity_type !== "break"
      ),
    [snapshot.activities, todayKey]
  );

  const hasOpenSession = snapshot.sessions.some(
    (s) => s.status === "running" || s.status === "paused"
  );

  const orderedPlan = useMemo(
    () => getOrderedDailyStudyPlan(snapshot.dailyStudyPlan),
    [snapshot.dailyStudyPlan]
  );
  const todayRule = useMemo(
    () => getDailyPlanForDate(todayKey, tz, snapshot.dailyStudyPlan),
    [todayKey, tz, snapshot.dailyStudyPlan]
  );
  const scheduleMode = snapshot.preferences.schedule_mode ?? "guided_weekly";

  const latestAdaptation = snapshot.weeklyAdaptations[0] ?? null;
  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );
  const topicMap = useMemo(
    () => new Map(snapshot.topics.map((t) => [t.id, t])),
    [snapshot.topics]
  );

  const weeklyTotals = useMemo(() => {
    const studyMin = weekActivities
      .filter((a) => a.activity_type !== "break" && a.status !== "cancelled")
      .reduce((s, a) => s + a.planned_minutes, 0);
    const completedMin = weekActivities
      .filter((a) => a.activity_type !== "break" && a.status === "completed")
      .reduce((s, a) => s + a.planned_minutes, 0);
    const breakMin = weekActivities
      .filter((a) => a.activity_type === "break" && a.status !== "cancelled")
      .reduce((s, a) => s + a.planned_minutes, 0);
    return { studyMin, completedMin, breakMin, totalBlocks: weekActivities.length };
  }, [weekActivities]);

  async function handleGenerate(daysCount: number) {
    setBusy(true);
    setFeedback(null);
    const startKey = weekOffset === 0 ? todayKey : weekStart;
    const res = await generateScheduleAction({ startDateKey: startKey, daysCount });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else
      setFeedback({
        kind: "success",
        message: `${res.data?.count ?? 0} blocos planejados. Atividades concluídas foram preservadas.`,
      });
  }

  async function handleWeeklyAnalysis() {
    setBusy(true);
    setFeedback(null);
    const res = await generateWeeklyAdaptationAction(todayKey);
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else setFeedback({ kind: "success", message: "Análise de adaptação semanal gerada e salva." });
  }

  async function handleSwap(firstId: string, secondId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await swapScheduleActivitySlotsAction({
      firstActivityId: firstId,
      secondActivityId: secondId,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao reordenar." });
  }

  async function handleQuickComplete(act: ScheduleActivity) {
    setBusy(true);
    setFeedback(null);
    const nextStatus = act.status === "completed" ? "pending" : "completed";
    const res = await updateActivityStatusAction({
      activityId: act.id,
      status: nextStatus,
      changeNotes: nextStatus === "completed" ? "Concluída pelo cronograma" : "Reaberta pelo estudante",
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao atualizar status." });
  }

  async function handleStartTimer(act: ScheduleActivity) {
    setBusy(true);
    setFeedback(null);
    const res = await startSessionAction({
      activityId: act.id,
      disciplineId: act.discipline_id,
      topicId: act.topic_id,
      sessionType: act.activity_type,
      plannedMinutes: act.planned_minutes,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao iniciar sessão." });
  }

  const pendingGlobalCount = snapshot.activities.filter(
    (a) => a.status === "pending" || a.status === "rescheduled" || a.status === "in_progress"
  ).length;
  const fromTodayCount = snapshot.activities.filter(
    (a) => a.activity_date >= todayKey && a.status !== "completed"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Cronograma Editável & Motor Adaptativo
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Semana de {formatDateBR(weekStart, tz)} a {formatDateBR(weekEnd, tz)} • Edite horários, tipos, assuntos, reordene ou gere automaticamente
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setEditorState({
                open: true,
                mode: "create",
                activity: null,
                initialDateKey: weekOffset === 0 ? todayKey : weekStart,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Nova atividade
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleGenerate(1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Gerar hoje
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleGenerate(7)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Gerar 7 dias
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleWeeklyAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Análise semanal
          </button>
          {(snapshot.activities.length > 0 || snapshot.plans.length > 0) && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setClearModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar cronograma
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Barra de navegação semanal e resumo rápido */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0c1322] px-4 py-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800"
            aria-label="Semana anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className="rounded-lg border border-slate-700 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800"
          >
            Semana atual
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w + 1)}
            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800"
            aria-label="Próxima semana"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          <span>
            Modo: <strong className="text-cyan-300">{scheduleMode === "guided_weekly" ? "Guia Semanal PPA" : "Adaptativo por Pesos"}</strong>
          </span>
          <span>
            Blocos: <strong className="font-mono text-white">{weeklyTotals.totalBlocks}</strong>
          </span>
          <span>
            Estudo planejado:{" "}
            <strong className="font-mono text-cyan-300">
              {formatDurationMinutes(weeklyTotals.studyMin)}
            </strong>
          </span>
          <span>
            Concluído:{" "}
            <strong className="font-mono text-emerald-300">
              {formatDurationMinutes(weeklyTotals.completedMin)}
            </strong>
          </span>
          <span>
            Pausas:{" "}
            <strong className="font-mono text-slate-200">
              {formatDurationMinutes(weeklyTotals.breakMin)}
            </strong>
          </span>
        </div>
      </div>

      {/* Organização Semanal Obrigatória — Seção 1 do Guia */}
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Organização Semanal Obrigatória (Guia PPA — Seg a Dom)
            </h2>
            <p className="text-xs text-slate-400">
              Todo dia termina com um simulado registrando nota, tempo, erros, assunto e explicação.
            </p>
          </div>
          <Badge tone="cyan">Hoje: {todayRule.weekday_label}</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
          {orderedPlan.map((d) => {
            const isToday = d.weekday === todayRule.weekday;
            return (
              <div
                key={d.weekday}
                className={`rounded-lg border p-2.5 text-xs space-y-1 ${
                  isToday
                    ? "border-cyan-400 bg-cyan-500/10"
                    : "border-slate-800 bg-[#080e1b]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-white">{d.weekday_label.split("-")[0]}</span>
                  <Badge tone={d.subject_code ? "blue" : "amber"}>
                    {d.subject_code ?? (d.exam_mode === "mixed" ? "Misto" : "Recup.")}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">{d.description}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {overduePending.length > 0 && (
        <Card className="border-amber-500/40 bg-amber-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-amber-200">
                {overduePending.length} atividade(s) pendente(s) de dias anteriores
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Para evitar carga diária impossível, atividades atrasadas não são empilhadas automaticamente. Você pode editar/reagendar ou arquivar como ignoradas.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await skipMultipleActivitiesAction({
                  activityIds: overduePending.map((o) => o.id),
                  changeNotes: "Descartada pelo estudante para evitar acúmulo impossível",
                });
                setBusy(false);
                if (!res.ok) {
                  setFeedback({ kind: "error", message: res.error ?? "Erro ao descartar." });
                } else {
                  setFeedback({
                    kind: "info",
                    message: `${overduePending.length} pendência(s) antiga(s) marcada(s) como ignorada(s).`,
                  });
                }
              }}
              className="rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 shrink-0"
            >
              Arquivar/Ignorar atrasadas
            </button>
          </div>
        </Card>
      )}

      {/* Grade semanal totalmente editável */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {groupedByDate.map(([dateKey, items]) => {
          const weekdayIdx = getWeekdayFromDateKey(dateKey, tz);
          const studyMin = items
            .filter((i) => i.activity_type !== "break" && i.status !== "cancelled")
            .reduce((s, i) => s + i.planned_minutes, 0);
          const breakMin = items
            .filter((i) => i.activity_type === "break" && i.status !== "cancelled")
            .reduce((s, i) => s + i.planned_minutes, 0);

          return (
            <Card key={dateKey} className={dateKey === todayKey ? "border-cyan-500/45" : ""}>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      {WEEKDAY_NAMES_PT[weekdayIdx]} • {formatDateBR(dateKey, tz)}
                    </span>
                    {dateKey === todayKey && <Badge tone="cyan">Hoje</Badge>}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Estudo: {formatDurationMinutes(studyMin)} • Pausas:{" "}
                    {formatDurationMinutes(breakMin)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setEditorState({
                        open: true,
                        mode: "create",
                        activity: null,
                        initialDateKey: dateKey,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-blue-500/40 bg-blue-500/10 px-2 py-1 text-[11px] font-medium text-cyan-200 hover:bg-blue-500/20"
                    title={`Adicionar tarefa em ${formatDateBR(dateKey, tz)}`}
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                  {items.length > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setClearingDayKey(dateKey)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15"
                      title="Limpar tarefas deste dia"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {items.length === 0 ? (
                <div className="py-4 text-center space-y-2">
                  <p className="text-xs text-slate-500">Sem blocos planejados para este dia.</p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setEditorState({
                        open: true,
                        mode: "create",
                        activity: null,
                        initialDateKey: dateKey,
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Adicionar tarefa manual
                  </button>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {items.map((act, idx) => {
                    const disc = act.discipline_id ? discMap.get(act.discipline_id) : null;
                    const topic = act.topic_id ? topicMap.get(act.topic_id) : null;
                    const isBreak = act.activity_type === "break";
                    return (
                      <li
                        key={act.id}
                        className={`rounded-lg border p-2.5 text-xs space-y-1.5 ${
                          isBreak
                            ? "border-cyan-500/20 bg-cyan-950/10 text-cyan-200"
                            : act.status === "completed"
                            ? "border-emerald-500/30 bg-emerald-950/10"
                            : "border-slate-800 bg-[#080e1b]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] text-cyan-300">
                              {formatTime24h(act.start_time, tz)}–{formatTime24h(act.end_time, tz)}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              ({act.planned_minutes}m)
                            </span>
                            {disc && <Badge tone="blue">{disc.code}</Badge>}
                          </div>
                          <Badge
                            tone={
                              act.status === "completed"
                                ? "green"
                                : act.status === "cancelled"
                                ? "red"
                                : act.status === "skipped" || act.status === "rescheduled"
                                ? "amber"
                                : act.status === "in_progress"
                                ? "blue"
                                : "neutral"
                            }
                          >
                            {ACTIVITY_STATUS_LABELS[act.status] ?? act.status}
                          </Badge>
                        </div>

                        <div className="font-medium text-slate-100">{act.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {ACTIVITY_TYPE_LABELS[act.activity_type] ?? act.activity_type}
                          {topic ? ` • ${topic.title}` : ""}
                        </div>
                        {act.objective_instruction && (
                          <p className="text-[11px] text-slate-400/90 line-clamp-2">
                            {act.objective_instruction}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-slate-800/70">
                          <div className="flex items-center gap-1">
                            {!hasOpenSession && act.status !== "completed" && act.status !== "cancelled" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleStartTimer(act)}
                                className="inline-flex items-center gap-1 rounded bg-blue-600/20 border border-blue-500/40 px-2 py-1 text-[11px] text-cyan-200 hover:bg-blue-600/35"
                                title="Iniciar no temporizador"
                              >
                                <Play className="h-3 w-3" /> Iniciar
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleQuickComplete(act)}
                              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] ${
                                act.status === "completed"
                                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                                  : "border-slate-700 text-slate-300 hover:bg-slate-800"
                              }`}
                              title={act.status === "completed" ? "Reabrir como pendente" : "Marcar como concluída"}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              {act.status === "completed" ? "Concluída" : "Concluir"}
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleSwap(items[idx - 1].id, act.id)}
                                className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                                title="Subir na ordem do dia"
                                aria-label="Mover atividade para cima"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                            )}
                            {idx < items.length - 1 && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleSwap(act.id, items[idx + 1].id)}
                                className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                                title="Descer na ordem do dia"
                                aria-label="Mover atividade para baixo"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                setEditorState({
                                  open: true,
                                  mode: "edit",
                                  activity: act,
                                  initialDateKey: act.activity_date,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                              title="Editar tarefa, horários, status ou duplicar"
                            >
                              <Pencil className="h-3 w-3" /> Editar
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setDeletingActivity(act)}
                              className="rounded border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/15"
                              title="Excluir tarefa"
                              aria-label={`Excluir ${act.title}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      {/* Tabela transparente do algoritmo de prioridade */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-1">
          Transparência da Pontuação de Prioridade
        </h2>
        <p className="text-xs text-slate-400 mb-3">
          Pesos atuais: Desempenho ({snapshot.preferences.algorithm_weights.insufficient_performance}%), Urgência revisão ({snapshot.preferences.algorithm_weights.review_urgency}%), Erros ({snapshot.preferences.algorithm_weights.error_recurrence}%), Cobertura ({snapshot.preferences.algorithm_weights.uncovered_content}%), Manual ({snapshot.preferences.algorithm_weights.manual_priority}%), Sem contato ({snapshot.preferences.algorithm_weights.days_without_contact}%).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3">Disciplina</th>
                <th className="py-2 pr-3">Pontuação</th>
                <th className="py-2 pr-3">Cota sugerida</th>
                <th className="py-2 pr-3">Base de desempenho</th>
                <th className="py-2">Motivos principais</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {priorities.map((p) => (
                <tr key={p.disciplineId}>
                  <td className="py-2.5 pr-3 font-medium text-white">
                    {p.code} — {p.name}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-cyan-300">{p.score.toFixed(1)}</td>
                  <td className="py-2.5 pr-3 font-mono text-emerald-300">
                    {p.targetSharePercent.toFixed(1)}%
                  </td>
                  <td className="py-2.5 pr-3">
                    {p.effectiveAccuracy !== null
                      ? `${p.effectiveAccuracy.toFixed(1)}% (${p.accuracySource === "recent_real" ? "real" : "histórico"})`
                      : "Desconhecido"}
                  </td>
                  <td className="py-2.5 text-slate-300">{p.reasons.join(" • ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Análise semanal */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-2">
          Adaptação Semanal Consolidada
        </h2>
        {!latestAdaptation ? (
          <EmptyState
            title="Nenhuma análise semanal gerada ainda"
            description="Clique em 'Análise semanal' para calcular cumprimento, evolução por disciplina, assuntos com mais erros e ajustes sugeridos."
          />
        ) : (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3">
                <div className="text-slate-400">Cumprimento da semana</div>
                <div className="text-lg font-bold font-mono text-white mt-0.5">
                  {latestAdaptation.adherence_percent.toFixed(1)}%
                </div>
                <div className="text-[11px] text-slate-400">
                  {formatDurationMinutes(latestAdaptation.completed_minutes)} /{" "}
                  {formatDurationMinutes(latestAdaptation.planned_minutes)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3">
                <div className="text-slate-400">Maior evolução</div>
                <div className="text-sm font-semibold text-emerald-300 mt-1">
                  {latestAdaptation.most_improved_discipline_id
                    ? discMap.get(latestAdaptation.most_improved_discipline_id)?.name ?? "-"
                    : "Dados insuficientes ainda"}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3">
                <div className="text-slate-400">Menor desempenho atual</div>
                <div className="text-sm font-semibold text-amber-300 mt-1">
                  {latestAdaptation.lowest_discipline_id
                    ? discMap.get(latestAdaptation.lowest_discipline_id)?.name ?? "-"
                    : "Sem avaliações registradas"}
                </div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-white mb-1">Recomendações:</div>
              <ul className="list-disc pl-5 space-y-1">
                {(latestAdaptation.recommendations ?? []).map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>

      {/* Modal compartilhado de Criação / Edição Completa */}
      <ActivityEditorModal
        open={editorState.open}
        mode={editorState.mode}
        activity={editorState.activity}
        initialDateKey={editorState.initialDateKey}
        snapshot={snapshot}
        onClose={() => setEditorState((prev) => ({ ...prev, open: false }))}
        onSaved={(message) => setFeedback({ kind: "success", message })}
      />

      {/* Confirmação de exclusão unitária */}
      <ConfirmModal
        open={Boolean(deletingActivity)}
        title="Excluir atividade do cronograma?"
        description={
          deletingActivity
            ? `A atividade "${deletingActivity.title}" (${formatTime24h(deletingActivity.start_time, tz)}) será removida permanentemente.`
            : ""
        }
        confirmLabel="Excluir tarefa"
        danger
        busy={busy}
        onCancel={() => setDeletingActivity(null)}
        onConfirm={async () => {
          if (!deletingActivity) return;
          setBusy(true);
          const res = await deleteActivityAction(deletingActivity.id);
          setBusy(false);
          setDeletingActivity(null);
          if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao excluir." });
          else setFeedback({ kind: "success", message: "Atividade excluída do cronograma." });
        }}
      />

      {/* Confirmação de limpeza de um dia */}
      <ConfirmModal
        open={Boolean(clearingDayKey)}
        title={
          clearingDayKey
            ? `Limpar atividades de ${formatDateBR(clearingDayKey, tz)}?`
            : "Limpar dia?"
        }
        description="Remove todos os blocos deste dia (exceto se houver temporizador aberto no momento). Sessões já registradas no histórico continuam salvas."
        confirmLabel="Limpar este dia"
        danger
        busy={busy}
        onCancel={() => setClearingDayKey(null)}
        onConfirm={async () => {
          if (!clearingDayKey) return;
          setBusy(true);
          const res = await deleteDayActivitiesAction({
            dateKey: clearingDayKey,
            includeCompleted: true,
          });
          setBusy(false);
          setClearingDayKey(null);
          if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao limpar dia." });
          else
            setFeedback({
              kind: "success",
              message: `${res.data?.deleted ?? 0} atividade(s) removida(s) do dia.`,
            });
        }}
      />

      {/* Modal de opções para Limpar Cronograma Global */}
      {clearModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Opções de limpeza do cronograma"
          onClick={() => {
            if (!busy) setClearModalOpen(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-4 text-xs shadow-2xl"
          >
            <h3 className="text-base font-semibold text-white">Limpar Cronograma</h3>
            <p className="text-slate-300">
              Escolha o escopo da exclusão. Sessões já cronometradas, avaliações e revisões são mantidas no seu histórico.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                disabled={busy || pendingGlobalCount === 0}
                onClick={async () => {
                  setBusy(true);
                  const res = await clearScheduleAction({ scope: "pending_only" });
                  setBusy(false);
                  setClearModalOpen(false);
                  if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
                  else
                    setFeedback({
                      kind: "success",
                      message: `${res.data?.deletedActivities ?? 0} atividade(s) pendente(s) removida(s). Concluídas preservadas.`,
                    });
                }}
                className="w-full text-left rounded-lg border border-slate-700 bg-[#080e1b] p-3 hover:border-amber-500/50 disabled:opacity-40"
              >
                <div className="font-semibold text-amber-200">
                  Somente pendentes / reagendadas ({pendingGlobalCount})
                </div>
                <div className="text-[11px] text-slate-400">
                  Mantém atividades já marcadas como concluídas ou ignoradas.
                </div>
              </button>

              <button
                type="button"
                disabled={busy || fromTodayCount === 0}
                onClick={async () => {
                  setBusy(true);
                  const res = await clearScheduleAction({ scope: "from_date", fromDateKey: todayKey });
                  setBusy(false);
                  setClearModalOpen(false);
                  if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
                  else
                    setFeedback({
                      kind: "success",
                      message: `${res.data?.deletedActivities ?? 0} atividade(s) não concluída(s) de hoje em diante removida(s).`,
                    });
                }}
                className="w-full text-left rounded-lg border border-slate-700 bg-[#080e1b] p-3 hover:border-cyan-500/50 disabled:opacity-40"
              >
                <div className="font-semibold text-cyan-200">
                  De hoje em diante ({fromTodayCount})
                </div>
                <div className="text-[11px] text-slate-400">
                  Remove blocos futuros não concluídos a partir de {formatDateBR(todayKey, tz)}.
                </div>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  const res = await clearScheduleAction({ scope: "all" });
                  setBusy(false);
                  setClearModalOpen(false);
                  if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
                  else
                    setFeedback({
                      kind: "success",
                      message: `Cronograma limpo por completo (${res.data?.deletedActivities ?? 0} blocos removidos).`,
                    });
                }}
                className="w-full text-left rounded-lg border border-rose-500/40 bg-rose-950/20 p-3 hover:bg-rose-950/35 disabled:opacity-40"
              >
                <div className="font-semibold text-rose-200">
                  Excluir TODO o cronograma ({snapshot.activities.length} blocos)
                </div>
                <div className="text-[11px] text-rose-300/80">
                  Apaga todos os planos e todas as tarefas planejadas para começar do zero.
                </div>
              </button>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => setClearModalOpen(false)}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300 hover:bg-slate-800"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
