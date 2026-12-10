"use client";

import React, { useMemo, useState } from "react";
import { CalendarPlus, RefreshCw, Sparkles } from "lucide-react";
import {
  generateScheduleAction,
  skipMultipleActivitiesAction,
} from "@/app/actions/schedule-timer-actions";
import { ACTIVITY_STATUS_LABELS } from "@/lib/labels";
import { generateWeeklyAdaptationAction } from "@/app/actions/evaluations-reviews-actions";
import {
  computeDisciplinePriorities,
  getWeekBounds,
} from "@/domain/schedule-engine";
import {
  addDaysToDateKey,
  formatDateBR,
  formatDurationMinutes,
  formatTime24h,
  toDateKeyInTimezone,
} from "@/lib/timezone";
import { Badge, Card, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";

export function ScheduleClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = useMemo(() => toDateKeyInTimezone(new Date(), tz), [tz]);
  const { weekStart, weekEnd } = getWeekBounds(todayKey, tz);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);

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
      snapshot.activities.filter(
        (a) => a.activity_date >= weekStart && a.activity_date <= addDaysToDateKey(weekStart, 6)
      ),
    [snapshot.activities, weekStart]
  );

  const groupedByDate = useMemo(() => {
    const map = new Map<string, typeof weekActivities>();
    for (let i = 0; i < 7; i++) {
      const k = addDaysToDateKey(weekStart, i);
      map.set(k, []);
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

  const latestAdaptation = snapshot.weeklyAdaptations[0] ?? null;
  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );

  async function handleGenerate(daysCount: number) {
    setBusy(true);
    setFeedback(null);
    const res = await generateScheduleAction({ startDateKey: todayKey, daysCount });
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Motor Inteligente de Cronograma
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Semana de {formatDateBR(weekStart, tz)} a {formatDateBR(weekEnd, tz)} • Pesos configuráveis e auditáveis
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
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
            Gerar próximos 7 dias
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleWeeklyAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Gerar análise semanal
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

      {overduePending.length > 0 && (
        <Card className="border-amber-500/40 bg-amber-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-amber-200">
                {overduePending.length} atividade(s) pendente(s) de dias anteriores
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Para evitar carga diária impossível, atividades atrasadas não são empilhadas automaticamente no dia seguinte. Você pode descartá-las ou regenerar o plano.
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

      {/* Grade semanal */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {groupedByDate.map(([dateKey, items]) => {
          const studyMin = items
            .filter((i) => i.activity_type !== "break")
            .reduce((s, i) => s + i.planned_minutes, 0);
          const breakMin = items
            .filter((i) => i.activity_type === "break")
            .reduce((s, i) => s + i.planned_minutes, 0);

          return (
            <Card key={dateKey}>
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {formatDateBR(dateKey, tz)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Estudo: {formatDurationMinutes(studyMin)} • Pausas:{" "}
                    {formatDurationMinutes(breakMin)}
                  </div>
                </div>
                {dateKey === todayKey && <Badge tone="cyan">Hoje</Badge>}
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-500">Sem blocos planejados para este dia.</p>
              ) : (
                <ul className="space-y-2">
                  {items.map((act) => (
                    <li
                      key={act.id}
                      className={`rounded-lg border p-2 text-xs ${
                        act.activity_type === "break"
                          ? "border-cyan-500/20 bg-cyan-950/10 text-cyan-200"
                          : "border-slate-800 bg-[#080e1b]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-cyan-300">
                          {formatTime24h(act.start_time, tz)}–{formatTime24h(act.end_time, tz)}
                        </span>
                        <Badge
                          tone={
                            act.status === "completed"
                              ? "green"
                              : act.status === "skipped" || act.status === "rescheduled"
                              ? "amber"
                              : "neutral"
                          }
                        >
                          {ACTIVITY_STATUS_LABELS[act.status] ?? act.status}
                        </Badge>
                      </div>
                      <div className="mt-1 font-medium text-slate-100">{act.title}</div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      {/* Análise semanal */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-2">
          Adaptação Semanal Consolidada
        </h2>
        {!latestAdaptation ? (
          <EmptyState
            title="Nenhuma análise semanal gerada ainda"
            description="Clique em 'Gerar análise semanal' para calcular cumprimento, evolução por disciplina, assuntos com mais erros e ajustes sugeridos."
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
    </div>
  );
}
