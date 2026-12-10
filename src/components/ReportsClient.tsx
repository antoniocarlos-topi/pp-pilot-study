"use client";

import React, { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import {
  buildPeriodReport,
  exportReportToCsv,
} from "@/domain/reports-engine";
import { getWeekBounds } from "@/domain/schedule-engine";
import {
  addDaysToDateKey,
  formatDateBR,
  formatDurationMinutes,
  toDateKeyInTimezone,
} from "@/lib/timezone";
import { Card } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";

type ReportMode = "daily" | "weekly" | "monthly" | "custom";

export function ReportsClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = toDateKeyInTimezone(new Date(), tz);
  const [mode, setMode] = useState<ReportMode>("weekly");
  const [customStart, setCustomStart] = useState(addDaysToDateKey(todayKey, -6));
  const [customEnd, setCustomEnd] = useState(todayKey);

  const bounds = useMemo(() => {
    if (mode === "daily") {
      return { label: "Relatório Diário", start: todayKey, end: todayKey };
    }
    if (mode === "weekly") {
      const { weekStart, weekEnd } = getWeekBounds(todayKey, tz);
      return { label: "Relatório Semanal", start: weekStart, end: weekEnd };
    }
    if (mode === "monthly") {
      return {
        label: "Relatório Mensal",
        start: `${todayKey.slice(0, 7)}-01`,
        end: todayKey,
      };
    }
    return { label: "Relatório Personalizado", start: customStart, end: customEnd };
  }, [mode, todayKey, tz, customStart, customEnd]);

  const report = useMemo(
    () =>
      buildPeriodReport({
        periodLabel: bounds.label,
        startDateKey: bounds.start,
        endDateKey: bounds.end,
        timezone: tz,
        disciplines: snapshot.disciplines,
        topics: snapshot.topics,
        activities: snapshot.activities,
        sessions: snapshot.sessions,
        evaluations: snapshot.evaluations,
        fullMockExams: snapshot.fullMockExams,
        reviews: snapshot.reviews,
        preferences: snapshot.preferences,
        targetReadinessScore: snapshot.profile.target_readiness_score,
      }),
    [bounds, snapshot, tz]
  );

  function handleDownloadCsv() {
    const csv = exportReportToCsv(report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pp-pilot-study-${mode}-${bounds.start}-a-${bounds.end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDownloadPdf() {
    const { exportReportToPdfBuffer } = await import("@/domain/reports-engine");
    const bytes = exportReportToPdfBuffer(report);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pp-pilot-study-${mode}-${bounds.start}-a-${bounds.end}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Relatórios e Exportação (PDF / CSV)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Consolidado exclusivo dos dados persistidos da sua conta • Período:{" "}
            {formatDateBR(bounds.start, tz)} a {formatDateBR(bounds.end, tz)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-300" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-4 w-4" />
            Exportar PDF
          </button>
        </div>
      </div>

      {/* Seletor de período */}
      <Card>
        <div className="flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Tipo de relatório</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as ReportMode)}
              className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            >
              <option value="daily">Diário</option>
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensal</option>
              <option value="custom">Período personalizado</option>
            </select>
          </div>
          {mode === "custom" && (
            <>
              <div>
                <label className="block text-slate-400 mb-1">Início</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Fim</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Indicadores do relatório */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="text-xs text-slate-400">Tempo reservado planejado</div>
          <div className="mt-1 text-xl font-bold font-mono text-white">
            {formatDurationMinutes(report.totalReservedMinutes)}
          </div>
        </Card>
        <Card>
          <div className="text-xs text-slate-400">Estudo efetivo realizado</div>
          <div className="mt-1 text-xl font-bold font-mono text-emerald-300">
            {formatDurationMinutes(report.effectiveStudyMinutes)}
          </div>
        </Card>
        <Card>
          <div className="text-xs text-slate-400">Pausas registradas</div>
          <div className="mt-1 text-xl font-bold font-mono text-cyan-300">
            {formatDurationMinutes(report.breakMinutes)}
          </div>
        </Card>
        <Card>
          <div className="text-xs text-slate-400">Cumprimento do cronograma</div>
          <div className="mt-1 text-xl font-bold font-mono text-white">
            {report.adherencePercent.toFixed(1)}% ({report.completedActivitiesCount}/
            {report.plannedActivitiesCount})
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
            <FileText className="h-4 w-4 text-cyan-300" />
            Tempo Efetivo por Disciplina
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3">Código</th>
                <th className="py-2 pr-3">Disciplina</th>
                <th className="py-2">Tempo efetivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {report.studyMinutesByDiscipline.map((d) => (
                <tr key={d.disciplineCode}>
                  <td className="py-2 pr-3 font-mono text-cyan-300">{d.disciplineCode}</td>
                  <td className="py-2 pr-3 text-white">{d.disciplineName}</td>
                  <td className="py-2 font-mono text-slate-200">
                    {formatDurationMinutes(d.minutes)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Avaliações e Revisões no Período
          </h2>
          <div className="text-xs text-slate-300 space-y-2 mb-4">
            <p>
              Revisões concluídas no período:{" "}
              <strong className="text-emerald-300">{report.reviewsCompletedCount}</strong> •
              Pendentes até {formatDateBR(bounds.end, tz)}:{" "}
              <strong className="text-amber-300">{report.reviewsPendingCount}</strong>
            </p>
            <p>
              Índice de Prontidão:{" "}
              <strong className="text-cyan-300">
                {report.readinessScore !== null
                  ? `${report.readinessScore.toFixed(1)} (${report.readinessConfidence})`
                  : report.readinessMessage}
              </strong>
            </p>
          </div>
          {report.evaluationsInPeriod.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma avaliação datada neste período.</p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {report.evaluationsInPeriod.map((ev, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#080e1b] px-3 py-2"
                >
                  <span>
                    {ev.date} • {ev.disciplineName} ({ev.questions})
                  </span>
                  <span className="font-mono text-cyan-300">{ev.percentage}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
