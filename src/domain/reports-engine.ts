import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { aggregateEvaluations } from "@/domain/evaluations-engine";
import { computeReadinessIndex } from "@/domain/readiness-engine";
import { CONFIDENCE_LABELS, EVALUATION_TYPE_LABELS } from "@/lib/labels";
import { formatDateBR, formatDurationMinutes, toDateKeyInTimezone } from "@/lib/timezone";
import type {
  Discipline,
  Evaluation,
  FullMockExam,
  ReviewItem,
  ScheduleActivity,
  StudyPreferences,
  StudySession,
  SyllabusTopic,
} from "@/types/domain";

export interface PeriodReportData {
  periodLabel: string;
  startDateKey: string;
  endDateKey: string;
  totalReservedMinutes: number;
  effectiveStudyMinutes: number;
  breakMinutes: number;
  plannedActivitiesCount: number;
  completedActivitiesCount: number;
  adherencePercent: number;
  studyMinutesByDiscipline: Array<{
    disciplineCode: string;
    disciplineName: string;
    minutes: number;
  }>;
  evaluationsInPeriod: Array<{
    date: string;
    disciplineName: string;
    type: string;
    questions: string;
    percentage: string;
  }>;
  reviewsCompletedCount: number;
  reviewsPendingCount: number;
  hardestTopics: Array<{ title: string; disciplineName: string; errors: number }>;
  readinessScore: number | null;
  readinessConfidence: string;
  readinessMessage: string;
}

