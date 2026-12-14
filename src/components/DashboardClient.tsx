"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Coffee,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  SkipForward,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import {
  adjustSessionDurationAction,
  deleteActivityAction,
  generateScheduleAction,
  startSessionAction,
  updateActivityStatusAction,
} from "@/app/actions/schedule-timer-actions";
import { ActivityEditorModal } from "@/components/ActivityEditorModal";
import { computeDisciplinePriorities } from "@/domain/schedule-engine";
import { getDailyMissionStatus } from "@/domain/daily-guide-engine";
import { computeCreditBalance } from "@/domain/evaluations-engine";
import { prioritizeReviews } from "@/domain/review-engine";
import { computeReadinessIndex } from "@/domain/readiness-engine";
import { ACTIVITY_STATUS_LABELS, ACTIVITY_TYPE_LABELS } from "@/lib/labels";
import {
  diffDaysDateKeys,
  formatDateBR,
  formatDurationMinutes,
  formatTime24h,
  getWeekdayFromDateKey,
  toDateKeyInTimezone,
} from "@/lib/timezone";
import { Badge, Card, ConfirmModal, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { ScheduleActivity, StudySession } from "@/types/domain";

const STATUS_BADGE: Record<
  ScheduleActivity["status"],
  { label: string; tone: "neutral" | "blue" | "green" | "amber" | "red" }
> = {
  pending: { label: ACTIVITY_STATUS_LABELS.pending, tone: "neutral" },
  in_progress: { label: ACTIVITY_STATUS_LABELS.in_progress, tone: "blue" },
  completed: { label: ACTIVITY_STATUS_LABELS.completed, tone: "green" },
  skipped: { label: ACTIVITY_STATUS_LABELS.skipped, tone: "amber" },
  rescheduled: { label: ACTIVITY_STATUS_LABELS.rescheduled, tone: "amber" },
  cancelled: { label: ACTIVITY_STATUS_LABELS.cancelled, tone: "red" },
};

export function DashboardClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = toDateKeyInTimezone(new Date(), tz);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [editorState, setEditorState] = useState<{
    mode: "create" | "edit";
    activity: ScheduleActivity | null;
  } | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<ScheduleActivity | null>(null);
  const [freeModalOpen, setFreeModalOpen] = useState(false);
  const [freeDiscId, setFreeDiscId] = useState(snapshot.disciplines[0]?.id ?? "");
  const [freeType, setFreeType] = useState<ScheduleActivity["activity_type"]>("theory_study");
  const [freeMinutes, setFreeMinutes] = useState(String(snapshot.preferences.session_minutes));
  const [adjustSession, setAdjustSession] = useState<StudySession | null>(null);
  const [adjustDelta, setAdjustDelta] = useState("5");
  const [adjustReason, setAdjustReason] = useState("");

  const todayActivities = useMemo(
    () =>
      snapshot.activities
        .filter((a) => a.activity_date === todayKey)
        .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()),
    [snapshot.activities, todayKey]
  );

  const studyActivities = todayActivities.filter((a) => a.activity_type !== "break");
  const breakActivities = todayActivities.filter((a) => a.activity_type === "break");

  const totalPlannedStudyMin = studyActivities.reduce((s, a) => s + a.planned_minutes, 0);
  const totalPlannedBreakMin = breakActivities.reduce((s, a) => s + a.planned_minutes, 0);
  const totalPlannedReservedMin = totalPlannedStudyMin + totalPlannedBreakMin;

  const todaySessions = useMemo(
    () =>
      snapshot.sessions.filter(
        (s) => s.status !== "cancelled" && toDateKeyInTimezone(s.started_at, tz) === todayKey
      ),
    [snapshot.sessions, tz, todayKey]
  );

  const effectiveStudyCompletedMin = Math.round(
    todaySessions
      .filter((s) => !s.is_break)
      .reduce((s, sItem) => s + sItem.accumulated_effective_seconds + sItem.manual_adjustment_seconds, 0) / 60
  );

  const breakCompletedMin = Math.round(
    todaySessions.reduce((s, sItem) => s + sItem.accumulated_pause_seconds, 0) / 60
  );

  const isSunday = getWeekdayFromDateKey(todayKey, tz) === 0;
  const dailyBudgetMin = isSunday
    ? snapshot.preferences.sunday_total_minutes
    : snapshot.preferences.daily_total_minutes;
  const remainingDailyMin = Math.max(
    0,
    dailyBudgetMin - effectiveStudyCompletedMin - breakCompletedMin
  );

  const completedCount = studyActivities.filter((a) => a.status === "completed").length;
  const pendingCount = studyActivities.filter((a) => a.status === "pending" || a.status === "in_progress").length;

  const nextActivity =
    studyActivities.find((a) => a.status === "pending" || a.status === "in_progress") ?? null;
  const nextBreak = breakActivities.find((a) => a.status === "pending") ?? null;
  const openSession =
    snapshot.sessions.find((s) => s.status === "running" || s.status === "paused") ?? null;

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

  const dueReviews = useMemo(
    () =>
      prioritizeReviews(snapshot.reviews, todayKey).filter(
        (r) => r.urgency === "overdue" || r.urgency === "due_today"
      ),
    [snapshot.reviews, todayKey]
  );

  const readiness = useMemo(
    () =>
      computeReadinessIndex({
        disciplines: snapshot.disciplines,
        topics: snapshot.topics,
        evaluations: snapshot.evaluations,
        fullMockExams: snapshot.fullMockExams,
        reviews: snapshot.reviews,
        sessions: snapshot.sessions,
        preferences: snapshot.preferences,
        targetReadinessScore: snapshot.profile.target_readiness_score,
        timezone: tz,
        todayDateKey: todayKey,
      }),
    [snapshot, tz, todayKey]
  );

  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );
  const topicMap = useMemo(
    () => new Map(snapshot.topics.map((t) => [t.id, t])),
    [snapshot.topics]
  );
  const materialMap = useMemo(
    () => new Map(snapshot.materials.map((m) => [m.id, m])),
    [snapshot.materials]
  );

  const creditBalance = useMemo(
    () => computeCreditBalance(snapshot.creditMovements),
    [snapshot.creditMovements]
  );

  const examDaysRemaining = useMemo(() => {
    if (!snapshot.profile.exam_date) return null;
    return diffDaysDateKeys(todayKey, snapshot.profile.exam_date);
  }, [snapshot.profile.exam_date, todayKey]);

  const dailyMission = useMemo(
    () =>
      getDailyMissionStatus({
        dateKey: todayKey,
        timezone: tz,
        planRows: snapshot.dailyStudyPlan,
        mockExams: snapshot.mockExams,
      }),
    [todayKey, tz, snapshot.dailyStudyPlan, snapshot.mockExams]
  );

  async function handleGenerateToday() {
    setBusy(true);
    setFeedback(null);
    const res = await generateScheduleAction({ startDateKey: todayKey, daysCount: 1 });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao gerar cronograma." });
    } else {
      setFeedback({
        kind: "success",
        message: `${res.data?.count ?? 0} blocos gerados para hoje. ${res.data?.summary ?? ""}`,
      });
    }
  }

  async function handleStartActivity(act: ScheduleActivity) {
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
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Falha ao iniciar." });
  }

  async function handleStartBreak() {
    setBusy(true);
    setFeedback(null);
    const res = await startSessionAction({
      activityId: nextBreak?.id ?? null,
      sessionType: "break",
      plannedMinutes: nextBreak?.planned_minutes ?? snapshot.preferences.short_break_minutes,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Falha ao iniciar pausa." });
  }

  async function handleStatusChange(
    activityId: string,
    status: ScheduleActivity["status"]
  ) {
    setBusy(true);
    const res = await updateActivityStatusAction({ activityId, status });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Falha ao atualizar." });
  }

  async function handleConfirmDeleteActivity() {
    if (!deletingActivity) return;
    setBusy(true);
    const res = await deleteActivityAction(deletingActivity.id);
    setBusy(false);
    setDeletingActivity(null);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Falha ao excluir atividade." });
    } else {
      setFeedback({ kind: "success", message: "Atividade excluída do cronograma." });
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Ações Rápidas */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Painel Operacional do Dia
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Objetivo: {snapshot.profile.goal_description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {nextActivity && !openSession && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStartActivity(nextActivity)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              Começar próxima atividade
            </button>
          )}
          {!openSession && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setFreeModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/20 px-3 py-2 text-xs font-medium text-blue-200 hover:bg-blue-600/30"
            >
              <Play className="h-3.5 w-3.5" />
              Sessão livre
            </button>
          )}
          {!openSession && (
            <button
              type="button"
              disabled={busy}
              onClick={handleStartBreak}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              <Coffee className="h-3.5 w-3.5" />
              Iniciar pausa
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={handleGenerateToday}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            {todayActivities.length > 0 ? "Reorganizar restante do dia" : "Gerar cronograma de hoje"}
          </button>
          <Link
            href="/simulados"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <Target className="h-3.5 w-3.5 text-amber-300" />
            Registrar Aero Simulados
          </Link>
        </div>
      </div>

      {/* Missão Obrigatória do Dia — Guia Semanal PPA */}
      <Card className="border-cyan-500/30 bg-gradient-to-r from-[#0c1528] to-[#09101f]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="cyan">{dailyMission.rule.weekday_label} • Guia PPA</Badge>
              {dailyMission.matchingExamCompleted ? (
                <Badge tone="green">
                  Simulado diário concluído ({dailyMission.latestTodayScore?.toFixed(0)}%)
                </Badge>
              ) : (
                <Badge tone="amber">Simulado diário obrigatório pendente</Badge>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              {dailyMission.rule.focus_title}
            </h2>
            <p className="text-xs text-slate-300">{dailyMission.rule.description}</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href={
                dailyMission.rule.subject_code
                  ? `/aulas?materia=${dailyMission.rule.subject_code}`
                  : "/aulas"
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Aulas de Hoje
            </Link>
            <Link
              href="/aulas?aba=formulas"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Calculator className="h-3.5 w-3.5 text-cyan-300" />
              Fórmulas / CR-3
            </Link>
            <Link
              href={
                dailyMission.rule.subject_code
                  ? `/simulados?materia=${dailyMission.rule.subject_code}`
                  : "/simulados"
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Target className="h-3.5 w-3.5" />
              Fazer Simulado do Dia
            </Link>
          </div>
        </div>
      </Card>

      {/* Flight Deck: Panorama da Banca, Créditos e Próxima Missão */}
      <div className="rounded-xl border border-blue-500/30 bg-gradient-to-r from-[#0c162b] via-[#0c1322] to-[#0a1628] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge tone="cyan">
              {examDaysRemaining !== null
                ? examDaysRemaining >= 0
                  ? `Prova em ${examDaysRemaining} dia(s) (${formatDateBR(snapshot.profile.exam_date!, tz)})`
                  : `Data da prova (${formatDateBR(snapshot.profile.exam_date!, tz)}) passou`
                : `Horizonte: > ${snapshot.profile.initial_horizon_days} dias (data da prova não definida)`}
            </Badge>
            <Badge tone="neutral">Banca ANAC: 5 matérias × 20q • Mín. 70%</Badge>
            <Link href="/simulados">
              <Badge tone={creditBalance > 0 ? "green" : "amber"}>
                Aero Simulados: {creditBalance} crédito(s)
              </Badge>
            </Link>
          </div>
          <p className="text-xs text-slate-300">
            {nextActivity
              ? `Próxima missão: ${nextActivity.title} (${formatTime24h(nextActivity.start_time, tz)} • ${nextActivity.planned_minutes} min)`
              : priorities[0]
              ? `Foco principal recomendado agora: ${priorities[0].name} (${priorities[0].reasons[0] ?? "prioridade adaptativa"}).`
              : "Pronto para iniciar."}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#070b14]/80 px-3 py-1.5 text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Progresso do dia
            </div>
            <div className="font-mono font-semibold text-white">
              {studyActivities.length > 0
                ? `${Math.round((completedCount / studyActivities.length) * 100)}% (${completedCount}/${studyActivities.length})`
                : "Sem plano"}
            </div>
          </div>
        </div>
      </div>

      {/* Resumo Diário — Pausas e estudo efetivo estritamente separados */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <div className="text-xs text-slate-400">Tempo reservado planejado hoje</div>
          <div className="mt-1 text-2xl font-bold font-mono text-white">
            {formatDurationMinutes(totalPlannedReservedMin)}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Estudo: {formatDurationMinutes(totalPlannedStudyMin)} • Pausas:{" "}
            {formatDurationMinutes(totalPlannedBreakMin)}
          </p>
        </Card>

        <Card>
          <div className="text-xs text-slate-400">Estudo efetivo realizado hoje</div>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-300">
            {formatDurationMinutes(effectiveStudyCompletedMin)}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Pausas realizadas: <span className="text-cyan-300">{formatDurationMinutes(breakCompletedMin)}</span> (não somadas)
          </p>
        </Card>

        <Card>
          <div className="text-xs text-slate-400">Restante na disponibilidade diária</div>
          <div className="mt-1 text-2xl font-bold font-mono text-cyan-300">
            {formatDurationMinutes(remainingDailyMin)}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {completedCount} concluída(s) • {pendingCount} pendente(s) ({studyActivities.length} de estudo)
          </p>
        </Card>

        <Card>
          <div className="text-xs text-slate-400">Índice de Prontidão (interno)</div>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-100">
            {readiness.score !== null ? `${readiness.score.toFixed(1)}/100` : "Aguardando dados"}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {readiness.hasMinimumData
              ? `Confiança ${readiness.confidence} • ${readiness.band?.label ?? ""}`
              : "Mínimo: 3 aval./matéria + 2 simulados completos"}
          </p>
        </Card>
      </div>

      {/* Próxima ação e Revisões */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Cronograma de Hoje ({todayActivities.length} blocos)
              </h2>
              <p className="text-xs text-slate-400">
                Ordem cronológica • Fuso {tz} • Horário 24h
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditorState({ mode: "create", activity: null })}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" /> Nova tarefa
              </button>
              <Link
                href="/cronograma"
                className="text-xs text-cyan-300 hover:underline inline-flex items-center gap-1"
              >
                Ver semana completa <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {todayActivities.length === 0 ? (
            <EmptyState
              title="Nenhuma atividade gerada para hoje"
              description="Clique em 'Gerar cronograma de hoje' ou adicione tarefas manualmente no seu horário."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleGenerateToday}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Gerar cronograma de hoje
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorState({ mode: "create", activity: null })}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Adicionar tarefa manual
                  </button>
                </div>
              }
            />
          ) : (
            <div className="space-y-3">
              {todayActivities.map((act) => {
                const disc = act.discipline_id ? discMap.get(act.discipline_id) : null;
                const topic = act.topic_id ? topicMap.get(act.topic_id) : null;
                const material = act.material_id ? materialMap.get(act.material_id) : null;
                const badge = STATUS_BADGE[act.status];
                const isBreak = act.activity_type === "break";

                return (
                  <div
                    key={act.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isBreak
                        ? "border-cyan-500/25 bg-cyan-950/15"
                        : act.status === "completed"
                        ? "border-emerald-500/30 bg-emerald-950/15"
                        : "border-slate-800 bg-[#080e1b]"
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-cyan-300">
                            {formatTime24h(act.start_time, tz)} – {formatTime24h(act.end_time, tz)}
                          </span>
                          <Badge tone={isBreak ? "cyan" : "blue"}>
                            {ACTIVITY_TYPE_LABELS[act.activity_type] ?? act.activity_type}
                          </Badge>
                          <Badge tone={badge.tone}>{badge.label}</Badge>
                          <span className="text-slate-400 font-mono">
                            {act.planned_minutes} min
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-white">{act.title}</div>
                        {disc && (
                          <div className="text-xs text-slate-300">
                            {disc.name}
                            {topic ? ` • ${topic.title}` : ""}
                          </div>
                        )}
                        {act.objective_instruction && (
                          <p className="text-xs text-slate-400">{act.objective_instruction}</p>
                        )}
                        {act.priority_reason && (
                          <p className="text-[11px] text-slate-500">
                            Motivo: {act.priority_reason}
                          </p>
                        )}
                        {material && (
                          <p className="text-[11px] text-cyan-300">
                            Material associado: {material.title}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        {act.status !== "completed" && act.status !== "cancelled" && (
                          <>
                            {!openSession && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleStartActivity(act)}
                                className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                              >
                                <Play className="h-3 w-3" />
                                Iniciar
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatusChange(act.id, "completed")}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/25"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Concluir
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatusChange(act.id, "skipped")}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-800"
                            >
                              <SkipForward className="h-3 w-3" />
                              Ignorar
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setEditorState({ mode: "edit", activity: act })}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                          title="Editar ou reagendar atividade"
                        >
                          <Pencil className="h-3 w-3" />
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setDeletingActivity(act)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15"
                          title="Excluir atividade"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Coluna Lateral: Prioridades adaptativas + Revisões devidas */}
        <div className="space-y-4">
          <Card>
            <h2 className="text-sm font-semibold text-white mb-1">
              Prioridades Calculadas Hoje
            </h2>
            <p className="text-xs text-slate-400 mb-3">
              Fórmula transparente (30/25/15/15/10/5), teto de {snapshot.preferences.max_subject_share_percent}% por disciplina.
            </p>
            <div className="space-y-2.5">
              {priorities.map((p) => (
                <div
                  key={p.disciplineId}
                  className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-100">
                      {p.code} — {p.name}
                    </span>
                    <span className="font-mono text-cyan-300">
                      {p.targetSharePercent.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${Math.min(100, p.score)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {p.reasons[0] ?? "Equilíbrio semanal"}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-amber-300" />
                Revisões Vencidas / Hoje
              </h2>
              <Link href="/revisoes" className="text-xs text-cyan-300 hover:underline">
                Gerenciar
              </Link>
            </div>
            {dueReviews.length === 0 ? (
              <p className="text-xs text-slate-400">
                Nenhuma revisão vencida no momento. Novas revisões serão agendadas automaticamente após concluir sessões de estudo.
              </p>
            ) : (
              <ul className="space-y-2">
                {dueReviews.slice(0, 5).map((r) => {
                  const topic = topicMap.get(r.topic_id);
                  return (
                    <li
                      key={r.id}
                      className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-amber-200">
                          {topic?.title ?? "Assunto"}
                        </span>
                        <Badge tone={r.urgency === "overdue" ? "red" : "amber"}>
                          {r.urgency === "overdue" ? "Vencida" : "Hoje"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{r.reason}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-white mb-2">
              Sessões Registradas Hoje ({todaySessions.length})
            </h2>
            {todaySessions.length === 0 ? (
              <p className="text-xs text-slate-400">
                Nenhuma sessão iniciada no temporizador hoje ainda.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {todaySessions.map((s) => {
                  const effMin = Math.round(
                    (s.accumulated_effective_seconds + s.manual_adjustment_seconds) / 60
                  );
                  const pauseMin = Math.round(s.accumulated_pause_seconds / 60);
                  return (
                    <li
                      key={s.id}
                      className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-medium text-slate-100">
                          {ACTIVITY_TYPE_LABELS[s.session_type] ?? s.session_type}
                          {s.discipline_id ? ` • ${discMap.get(s.discipline_id)?.code ?? ""}` : ""}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {formatTime24h(s.started_at, tz)} • Efetivo: {effMin}m • Pausa: {pauseMin}m
                        </div>
                      </div>
                      {!s.is_break && s.status === "completed" && (
                        <button
                          type="button"
                          onClick={() => setAdjustSession(s)}
                          className="rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                        >
                          Ajustar
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <ActivityEditorModal
        open={Boolean(editorState)}
        mode={editorState?.mode ?? "create"}
        activity={editorState?.activity ?? null}
        initialDateKey={todayKey}
        snapshot={snapshot}
        onClose={() => setEditorState(null)}
        onSaved={(message) => setFeedback({ kind: "success", message })}
      />

      <ConfirmModal
        open={Boolean(deletingActivity)}
        title="Excluir atividade"
        description={
          deletingActivity
            ? `Tem certeza que deseja excluir "${deletingActivity.title}" do cronograma de hoje?`
            : ""
        }
        confirmLabel="Excluir atividade"
        danger
        busy={busy}
        onCancel={() => setDeletingActivity(null)}
        onConfirm={handleConfirmDeleteActivity}
      />

      {freeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const res = await startSessionAction({
                disciplineId: freeDiscId || null,
                sessionType: freeType,
                plannedMinutes: Math.max(10, Number(freeMinutes)),
              });
              setBusy(false);
              if (!res.ok) {
                setFeedback({ kind: "error", message: res.error ?? "Erro ao iniciar." });
              } else {
                setFreeModalOpen(false);
              }
            }}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-4 text-xs"
          >
            <h3 className="text-base font-semibold text-white">
              Iniciar Sessão Livre de Estudo
            </h3>
            <div>
              <label className="block text-slate-300 mb-1">Disciplina</label>
              <select
                value={freeDiscId}
                onChange={(e) => setFreeDiscId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              >
                {snapshot.disciplines.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Tipo de sessão</label>
                <select
                  value={freeType}
                  onChange={(e) =>
                    setFreeType(e.target.value as ScheduleActivity["activity_type"])
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                >
                  <option value="theory_study">Estudo teórico</option>
                  <option value="reading">Leitura</option>
                  <option value="video_lesson">Vídeo-aula</option>
                  <option value="notes_summary">Anotações</option>
                  <option value="aero_questions">Questões Aero</option>
                  <option value="aero_mock_exam">Simulado Aero</option>
                  <option value="review">Revisão</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Duração alvo (min)</label>
                <input
                  type="number"
                  min={10}
                  max={180}
                  required
                  value={freeMinutes}
                  onChange={(e) => setFreeMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFreeModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-500"
                >
                  Iniciar agora
                </button>
              </div>
          </form>
        </div>
      )}

      {adjustSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const res = await adjustSessionDurationAction({
                sessionId: adjustSession.id,
                deltaMinutes: Number(adjustDelta),
                reason: adjustReason,
              });
              setBusy(false);
              if (!res.ok) {
                setFeedback({ kind: "error", message: res.error ?? "Erro ao ajustar." });
              } else {
                setAdjustSession(null);
                setAdjustReason("");
                setFeedback({ kind: "success", message: "Ajuste manual registrado em auditoria." });
              }
            }}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-4 text-xs"
          >
            <h3 className="text-base font-semibold text-white">
              Ajustar Duração da Sessão ({ACTIVITY_TYPE_LABELS[adjustSession.session_type]})
            </h3>
            <div>
              <label className="block text-slate-300 mb-1">Diferença em minutos (+ ou -)</label>
              <input
                type="number"
                required
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Motivo do ajuste</label>
              <input
                type="text"
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="Ex: Correção de 10 minutos estudados offline"
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustSession(null)}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-500"
              >
                Salvar ajuste
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
