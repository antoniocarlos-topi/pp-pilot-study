"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Square,
  XCircle,
} from "lucide-react";
import {
  adjustSessionDurationAction,
  cancelSessionAction,
  completeSessionAction,
  pauseSessionAction,
  resetSessionAction,
  resumeSessionAction,
  startSessionAction,
} from "@/app/actions/schedule-timer-actions";
import { computeTimerSnapshot } from "@/domain/timer-engine";
import { formatClockSeconds } from "@/lib/timezone";
import { Badge, ConfirmModal, StatusBanner } from "@/components/ui/primitives";
import type {
  Discipline,
  ScheduleActivity,
  SessionEvent,
  StudyPreferences,
  StudySession,
} from "@/types/domain";

const SESSION_TYPE_LABELS: Record<string, string> = {
  theory_study: "Estudo teórico",
  reading: "Leitura",
  video_lesson: "Vídeo-aula",
  notes_summary: "Anotações / resumo",
  aero_questions: "Questões Aero Simulados",
  aero_mock_exam: "Simulado Aero Simulados",
  review: "Revisão",
  break: "Pausa",
};

export function PersistentTimerBar({
  openSession,
  openSessionEvents,
  preferences,
  disciplines,
  nextActivity,
}: {
  openSession: StudySession | null;
  openSessionEvents: SessionEvent[];
  preferences: StudyPreferences;
  disciplines: Discipline[];
  nextActivity: ScheduleActivity | null;
}) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);
  const [completionPrompt, setCompletionPrompt] = useState<{
    endedBreak: boolean;
    message: string;
  } | null>(null);
  const [confirmMode, setConfirmMode] = useState<"reset" | "cancel" | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustDeltaMin, setAdjustDeltaMin] = useState("5");
  const [adjustReason, setAdjustReason] = useState("");

  useEffect(() => {
    if (!openSession) return;
    const immediate = setTimeout(() => setNowMs(Date.now()), 0);
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearTimeout(immediate);
      clearInterval(id);
    };
  }, [openSession]);

  const snapshot = useMemo(() => {
    if (!openSession) return null;
    return computeTimerSnapshot(openSession, nowMs, openSessionEvents);
  }, [openSession, nowMs, openSessionEvents]);

  const disciplineName = useMemo(() => {
    if (!openSession?.discipline_id) return null;
    return disciplines.find((d) => d.id === openSession.discipline_id)?.name ?? null;
  }, [openSession, disciplines]);

  if (!openSession && !completionPrompt) {
    return null;
  }

  async function handlePause() {
    if (!openSession) return;
    setBusy(true);
    setFeedback(null);
    const res = await pauseSessionAction(openSession.id);
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Falha ao pausar." });
  }

  async function handleResume() {
    if (!openSession) return;
    setBusy(true);
    setFeedback(null);
    const res = await resumeSessionAction(openSession.id);
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Falha ao retomar." });
  }

  async function handleComplete() {
    if (!openSession) return;
    setBusy(true);
    setFeedback(null);
    const wasBreak = openSession.is_break;
    const res = await completeSessionAction(openSession.id);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Falha ao encerrar." });
      return;
    }
    setCompletionPrompt({
      endedBreak: wasBreak,
      message: wasBreak
        ? "Pausa concluída. Deseja iniciar a próxima atividade de estudo?"
        : "Sessão salva no banco de dados! Tempo efetivo contabilizado sem incluir pausas.",
    });
  }

  async function handleStartBreak(minutes: number) {
    setBusy(true);
    const res = await startSessionAction({
      sessionType: "break",
      plannedMinutes: minutes,
    });
    setBusy(false);
    if (res.ok) {
      setCompletionPrompt(null);
    } else {
      setFeedback({ kind: "error", message: res.error ?? "Falha ao iniciar pausa." });
    }
  }

  async function handleStartNextActivity() {
    if (!nextActivity) return;
    setBusy(true);
    const res = await startSessionAction({
      activityId: nextActivity.id,
      disciplineId: nextActivity.discipline_id,
      topicId: nextActivity.topic_id,
      sessionType: nextActivity.activity_type,
      plannedMinutes: nextActivity.planned_minutes,
    });
    setBusy(false);
    if (res.ok) {
      setCompletionPrompt(null);
    } else {
      setFeedback({ kind: "error", message: res.error ?? "Falha ao iniciar atividade." });
    }
  }

  async function handleConfirmResetOrCancel() {
    if (!openSession || !confirmMode) return;
    setBusy(true);
    const res =
      confirmMode === "reset"
        ? await resetSessionAction(openSession.id)
        : await cancelSessionAction(openSession.id, "Cancelada pelo estudante");
    setBusy(false);
    setConfirmMode(null);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro na operação." });
    } else {
      setFeedback({
        kind: "info",
        message:
          confirmMode === "reset"
            ? "Sessão reiniciada com registro de evento."
            : "Sessão cancelada e preservada no histórico.",
      });
    }
  }

  async function handleAdjustSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!openSession) return;
    setBusy(true);
    const res = await adjustSessionDurationAction({
      sessionId: openSession.id,
      deltaMinutes: Number(adjustDeltaMin),
      reason: adjustReason,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao ajustar duração." });
    } else {
      setAdjustOpen(false);
      setAdjustReason("");
      setFeedback({ kind: "info", message: "Ajuste manual auditado aplicado à sessão." });
    }
  }

  return (
    <div className="mb-5 space-y-2.5">
      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {completionPrompt && !openSession && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <BellRing className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-200">
                {completionPrompt.message}
              </p>
              {nextActivity && (
                <p className="text-xs text-slate-300 mt-1">
                  Próxima atividade: <span className="font-medium">{nextActivity.title}</span> (
                  {nextActivity.planned_minutes} min)
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {!completionPrompt.endedBreak && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleStartBreak(preferences.short_break_minutes)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
              >
                <Coffee className="h-3.5 w-3.5" />
                Iniciar pausa ({preferences.short_break_minutes} min)
              </button>
            )}
            {nextActivity && (
              <button
                type="button"
                disabled={busy}
                onClick={handleStartNextActivity}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                <Play className="h-3.5 w-3.5" />
                Iniciar próxima atividade
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompletionPrompt(null)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {openSession && snapshot && (
        <div
          className={`rounded-xl border p-4 transition-colors ${
            snapshot.isOvertime
              ? "border-amber-500/60 bg-amber-950/30"
              : snapshot.isBreak
              ? "border-cyan-500/40 bg-cyan-950/25"
              : "border-blue-500/40 bg-[#0d172a]"
          }`}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={snapshot.isBreak ? "cyan" : "blue"}>
                  {SESSION_TYPE_LABELS[openSession.session_type] ?? openSession.session_type}
                </Badge>
                <Badge tone={snapshot.status === "running" ? "green" : "amber"}>
                  {snapshot.status === "running" ? "Em andamento" : "Pausada"}
                </Badge>
                {snapshot.isOvertime && (
                  <Badge tone="amber">Tempo planejado atingido</Badge>
                )}
              </div>
              <p className="text-sm font-medium text-slate-100">
                {disciplineName
                  ? `${disciplineName}`
                  : snapshot.isBreak
                  ? "Intervalo programado (não entra no estudo efetivo)"
                  : "Sessão livre de preparação"}
              </p>
              <p className="text-xs text-slate-400">
                Persistido por timestamps — restaurado automaticamente ao recarregar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-[#080e1a] border border-slate-800 px-3 py-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Restante
                  </div>
                  <div className="font-mono text-base sm:text-lg font-semibold text-slate-100">
                    {formatClockSeconds(snapshot.remainingSeconds)}
                  </div>
                </div>
                <div className="rounded-lg bg-[#080e1a] border border-slate-800 px-3 py-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Estudo efetivo
                  </div>
                  <div className="font-mono text-base sm:text-lg font-semibold text-emerald-300">
                    {formatClockSeconds(snapshot.effectiveSeconds)}
                  </div>
                </div>
                <div className="rounded-lg bg-[#080e1a] border border-slate-800 px-3 py-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Pausas
                  </div>
                  <div className="font-mono text-base sm:text-lg font-semibold text-cyan-300">
                    {formatClockSeconds(snapshot.pauseSeconds)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {snapshot.status === "running" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handlePause}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
                  >
                    <Pause className="h-3.5 w-3.5" />
                    Pausar
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleResume}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Continuar
                  </button>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleComplete}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  <Square className="h-3.5 w-3.5" />
                  Finalizar
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmMode("reset")}
                  title="Reiniciar sessão"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reiniciar
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setAdjustOpen(true)}
                  title="Ajuste manual auditado de tempo"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Ajustar
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmMode("cancel")}
                  title="Cancelar sessão"
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmMode !== null}
        title={confirmMode === "reset" ? "Reiniciar temporizador?" : "Cancelar sessão atual?"}
        description={
          confirmMode === "reset"
            ? "O tempo acumulado desta sessão será zerado e um evento de reinício ficará registrado."
            : "A sessão será encerrada como cancelada sem contabilizar conclusão na atividade."
        }
        confirmLabel={confirmMode === "reset" ? "Reiniciar" : "Cancelar sessão"}
        danger
        busy={busy}
        onConfirm={handleConfirmResetOrCancel}
        onCancel={() => setConfirmMode(null)}
      />

      {adjustOpen && openSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleAdjustSubmit}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-4 text-xs"
          >
            <h3 className="text-base font-semibold text-white">
              Ajuste Manual Auditado da Sessão
            </h3>
            <p className="text-slate-400">
              Use valores positivos para somar minutos efetivos ou negativos para descontar distrações. O motivo fica registrado no histórico.
            </p>
            <div>
              <label className="block text-slate-300 mb-1">Diferença em minutos (ex: +10 ou -5)</label>
              <input
                type="number"
                required
                value={adjustDeltaMin}
                onChange={(e) => setAdjustDeltaMin(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Motivo obrigatório</label>
              <input
                type="text"
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="Ex: Esqueci de retomar após leitura no livro"
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustOpen(false)}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-500"
              >
                Aplicar ajuste
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