export function buildPeriodReport(params: {
  periodLabel: string;
  startDateKey: string;
  endDateKey: string;
  timezone: string;
  disciplines: Discipline[];
  topics: SyllabusTopic[];
  activities: ScheduleActivity[];
  sessions: StudySession[];
  evaluations: Evaluation[];
  fullMockExams: FullMockExam[];
  reviews: ReviewItem[];
  preferences: StudyPreferences;
  targetReadinessScore: number;
}): PeriodReportData {
  const discMap = new Map(params.disciplines.map((d) => [d.id, d]));

  const activitiesInPeriod = params.activities.filter(
    (a) => a.activity_date >= params.startDateKey && a.activity_date <= params.endDateKey
  );

  const studyActivities = activitiesInPeriod.filter((a) => a.activity_type !== "break");
  const plannedReserved = activitiesInPeriod.reduce((s, a) => s + a.planned_minutes, 0);

  const sessionsInPeriod = params.sessions.filter((s) => {
    if (s.status === "cancelled") return false;
    const key = toDateKeyInTimezone(s.started_at, params.timezone);
    return key >= params.startDateKey && key <= params.endDateKey;
  });

  let effectiveSeconds = 0;
  let pauseSeconds = 0;
  const secByDisc = new Map<string, number>();

  for (const s of sessionsInPeriod) {
    if (s.is_break) {
      pauseSeconds += s.accumulated_pause_seconds;
    } else {
      const eff = s.accumulated_effective_seconds + s.manual_adjustment_seconds;
      effectiveSeconds += eff;
      pauseSeconds += s.accumulated_pause_seconds;
      if (s.discipline_id) {
        secByDisc.set(s.discipline_id, (secByDisc.get(s.discipline_id) ?? 0) + eff);
      }
    }
  }

  const effectiveStudyMinutes = Math.round(effectiveSeconds / 60);
  const breakMinutes = Math.round(pauseSeconds / 60);

  const studyMinutesByDiscipline = params.disciplines.map((d) => ({
    disciplineCode: d.code,
    disciplineName: d.name,
    minutes: Math.round((secByDisc.get(d.id) ?? 0) / 60),
  }));

  const evalsInPeriod = params.evaluations
    .filter((e) => {
      if (!e.occurred_at) return false;
      const key = toDateKeyInTimezone(e.occurred_at, params.timezone);
      return key >= params.startDateKey && key <= params.endDateKey;
    })
    .map((e) => ({
      date: formatDateBR(e.occurred_at!, params.timezone),
      disciplineName: discMap.get(e.discipline_id)?.name ?? "-",
      type: EVALUATION_TYPE_LABELS[e.evaluation_type] ?? e.evaluation_type,
      questions: e.total_questions ? `${e.correct_answers ?? 0}/${e.total_questions}` : "Referência",
      percentage: `${e.percentage.toFixed(1)}%`,
    }));

  const reviewsCompletedCount = params.reviews.filter((r) => {
    if (r.status !== "completed" || !r.completed_at) return false;
    const key = toDateKeyInTimezone(r.completed_at, params.timezone);
    return key >= params.startDateKey && key <= params.endDateKey;
  }).length;

  const reviewsPendingCount = params.reviews.filter(
    (r) =>
      (r.status === "pending" || r.status === "rescheduled") &&
      r.scheduled_for <= params.endDateKey
  ).length;

  const hardestTopics = params.topics
    .filter((t) => t.total_errors > 0 && !t.archived_at)
    .sort((a, b) => b.total_errors - a.total_errors)
    .slice(0, 5)
    .map((t) => ({
      title: t.title,
      disciplineName: discMap.get(t.discipline_id)?.name ?? "-",
      errors: t.total_errors,
    }));

  const readiness = computeReadinessIndex({
    disciplines: params.disciplines,
    topics: params.topics,
    evaluations: params.evaluations,
    fullMockExams: params.fullMockExams,
    reviews: params.reviews,
    sessions: params.sessions,
    preferences: params.preferences,
    targetReadinessScore: params.targetReadinessScore,
    timezone: params.timezone,
    todayDateKey: params.endDateKey,
  });

  // Garante uso consistente do agregador sem dupla contagem
  aggregateEvaluations(params.disciplines, params.evaluations, params.fullMockExams);

  const completedActivitiesCount = studyActivities.filter(
    (a) => a.status === "completed"
  ).length;

  return {
    periodLabel: params.periodLabel,
    startDateKey: params.startDateKey,
    endDateKey: params.endDateKey,
    totalReservedMinutes: plannedReserved,
    effectiveStudyMinutes,
    breakMinutes,
    plannedActivitiesCount: studyActivities.length,
    completedActivitiesCount,
    adherencePercent:
      studyActivities.length > 0
        ? Math.round((completedActivitiesCount / studyActivities.length) * 10000) / 100
        : 0,
    studyMinutesByDiscipline,
    evaluationsInPeriod: evalsInPeriod,
    reviewsCompletedCount,
    reviewsPendingCount,
    hardestTopics,
    readinessScore: readiness.score,
    readinessConfidence: CONFIDENCE_LABELS[readiness.confidence] ?? readiness.confidence,
    readinessMessage: readiness.message,
  };
}

/**
 * Gera CSV compatível com Excel PT-BR (BOM UTF-8 + separador ponto e vírgula ou vírgula escapada).
 */
