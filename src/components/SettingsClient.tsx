"use client";

import React, { useState } from "react";
import { Save, Settings } from "lucide-react";
import { updateSettingsAction } from "@/app/actions/syllabus-materials-settings-actions";
import { DEFAULT_ALGORITHM_WEIGHTS } from "@/domain/schedule-engine";
import { DEFAULT_READINESS_WEIGHTS } from "@/domain/readiness-engine";
import { Card, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";

const WEEKDAY_NAMES = [
  { id: 1, label: "Seg" },
  { id: 2, label: "Ter" },
  { id: 3, label: "Qua" },
  { id: 4, label: "Qui" },
  { id: 5, label: "Sex" },
  { id: 6, label: "Sáb" },
  { id: 0, label: "Dom" },
];

export function SettingsClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const [fullName, setFullName] = useState(snapshot.profile.full_name);
  const [goalDesc, setGoalDesc] = useState(snapshot.profile.goal_description);
  const [examDate, setExamDate] = useState(snapshot.profile.exam_date ?? "");
  const [timezone, setTimezone] = useState(snapshot.profile.timezone);
  const [aeroUrl, setAeroUrl] = useState(snapshot.profile.aero_simulados_url ?? "");
  const [targetReadiness, setTargetReadiness] = useState(
    String(snapshot.profile.target_readiness_score)
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    snapshot.profile.notifications_enabled
  );

  const [dailyMinutes, setDailyMinutes] = useState(
    String(snapshot.preferences.daily_total_minutes)
  );
  const [sundayMinutes, setSundayMinutes] = useState(
    String(snapshot.preferences.sunday_total_minutes)
  );
  const [sundayIntensity, setSundayIntensity] = useState(
    snapshot.preferences.sunday_intensity
  );
  const [startTime, setStartTime] = useState(
    snapshot.preferences.default_start_time.slice(0, 5)
  );
  const [activeWeekdays, setActiveWeekdays] = useState<number[]>(
    snapshot.preferences.active_weekdays
  );
  const [sessionMin, setSessionMin] = useState(
    String(snapshot.preferences.session_minutes)
  );
  const [shortBreakMin, setShortBreakMin] = useState(
    String(snapshot.preferences.short_break_minutes)
  );
  const [longBreakMin, setLongBreakMin] = useState(
    String(snapshot.preferences.long_break_minutes)
  );
  const [longBreakCycles, setLongBreakCycles] = useState(
    String(snapshot.preferences.long_break_every_cycles)
  );
  const [maxShare, setMaxShare] = useState(
    String(snapshot.preferences.max_subject_share_percent)
  );
  const [scheduleMode, setScheduleMode] = useState<"guided_weekly" | "adaptive">(
    snapshot.preferences.schedule_mode ?? "guided_weekly"
  );
  const [reviewIntervals, setReviewIntervals] = useState(
    snapshot.preferences.review_intervals_days.join(", ")
  );

  const [algWeights, setAlgWeights] = useState(snapshot.preferences.algorithm_weights);
  const [readWeights, setReadWeights] = useState(snapshot.preferences.readiness_weights);

  const [discWeights, setDiscWeights] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const d of snapshot.disciplines) {
      map[d.id] = String(d.manual_priority_weight);
    }
    return map;
  });

  function toggleWeekday(dayId: number) {
    setActiveWeekdays((prev) =>
      prev.includes(dayId) ? prev.filter((x) => x !== dayId) : [...prev, dayId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    const parsedIntervals = reviewIntervals
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);

    const res = await updateSettingsAction(
      {
        full_name: fullName,
        goal_description: goalDesc,
        exam_date: examDate ? examDate : null,
        timezone,
        aero_simulados_url: aeroUrl || null,
        target_readiness_score: Number(targetReadiness),
        notifications_enabled: notificationsEnabled,
        daily_total_minutes: Number(dailyMinutes),
        sunday_total_minutes: Number(sundayMinutes),
        sunday_intensity: sundayIntensity,
        default_start_time: startTime,
        active_weekdays: activeWeekdays,
        session_minutes: Number(sessionMin),
        short_break_minutes: Number(shortBreakMin),
        long_break_minutes: Number(longBreakMin),
        long_break_every_cycles: Number(longBreakCycles),
        max_subject_share_percent: Number(maxShare),
        schedule_mode: scheduleMode,
        review_intervals_days: parsedIntervals,
        algorithm_weights: algWeights,
        readiness_weights: readWeights,
      },
      snapshot.disciplines.map((d) => ({
        id: d.id,
        manual_priority_weight: Number(discWeights[d.id] ?? d.manual_priority_weight),
      }))
    );

    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao validar configurações." });
    else setFeedback({ kind: "success", message: "Configurações salvas e aplicadas ao motor." });
  }

  const algSum =
    algWeights.insufficient_performance +
    algWeights.review_urgency +
    algWeights.error_recurrence +
    algWeights.uncovered_content +
    algWeights.manual_priority +
    algWeights.days_without_contact;

  const readSum =
    readWeights.balanced_recent +
    readWeights.full_exams +
    readWeights.mastery_coverage +
    readWeights.consistency +
    readWeights.review_retention;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="h-5 w-5 text-cyan-300" />
            Configurações do Estudante e Algoritmo
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Todos os parâmetros operacionais são validados e persistidos no Supabase.
          </p>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {busy ? "Salvando..." : "Salvar configurações"}
        </button>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Perfil e Meta */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">Perfil e Prova</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 mb-1">Nome do estudante</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Fuso horário (IANA)</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="America/Fortaleza">America/Fortaleza (BRT)</option>
              <option value="America/Sao_Paulo">America/Sao_Paulo (BRT)</option>
              <option value="America/Manaus">America/Manaus (AMT)</option>
              <option value="America/Rio_Branco">America/Rio_Branco (ACT)</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Data prevista da prova (opcional)</label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-300 mb-1">Objetivo</label>
            <input
              type="text"
              required
              value={goalDesc}
              onChange={(e) => setGoalDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Meta interna de Prontidão (%)</label>
            <input
              type="number"
              min={50}
              max={100}
              value={targetReadiness}
              onChange={(e) => setTargetReadiness(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-300 mb-1">URL externa do Aero Simulados (opcional)</label>
            <input
              type="url"
              value={aeroUrl}
              onChange={(e) => setAeroUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-slate-300 pt-5">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
            />
            Habilitar avisos visuais do temporizador e revisões
          </label>
        </div>
      </Card>

      {/* Disponibilidade e Ciclos */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">
          Disponibilidade, Pausas e Revisões
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 mb-1">Carga Seg–Sáb (min totais c/ pausas)</label>
            <input
              type="number"
              min={30}
              max={960}
              value={dailyMinutes}
              onChange={(e) => setDailyMinutes(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Carga Domingo (min totais c/ pausas)</label>
            <input
              type="number"
              min={0}
              max={960}
              value={sundayMinutes}
              onChange={(e) => setSundayMinutes(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Modo de organização semanal</label>
            <select
              value={scheduleMode}
              onChange={(e) => setScheduleMode(e.target.value as "guided_weekly" | "adaptive")}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="guided_weekly">Guia Semanal PPA (Seg–Sex 1 matéria/dia + Simulado diário)</option>
              <option value="adaptive">Adaptativo livre (equilíbrio por pesos e déficits)</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Intensidade do Domingo</label>
            <select
              value={sundayIntensity}
              onChange={(e) =>
                setSundayIntensity(e.target.value as "light" | "moderate" | "off")
              }
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="light">Rotina leve</option>
              <option value="moderate">Moderada (com simulado)</option>
              <option value="off">Dia de descanso</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Horário padrão de início (24h)</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Sessão de estudo (min)</label>
            <input
              type="number"
              min={15}
              max={180}
              value={sessionMin}
              onChange={(e) => setSessionMin(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Pausa curta (min)</label>
            <input
              type="number"
              min={0}
              max={60}
              value={shortBreakMin}
              onChange={(e) => setShortBreakMin(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Pausa longa (min)</label>
            <input
              type="number"
              min={0}
              max={90}
              value={longBreakMin}
              onChange={(e) => setLongBreakMin(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Pausa longa a cada (ciclos)</label>
            <input
              type="number"
              min={1}
              max={8}
              value={longBreakCycles}
              onChange={(e) => setLongBreakCycles(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <div className="text-slate-300 mb-1.5">Dias ativos de estudo</div>
            <div className="flex flex-wrap gap-2">
              {WEEKDAY_NAMES.map((w) => {
                const active = activeWeekdays.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => toggleWeekday(w.id)}
                    className={`rounded-md border px-3 py-1.5 font-medium ${
                      active
                        ? "border-blue-500 bg-blue-600/25 text-cyan-200"
                        : "border-slate-700 bg-[#070b14] text-slate-400"
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">Teto por disciplina (%)</label>
              <input
                type="number"
                min={20}
                max={80}
                value={maxShare}
                onChange={(e) => setMaxShare(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Intervalos de revisão (dias)</label>
              <input
                type="text"
                value={reviewIntervals}
                onChange={(e) => setReviewIntervals(e.target.value)}
                placeholder="1, 3, 7, 14, 30"
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Prioridade manual por disciplina e Pesos avançados */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Prioridade Manual Inicial das Disciplinas (0.1 a 5.0)
          </h2>
          <div className="space-y-2.5 text-xs">
            {snapshot.disciplines.map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-3">
                <span className="text-slate-200">
                  {d.code} — {d.name}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  max={5}
                  value={discWeights[d.id] ?? "1.0"}
                  onChange={(e) =>
                    setDiscWeights((prev) => ({ ...prev, [d.id]: e.target.value }))
                  }
                  className="w-24 rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1.5 text-right font-mono text-white"
                />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">
              Pesos Avançados do Algoritmo (Total = 100%)
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAlgWeights(DEFAULT_ALGORITHM_WEIGHTS);
                  setReadWeights(DEFAULT_READINESS_WEIGHTS);
                }}
                className="text-[11px] text-cyan-300 hover:underline"
              >
                Restaurar padrões
              </button>
              <span
                className={`font-mono text-xs ${
                  Math.abs(algSum - 100) < 0.01 ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                Soma: {algSum}%
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {(
              [
                ["insufficient_performance", "Desempenho insuficiente"],
                ["review_urgency", "Urgência de revisão"],
                ["error_recurrence", "Recorrência de erros"],
                ["uncovered_content", "Conteúdo não estudado"],
                ["manual_priority", "Prioridade manual"],
                ["days_without_contact", "Tempo sem contato"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-slate-300 mb-1">{label} (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={algWeights[key]}
                  onChange={(e) =>
                    setAlgWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1.5 font-mono text-white"
                />
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-white">
                Pesos do Índice de Prontidão (Total = 100%)
              </h3>
              <span
                className={`font-mono text-xs ${
                  Math.abs(readSum - 100) < 0.01 ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                Soma: {readSum}%
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {(
                [
                  ["balanced_recent", "Recente equilibrado"],
                  ["full_exams", "Simulados completos"],
                  ["mastery_coverage", "Domínio/cobertura"],
                  ["consistency", "Consistência"],
                  ["review_retention", "Retenção revisões"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-slate-400 mb-1">{label}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={readWeights[key]}
                    onChange={(e) =>
                      setReadWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-1.5 font-mono text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </form>
  );
}
