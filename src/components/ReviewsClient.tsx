"use client";

import React, { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Play, Plus, RefreshCw, XCircle } from "lucide-react";
import { startSessionAction } from "@/app/actions/schedule-timer-actions";
import {
  completeReviewAction,
  createReviewAction,
  rescheduleOrCancelReviewAction,
} from "@/app/actions/evaluations-reviews-actions";
import { prioritizeReviews } from "@/domain/review-engine";
import { addDaysToDateKey, formatDateBR, formatDateTimeBR, toDateKeyInTimezone } from "@/lib/timezone";
import { Badge, Card, ConfirmModal, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { ReviewItem } from "@/types/domain";

export function ReviewsClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = toDateKeyInTimezone(new Date(), tz);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const [newDiscId, setNewDiscId] = useState(snapshot.disciplines[0]?.id ?? "");
  const [newTopicId, setNewTopicId] = useState("");
  const [newDate, setNewDate] = useState(addDaysToDateKey(todayKey, 1));
  const [newReason, setNewReason] = useState("Revisão direcionada por dificuldade");

  const [completing, setCompleting] = useState<ReviewItem | null>(null);
  const [accInput, setAccInput] = useState("");
  const [qCountInput, setQCountInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [cancellingReviewId, setCancellingReviewId] = useState<string | null>(null);

  const activeQueue = useMemo(
    () => prioritizeReviews(snapshot.reviews, todayKey),
    [snapshot.reviews, todayKey]
  );
  const hasOpenSession = snapshot.sessions.some(
    (s) => s.status === "running" || s.status === "paused"
  );

  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );
  const topicMap = useMemo(
    () => new Map(snapshot.topics.map((t) => [t.id, t])),
    [snapshot.topics]
  );

  const topicsForDisc = useMemo(
    () => snapshot.topics.filter((t) => t.discipline_id === newDiscId && !t.archived_at),
    [snapshot.topics, newDiscId]
  );

  async function handleCreateReview(e: React.FormEvent) {
    e.preventDefault();
    const targetTopic = newTopicId || topicsForDisc[0]?.id;
    if (!targetTopic) return;
    setBusy(true);
    const res = await createReviewAction({
      discipline_id: newDiscId,
      topic_id: targetTopic,
      scheduled_for: newDate,
      interval_days: snapshot.preferences.review_intervals_days[0] ?? 1,
      reason: newReason,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else setFeedback({ kind: "success", message: "Revisão agendada e registrada no histórico." });
  }

  async function handleCompleteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!completing) return;
    if (accInput !== "") {
      const acc = Number(accInput);
      const qCount = Number(qCountInput);
      if (!Number.isFinite(acc) || acc < 0 || acc > 100) {
        setFeedback({ kind: "error", message: "Aproveitamento deve estar entre 0% e 100%." });
        return;
      }
      if (qCountInput === "" || !Number.isFinite(qCount) || qCount <= 0) {
        setFeedback({
          kind: "error",
          message: "Informe a quantidade de questões (> 0) ao registrar aproveitamento.",
        });
        return;
      }
    }
    setBusy(true);
    const res = await completeReviewAction({
      reviewId: completing.id,
      accuracyPercentage: accInput !== "" ? Number(accInput) : null,
      questionsCount: qCountInput !== "" ? Number(qCountInput) : null,
      notes: notesInput || undefined,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro" });
    } else {
      setCompleting(null);
      setAccInput("");
      setQCountInput("");
      setNotesInput("");
      setFeedback({
        kind: "success",
        message: "Revisão concluída! Próximo intervalo recalculado conforme evidência.",
      });
    }
  }

  async function handleReviewAction(
    reviewId: string,
    action: "rescheduled" | "cancelled",
    newDate?: string,
    notes?: string
  ) {
    setBusy(true);
    setFeedback(null);
    const res = await rescheduleOrCancelReviewAction({
      reviewId,
      action,
      newDate,
      notes,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao atualizar revisão." });
    } else {
      setFeedback({
        kind: "success",
        message:
          action === "rescheduled"
            ? "Revisão reagendada e registrada no histórico."
            : "Revisão cancelada mantendo o histórico.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">
          Revisões Espaçadas e Direcionadas
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Intervalos configurados: {snapshot.preferences.review_intervals_days.join(", ")} dias (adaptados pelo resultado e tamanho da amostra).
        </p>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Agendar revisão manual */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">
          Agendar Revisão Direcionada
        </h2>
        <form onSubmit={handleCreateReview} className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
          <select
            value={newDiscId}
            onChange={(e) => {
              setNewDiscId(e.target.value);
              setNewTopicId("");
            }}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
          >
            {snapshot.disciplines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>

          <select
            value={newTopicId || topicsForDisc[0]?.id || ""}
            onChange={(e) => setNewTopicId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
          >
            {topicsForDisc.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <input
            type="date"
            required
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
          />

          <input
            type="text"
            required
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            placeholder="Motivo da revisão"
            className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
          />

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" /> Agendar
          </button>
        </form>
      </Card>

      {/* Fila de revisões */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-cyan-300" />
          Revisões Programadas ({activeQueue.length})
        </h2>

        {activeQueue.length === 0 ? (
          <EmptyState
            title="Nenhuma revisão pendente"
            description="Conclua uma sessão de estudo ou agende uma revisão direcionada acima para iniciar o ciclo espaçado."
          />
        ) : (
          <div className="space-y-3">
            {activeQueue.map((r) => {
              const disc = discMap.get(r.discipline_id);
              const topic = topicMap.get(r.topic_id);
              return (
                <div
                  key={r.id}
                  className="rounded-xl border border-slate-800 bg-[#080e1b] p-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge
                        tone={
                          r.urgency === "overdue"
                            ? "red"
                            : r.urgency === "due_today"
                            ? "amber"
                            : "cyan"
                        }
                      >
                        {r.urgency === "overdue"
                          ? "Vencida"
                          : r.urgency === "due_today"
                          ? "Para hoje"
                          : "Programada"}
                      </Badge>
                      <span className="font-mono text-slate-300">
                        {formatDateBR(r.scheduled_for, tz)}
                      </span>
                      <span className="text-slate-400">Intervalo: {r.interval_days}d</span>
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {disc?.code} • {topic?.title ?? "Assunto"}
                    </div>
                    <p className="text-xs text-slate-400">{r.reason}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!hasOpenSession && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          const res = await startSessionAction({
                            disciplineId: r.discipline_id,
                            topicId: r.topic_id,
                            sessionType: "review",
                            plannedMinutes: snapshot.preferences.session_minutes,
                          });
                          setBusy(false);
                          if (!res.ok) {
                            setFeedback({ kind: "error", message: res.error ?? "Erro ao iniciar." });
                          } else {
                            setFeedback({
                              kind: "success",
                              message: "Temporizador de revisão iniciado!",
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                      >
                        <Play className="h-3.5 w-3.5" /> Cronometrar
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setCompleting(r)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Concluir
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleReviewAction(
                          r.id,
                          "rescheduled",
                          addDaysToDateKey(r.scheduled_for, 1),
                          "Adiada em 1 dia"
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      <CalendarClock className="h-3.5 w-3.5" /> +1 dia
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setCancellingReviewId(r.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancelar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Histórico */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">
          Histórico de Revisões e Ajustes ({snapshot.reviewHistory.length})
        </h2>
        {snapshot.reviewHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhuma movimentação no histórico ainda.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
            {snapshot.reviewHistory.map((h) => (
              <div
                key={h.id}
                className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-slate-100">
                    {topicMap.get(h.topic_id)?.title ?? "Assunto"}
                  </span>{" "}
                  <span className="text-cyan-300">({h.action})</span>
                  {h.notes && <p className="text-slate-400 text-[11px]">{h.notes}</p>}
                </div>
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  {formatDateTimeBR(h.created_at, tz)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal de conclusão */}
      {completing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleCompleteSubmit}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-4 text-xs"
          >
            <h3 className="text-base font-semibold text-white">
              Concluir Revisão — {topicMap.get(completing.topic_id)?.title}
            </h3>
            <p className="text-slate-400">
              Se não informar resultado quantitativo, o sistema mantém uma revisão curta de confirmação sem assumir domínio.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Aproveitamento (% opcional)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={accInput}
                  onChange={(e) => setAccInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Qtd. questões (opcional)</label>
                <input
                  type="number"
                  min={0}
                  value={qCountInput}
                  onChange={(e) => setQCountInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Observações</label>
              <input
                type="text"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCompleting(null)}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-500"
              >
                Confirmar conclusão
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancellingReviewId)}
        title="Cancelar revisão agendada?"
        description="A revisão será marcada como cancelada no histórico, sem apagar registros anteriores."
        confirmLabel="Confirmar cancelamento"
        danger
        busy={busy}
        onCancel={() => setCancellingReviewId(null)}
        onConfirm={async () => {
          const targetId = cancellingReviewId;
          setCancellingReviewId(null);
          if (targetId) await handleReviewAction(targetId, "cancelled");
        }}
      />
    </div>
  );
}