export function exportReportToCsv(report: PeriodReportData): string {
  const esc = (v: string | number) => {
    const s = String(v).replace(/"/g, '""');
    return `"${s}"`;
  };

  const lines: string[] = [];
  lines.push(["Relatório", "Período", "Início", "Fim"].map(esc).join(";"));
  lines.push(
    [
      report.periodLabel,
      `${formatDateBR(report.startDateKey)} a ${formatDateBR(report.endDateKey)}`,
      formatDateBR(report.startDateKey),
      formatDateBR(report.endDateKey),
    ]
      .map(esc)
      .join(";")
  );
  lines.push("");
  lines.push(["Indicador", "Valor"].map(esc).join(";"));
  lines.push(["Tempo total reservado planejado", formatDurationMinutes(report.totalReservedMinutes)].map(esc).join(";"));
  lines.push(["Tempo efetivo de estudo realizado", formatDurationMinutes(report.effectiveStudyMinutes)].map(esc).join(";"));
  lines.push(["Tempo de pausas registrado", formatDurationMinutes(report.breakMinutes)].map(esc).join(";"));
  lines.push(["Atividades concluídas / planejadas", `${report.completedActivitiesCount}/${report.plannedActivitiesCount}`].map(esc).join(";"));
  lines.push(["Cumprimento do cronograma", `${report.adherencePercent.toFixed(1)}%`].map(esc).join(";"));
  lines.push(["Revisões concluídas no período", report.reviewsCompletedCount].map(esc).join(";"));
  lines.push(["Revisões pendentes até o fim do período", report.reviewsPendingCount].map(esc).join(";"));
  lines.push([
    "Índice de Prontidão (interno)",
    report.readinessScore !== null
      ? `${report.readinessScore.toFixed(1)} (${report.readinessConfidence})`
      : report.readinessMessage,
  ].map(esc).join(";"));
  lines.push("");
  lines.push(["Disciplina", "Código", "Tempo efetivo (min)"].map(esc).join(";"));
  for (const d of report.studyMinutesByDiscipline) {
    lines.push([d.disciplineName, d.disciplineCode, d.minutes].map(esc).join(";"));
  }

  if (report.evaluationsInPeriod.length > 0) {
    lines.push("");
    lines.push(["Data", "Disciplina", "Tipo", "Acertos/Total", "Aproveitamento"].map(esc).join(";"));
    for (const ev of report.evaluationsInPeriod) {
      lines.push([ev.date, ev.disciplineName, ev.type, ev.questions, ev.percentage].map(esc).join(";"));
    }
  }

  return "\uFEFF" + lines.join("\r\n");
}

/**
 * Gera documento PDF legível com cabeçalho, período, métricas reais e tabelas.
 */
export function exportReportToPdfBuffer(report: PeriodReportData): Uint8Array {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  doc.setFontSize(16);
  doc.text("PP PILOT STUDY — Relatório de Preparação ANAC", 14, 18);

  doc.setFontSize(10);
  doc.text(
    `Período: ${report.periodLabel} (${formatDateBR(report.startDateKey)} a ${formatDateBR(report.endDateKey)})`,
    14,
    25
  );
  doc.text(
    "Aviso: Índice de Prontidão é métrica interna de acompanhamento, não oficial da ANAC.",
    14,
    30
  );

  autoTable(doc, {
    startY: 36,
    head: [["Indicador", "Valor"]],
    body: [
      ["Tempo total reservado planejado", formatDurationMinutes(report.totalReservedMinutes)],
      ["Tempo efetivo de estudo realizado", formatDurationMinutes(report.effectiveStudyMinutes)],
      ["Tempo de pausas registrado", formatDurationMinutes(report.breakMinutes)],
      ["Atividades concluídas / planejadas", `${report.completedActivitiesCount} / ${report.plannedActivitiesCount} (${report.adherencePercent.toFixed(1)}%)`],
      ["Revisões concluídas / pendentes", `${report.reviewsCompletedCount} / ${report.reviewsPendingCount}`],
      [
        "Índice de Prontidão",
        report.readinessScore !== null
          ? `${report.readinessScore.toFixed(1)} / 100 (Confiança: ${report.readinessConfidence})`
          : report.readinessMessage,
      ],
    ],
    theme: "grid",
  });

  const afterFirst = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 90;

  autoTable(doc, {
    startY: afterFirst + 8,
    head: [["Código", "Disciplina", "Estudo efetivo"]],
    body: report.studyMinutesByDiscipline.map((d) => [
      d.disciplineCode,
      d.disciplineName,
      formatDurationMinutes(d.minutes),
    ]),
    theme: "striped",
  });

  if (report.evaluationsInPeriod.length > 0) {
    const afterSecond = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 150;
    autoTable(doc, {
      startY: afterSecond + 8,
      head: [["Data", "Disciplina", "Acertos/Total", "Aproveitamento"]],
      body: report.evaluationsInPeriod.map((e) => [
        e.date,
        e.disciplineName,
        e.questions,
        e.percentage,
      ]),
      theme: "striped",
    });
  }

  return new Uint8Array(doc.output("arraybuffer") as ArrayBuffer);
}
