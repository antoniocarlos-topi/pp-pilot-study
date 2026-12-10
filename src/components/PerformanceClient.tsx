"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, BarChart3, Gauge, TrendingDown, TrendingUp } from "lucide-react";
import { aggregateEvaluations } from "@/domain/evaluations-engine";
import { computeReadinessIndex } from "@/domain/readiness-engine";
import {
  addDaysToDateKey,
  formatDateBR,
  formatDurationMinutes,
  toDateKeyInTimezone,
} from "@/lib/timezone";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";

type PeriodFilter = "7d" | "30d" | "month" | "all" | "custom";

export function PerformanceClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = useMemo(() => toDateKeyInTimezone(new Date(), tz), [tz]);

  const [period, setPeriod] = useState<PeriodFilter>("30d");
  const [customStart, setCustomStart] = useState(addDaysToDateKey(todayKey, -30));
  const [customEnd, setCustomEnd] = useState(todayKey);
  const [discFilter, setDiscFilter] = useState<string>("all");
  const [evalTypeFilter, setEvalTypeFilter] = useState<string>("all");

  const dateBounds = useMemo(() => {
    if (period === "7d") return { start: addDaysToDateKey(todayKey, -6), end: todayKey };
    if (period === "30d") return { start: addDaysToDateKey(todayKey, -29), end: todayKey };
    if (period === "month") return { start: `${todayKey.slice(0, 7)}-01`, end: todayKey };
    if (period === "custom") return { start: customStart, end: customEnd };
    return { start: "1970-01-01", end: "2999-12-31" };
  }, [period, todayKey, customStart, customEnd]);

  const filteredEvaluations = useMemo(() => {
    return snapshot.evaluations.filter((e) => {
      if (discFilter !== "all" && e.discipline_id !== discFilter) return false;
      if (evalTypeFilter !== "all" && e.evaluation_type !== evalTypeFilter) return false;
      if (e.is_historical_reference) return period === "all";
      if (!e.occurred_at) return false;
      const key = toDateKeyInTimezone(e.occurred_at, tz);
      return key >= dateBounds.start && key <= dateBounds.end;
    });
  }, [snapshot.evaluations, discFilter, evalTypeFilter, period, dateBounds, tz]);

  const filteredExams = useMemo(() => {
    return snapshot.fullMockExams.filter((ex) => {
      const key = toDateKeyInTimezone(ex.occurred_at, tz);
      return key >= dateBounds.start && key <= dateBounds.end;
    });
  }, [snapshot.fullMockExams, dateBounds, tz]);

  const filteredSessions = useMemo(() => {
    return snapshot.sessions.filter((s) => {
      if (s.is_break || s.status === "cancelled") return false;
      if (discFilter !== "all" && s.discipline_id !== discFilter) return false;
      const key = toDateKeyInTimezone(s.started_at, tz);
      return key >= dateBounds.start && key <= dateBounds.end;
    });
  }, [snapshot.sessions, discFilter, dateBounds, tz]);

  const agg = useMemo(
    () =>
      aggregateEvaluations(
        snapshot.disciplines,
        filteredEvaluations,
        discFilter === "all" &&
          (evalTypeFilter === "all" || evalTypeFilter === "aero_full_exam_section")
          ? filteredExams
          : []
      ),
    [snapshot.disciplines, filteredEvaluations, filteredExams, discFilter, evalTypeFilter]
  );

  // Prontidão sempre considera todo o histórico real persistido do estudante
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

  const studyMinutesByDisc = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredSessions) {
      if (!s.discipline_id) continue;
      const min = Math.round(
        (s.accumulated_effective_seconds + s.manual_adjustment_seconds) / 60
      );
      map.set(s.discipline_id, (map.get(s.discipline_id) ?? 0) + min);
    }
    return map;
  }, [filteredSessions]);

  const totalEffectiveMin = Math.round(
    filteredSessions.reduce(
      (s, x) => s + x.accumulated_effective_seconds + x.manual_adjustment_seconds,
      0
    ) / 60
  );

  const topErrorTopics = useMemo(
    () =>
      snapshot.topics
        .filter((t) => t.total_errors > 0 && !t.archived_at)
        .sort((a, b) => b.total_errors - a.total_errors)
        .slice(0, 6),
    [snapshot.topics]
  );

  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );

  const completedReviewsCount = useMemo(
    () => snapshot.reviews.filter((r) => r.status === "completed").length,
    [snapshot.reviews]
  );
  const pendingReviewsCount = useMemo(
    () =>
      snapshot.reviews.filter(
        (r) => r.status === "pending" || r.status === "rescheduled"
      ).length,
    [snapshot.reviews]
  );

  const monthlyBreakdown = useMemo(() => {
    const valid = filteredEvaluations.filter(
      (e) => !e.is_historical_reference && e.occurred_at
    );
    const byMonth = new Map<string, { c: number; q: number; count: number }>();
    for (const ev of valid) {
      const key = toDateKeyInTimezone(ev.occurred_at!, tz).slice(0, 7); // YYYY-MM
      const cur = byMonth.get(key) ?? { c: 0, q: 0, count: 0 };
      cur.c += ev.correct_answers ?? 0;
      cur.q += ev.total_questions ?? 0;
      cur.count += 1;
      byMonth.set(key, cur);
    }
    return Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ym, v]) => ({
        monthLabel: `${ym.slice(5, 7)}/${ym.slice(0, 4)}`,
        pct: v.q > 0 ? Math.round((v.c / v.q) * 1000) / 10 : 0,
        questions: v.q,
        count: v.count,
      }));
  }, [filteredEvaluations, tz]);

  // Série semanal real para gráfico SVG (sem dados fictícios!)
  const weeklyChartPoints = useMemo(() => {
    const valid = filteredEvaluations
      .filter((e) => !e.is_historical_reference && e.occurred_at)
      .sort(
        (a, b) => new Date(a.occurred_at!).getTime() - new Date(b.occurred_at!).getTime()
      );
    const byDay = new Map<string, { c: number; q: number }>();
    for (const ev of valid) {
      const key = toDateKeyInTimezone(ev.occurred_at!, tz);
      const cur = byDay.get(key) ?? { c: 0, q: 0 };
      cur.c += ev.correct_answers ?? 0;
      cur.q += ev.total_questions ?? 0;
      byDay.set(key, cur);
    }
    return Array.from(byDay.entries()).map(([day, val]) => ({
      day,
      label: formatDateBR(day, tz).slice(0, 5),
      pct: val.q > 0 ? Math.round((val.c / val.q) * 1000) / 10 : 0,
      questions: val.q,
    }));
  }, [filteredEvaluations, tz]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">
          Desempenho, Evolução e Índice de Prontidão
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Indicadores baseados exclusivamente nos registros reais persistidos. Ausência de dados nunca é tratada como zero.
        </p>
      </div>

      {/* Filtros */}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Período</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
              <option value="month">Mês atual</option>
              <option value="all">Todo o histórico (inclui ref.)</option>
              <option value="custom">Período personalizado</option>
            </select>
          </div>
          {period === "custom" && (
            <>
              <div>
                <label className="block text-slate-400 mb-1">Início</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Fim</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-slate-400 mb-1">Disciplina</label>
            <select
              value={discFilter}
              onChange={(e) => setDiscFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="all">Todas as 5 disciplinas</option>
              {snapshot.disciplines.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Tipo de avaliação</label>
            <select
              value={evalTypeFilter}
              onChange={(e) => setEvalTypeFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="all">Todos os tipos</option>
              <option value="aero_discipline_test">Teste por disciplina</option>
              <option value="aero_topic_questions">Questões por assunto</option>
              <option value="aero_full_exam_section">Seção de simulado completo</option>
              <option value="historical_reference">Referência histórica</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Índice de Prontidão para a Prova */}
      <Card className="border-blue-500/35">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Gauge className="h-5 w-5 text-cyan-300" />
              <h2 className="text-base font-bold text-white">
                Índice de Prontidão para a Prova (Interno)
              </h2>
              <Badge
                tone={
                  readiness.confidence === "high"
                    ? "green"
                    : readiness.confidence === "moderate"
                    ? "amber"
                    : "neutral"
                }
              >
                Confiança:{" "}
                {readiness.confidence === "high"
                  ? "Alta"
                  : readiness.confidence === "moderate"
                  ? "Moderada"
                  : "Baixa"}
              </Badge>
              {readiness.band && <Badge tone="blue">{readiness.band.label}</Badge>}
            </div>

            <p className="text-sm text-slate-200">{readiness.message}</p>

            <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" />
                Métrica interna do PP PILOT STUDY — não é nota oficial da ANAC e não garante aprovação.
              </p>
              <ul className="list-disc pl-5 text-slate-400 space-y-0.5">
                {readiness.confidenceReasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-800 bg-[#080e1b] p-5 text-center min-w-[200px]">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Pontuação (0–100)
            </div>
            <div className="mt-1 text-4xl font-bold font-mono text-cyan-300">
              {readiness.score !== null ? readiness.score.toFixed(1) : "--"}
            </div>
            {readiness.imbalancePenaltyApplied > 0 && (
              <div className="mt-1 text-[11px] text-amber-300">
                Penalidade por desequilíbrio: -{readiness.imbalancePenaltyApplied.toFixed(1)}
              </div>
            )}
            <div className="mt-2 text-[11px] text-slate-400">
              Meta interna: {snapshot.profile.target_readiness_score}%
            </div>
          </div>
        </div>

        {/* Componentes da estimativa com pesos redistribuídos */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {readiness.components.map((c) => (
            <div
              key={c.key}
              className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 space-y-1"
            >
              <div className="text-slate-300 font-medium">{c.label}</div>
              <div className="font-mono text-base font-bold text-white">
                {c.value !== null ? `${c.value.toFixed(1)}` : "Sem dados"}
              </div>
              <div className="text-[11px] text-slate-400">
                Peso base: {c.configuredWeight}% • Efetivo: {c.effectiveWeight.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-lg border border-slate-800 bg-[#080e1b] p-3 text-xs text-slate-300">
          <span className="font-semibold text-white">Estimativa até a meta: </span>
          {readiness.timeToGoalEstimate.message}
        </div>
      </Card>

      {/* Resumo do período */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <div className="text-xs text-slate-400">Tempo efetivo no período</div>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-300">
            {formatDurationMinutes(totalEffectiveMin)}
          </div>
        </Card>
        <Card>
          <div className="text-xs text-slate-400">Avaliações válidas</div>
          <div className="mt-1 text-2xl font-bold font-mono text-white">
            {agg.totalAssessmentEvents}
          </div>
        </Card>
        <Card>
          <div className="text-xs text-slate-400">Questões respondidas</div>
          <div className="mt-1 text-2xl font-bold font-mono text-cyan-300">
            {agg.totalQuestionsAnswered}
          </div>
        </Card>
        <Card>
          <div className="text-xs text-slate-400">Aproveitamento global (período)</div>
          <div className="mt-1 text-2xl font-bold font-mono text-white">
            {agg.overallAccuracyPercent !== null
              ? `${agg.overallAccuracyPercent.toFixed(1)}%`
              : "Sem dados"}
          </div>
        </Card>
      </div>

      {/* Tabela das 5 disciplinas */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">
          Quadro Comparativo das Cinco Disciplinas
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3">Disciplina</th>
                <th className="py-2 pr-3">Situação</th>
                <th className="py-2 pr-3">Aproveitamento recente</th>
                <th className="py-2 pr-3">Referência histórica</th>
                <th className="py-2 pr-3">Volume de questões</th>
                <th className="py-2 pr-3">Tempo estudado</th>
                <th className="py-2">Tendência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {snapshot.disciplines.map((d) => {
                const stat = agg.byDiscipline[d.id];
                const rStatus = readiness.disciplineStatuses.find(
                  (r) => r.disciplineId === d.id
                );
                const mins = studyMinutesByDisc.get(d.id) ?? 0;

                return (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-3 font-semibold text-white">
                      {d.code} — {d.name}
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge
                        tone={
                          rStatus?.statusLabel === "Na meta (≥ 70%)"
                            ? "green"
                            : rStatus?.statusLabel === "Crítica"
                            ? "red"
                            : rStatus?.statusLabel === "Abaixo da meta"
                            ? "amber"
                            : "neutral"
                        }
                      >
                        {rStatus?.statusLabel ?? "Sem evidências"}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-cyan-300">
                      {stat?.recentWeightedAccuracy !== null &&
                      stat?.recentWeightedAccuracy !== undefined ? (
                        <div className="space-y-1 min-w-[110px]">
                          <div className="flex items-center justify-between gap-2">
                            <span>{stat.recentWeightedAccuracy.toFixed(1)}%</span>
                            {stat.historicalReferenceAccuracy !== null && (
                              <span
                                className={`text-[10px] ${
                                  stat.recentWeightedAccuracy >= stat.historicalReferenceAccuracy
                                    ? "text-emerald-300"
                                    : "text-rose-300"
                                }`}
                              >
                                {stat.recentWeightedAccuracy >= stat.historicalReferenceAccuracy ? "+" : ""}
                                {(stat.recentWeightedAccuracy - stat.historicalReferenceAccuracy).toFixed(1)}%
                              </span>
                            )}
                          </div>
                          <div className="relative h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                stat.recentWeightedAccuracy >= 70 ? "bg-emerald-400" : "bg-amber-400"
                              }`}
                              style={{ width: `${Math.min(100, stat.recentWeightedAccuracy)}%` }}
                            />
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-white/70"
                              style={{ left: "70%" }}
                              title="Mínimo ANAC: 70%"
                            />
                          </div>
                        </div>
                      ) : (
                        "Ausente"
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-400">
                      {stat?.historicalReferenceAccuracy !== null &&
                      stat?.historicalReferenceAccuracy !== undefined
                        ? `${stat.hasApproximateHistorical ? "~" : ""}${stat.historicalReferenceAccuracy.toFixed(0)}%`
                        : "-"}
                    </td>
                    <td className="py-2.5 pr-3 font-mono">
                      {stat && stat.totalQuestions > 0
                        ? `${stat.totalCorrect}/${stat.totalQuestions} (${stat.validEvaluationCount} aval.)`
                        : "0 questões"}
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{formatDurationMinutes(mins)}</td>
                    <td className="py-2.5">
                      {stat?.trend === "up" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <TrendingUp className="h-3.5 w-3.5" /> Subindo
                        </span>
                      ) : stat?.trend === "down" ? (
                        <span className="inline-flex items-center gap-1 text-rose-300">
                          <TrendingDown className="h-3.5 w-3.5" /> Caindo
                        </span>
                      ) : stat?.trend === "stable" ? (
                        <span className="text-slate-300">Estável</span>
                      ) : (
                        <span className="text-slate-500">Dados insuficientes</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Gráfico real de evolução + Assuntos com mais erros */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
            <BarChart3 className="h-4 w-4 text-cyan-300" />
            Evolução Temporal (Registros Reais)
          </h2>
          {weeklyChartPoints.length === 0 ? (
            <EmptyState
              title="Sem avaliações datadas no período"
              description="Registre resultados de testes ou simulados com data para visualizar sua curva real de aproveitamento."
            />
          ) : (
            <div className="space-y-2">
              <svg
                viewBox="0 0 500 180"
                className="w-full h-44 rounded-lg bg-[#080e1b] border border-slate-800 p-2"
                role="img"
                aria-label="Gráfico de evolução de aproveitamento"
              >
                {/* Linha de referência 70% ANAC */}
                <line
                  x1="30"
                  x2="485"
                  y1={150 - 70 * 1.2}
                  y2={150 - 70 * 1.2}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text x="34" y={146 - 70 * 1.2} fill="#fbbf24" fontSize="9">
                  Meta 70%
                </text>
                {weeklyChartPoints.map((pt, idx) => {
                  const barW = Math.min(36, 420 / Math.max(1, weeklyChartPoints.length) - 6);
                  const x =
                    40 +
                    idx * (430 / Math.max(1, weeklyChartPoints.length));
                  const h = Math.max(2, pt.pct * 1.2);
                  const y = 150 - h;
                  return (
                    <g key={pt.day}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx="3"
                        fill={pt.pct >= 70 ? "#10b981" : "#3b82f6"}
                      />
                      <text
                        x={x + barW / 2}
                        y={y - 4}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="9"
                      >
                        {pt.pct.toFixed(0)}%
                      </text>
                      <text
                        x={x + barW / 2}
                        y="168"
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="9"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="text-[11px] text-slate-400">
                Cada barra representa o aproveitamento real agregado das avaliações válidas naquele dia.
              </p>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Assuntos com Maior Recorrência de Erros
          </h2>
          {topErrorTopics.length === 0 ? (
            <EmptyState
              title="Nenhum erro por assunto registrado"
              description="Ao registrar avaliações vinculadas a assuntos específicos, os tópicos com mais erros aparecerão aqui."
            />
          ) : (
            <ul className="space-y-2 text-xs">
              {topErrorTopics.map((t) => (
                <li
                  key={t.id}
                  className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-white">{t.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {discMap.get(t.discipline_id)?.name ?? "-"}
                    </div>
                  </div>
                  <Badge tone="red">{t.total_errors} erro(s)</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Evolução Mensal + Simulados Completos & Revisões */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Evolução Mensal (Registros Reais)
          </h2>
          {monthlyBreakdown.length === 0 ? (
            <EmptyState
              title="Sem histórico mensal registrado"
              description="Conforme suas avaliações forem registradas em meses distintos, a comparação mensal aparecerá aqui."
            />
          ) : (
            <div className="space-y-2 text-xs">
              {monthlyBreakdown.map((m) => (
                <div
                  key={m.monthLabel}
                  className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between"
                >
                  <div>
                    <span className="font-mono font-semibold text-white">{m.monthLabel}</span>
                    <span className="ml-2 text-slate-400">
                      ({m.count} aval. • {m.questions} questões)
                    </span>
                  </div>
                  <Badge tone={m.pct >= 70 ? "green" : "amber"}>{m.pct.toFixed(1)}%</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Simulados Completos e Revisões
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs mb-3">
            <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3">
              <div className="text-slate-400">Revisões realizadas</div>
              <div className="mt-1 text-lg font-bold font-mono text-emerald-300">
                {completedReviewsCount}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3">
              <div className="text-slate-400">Revisões pendentes</div>
              <div className="mt-1 text-lg font-bold font-mono text-amber-300">
                {pendingReviewsCount}
              </div>
            </div>
          </div>
          {snapshot.fullMockExams.length === 0 ? (
            <p className="text-xs text-slate-400">
              Nenhum simulado completo registrado ainda.
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {snapshot.fullMockExams.slice(0, 5).map((ex) => (
                <li
                  key={ex.id}
                  className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-white">{ex.exam_title}</div>
                    <div className="text-[11px] text-slate-400">
                      {formatDateBR(ex.occurred_at, tz)} • {ex.total_correct}/{ex.total_questions} questões
                    </div>
                  </div>
                  <Badge tone={ex.percentage >= 70 ? "green" : "amber"}>
                    {ex.percentage.toFixed(1)}%
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
