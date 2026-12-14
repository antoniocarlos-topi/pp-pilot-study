import { getWeekdayFromDateKey } from "@/lib/timezone";
import type {
  DailyStudyPlanRule,
  DisciplineCode,
  MockExam,
  MockExamType,
  QuestionAttempt,
  StudyProgressEntry,
} from "@/types/domain";

export const DEFAULT_DAILY_STUDY_PLAN: DailyStudyPlanRule[] = [
  {
    id: "default-day-1",
    weekday: 1,
    weekday_label: "Segunda-feira",
    subject_code: "REG",
    focus_title: "REG — Regulamentos de Tráfego Aéreo",
    exam_mode: "subject",
    requires_mock_exam: true,
    recommended_question_count: 10,
    description:
      "Estudar REG (legislação, regras do ar VFR, espaço aéreo, ATS e fraseologia) e terminar com simulado de REG.",
  },
  {
    id: "default-day-2",
    weekday: 2,
    weekday_label: "Terça-feira",
    subject_code: "MET",
    focus_title: "MET — Meteorologia Aeronáutica",
    exam_mode: "subject",
    requires_mock_exam: true,
    recommended_question_count: 10,
    description:
      "Estudar MET (atmosfera, pressão, ventos, nuvens, frentes, fenômenos severos e METAR/TAF) e terminar com simulado de MET.",
  },
  {
    id: "default-day-3",
    weekday: 3,
    weekday_label: "Quarta-feira",
    subject_code: "NAV",
    focus_title: "NAV — Navegação Aérea",
    exam_mode: "subject",
    requires_mock_exam: true,
    recommended_question_count: 10,
    description:
      "Estudar NAV (coordenadas, cartas, magnetismo, triângulo do vento, CR-3/E6-B, fusos e planejamento VFR) e terminar com simulado de NAV.",
  },
  {
    id: "default-day-4",
    weekday: 4,
    weekday_label: "Quinta-feira",
    subject_code: "TV",
    focus_title: "TV — Teoria de Voo",
    exam_mode: "subject",
    requires_mock_exam: true,
    recommended_question_count: 10,
    description:
      "Estudar TV (aerodinâmica, sustentação/arrasto, estol, fator de carga, estabilidade, desempenho e CG) e terminar com simulado de TV.",
  },
  {
    id: "default-day-5",
    weekday: 5,
    weekday_label: "Sexta-feira",
    subject_code: "CTA",
    focus_title: "CTA — Conhecimentos Técnicos de Aeronaves",
    exam_mode: "subject",
    requires_mock_exam: true,
    recommended_question_count: 10,
    description:
      "Estudar CTA (estruturas, grupo motopropulsor, sistemas, hélices e instrumentos) e terminar com simulado de CTA.",
  },
  {
    id: "default-day-6",
    weekday: 6,
    weekday_label: "Sábado",
    subject_code: null,
    focus_title: "Revisão Geral + Simulado Misto (5 Matérias)",
    exam_mode: "mixed",
    requires_mock_exam: true,
    recommended_question_count: 20,
    description:
      "Revisar erros da semana e terminar com simulado misto das cinco matérias (REG, MET, NAV, TV e CTA).",
  },
  {
    id: "default-day-0",
    weekday: 0,
    weekday_label: "Domingo",
    subject_code: null,
    focus_title: "Revisão Leve / Recuperação + Simulado Curto",
    exam_mode: "recovery",
    requires_mock_exam: true,
    recommended_question_count: 10,
    description:
      "Revisão curta e simulado curto; pode ser misto ou focado nos assuntos com maior taxa de erro.",
  },
];

export const ORDERED_WEEKDAYS = [1, 2, 3, 4, 5, 6, 0] as const;

export function getOrderedDailyStudyPlan(planRows?: DailyStudyPlanRule[]): DailyStudyPlanRule[] {
  const source = planRows && planRows.length >= 7 ? planRows : DEFAULT_DAILY_STUDY_PLAN;
  const byDay = new Map(source.map((r) => [r.weekday, r]));
  return ORDERED_WEEKDAYS.map(
    (wd) => byDay.get(wd) ?? DEFAULT_DAILY_STUDY_PLAN.find((d) => d.weekday === wd)!
  );
}

export function getDailyPlanForDate(
  dateKey: string,
  timezone: string,
  planRows?: DailyStudyPlanRule[]
): DailyStudyPlanRule {
  const weekday = getWeekdayFromDateKey(dateKey, timezone);
  const source = planRows && planRows.length > 0 ? planRows : DEFAULT_DAILY_STUDY_PLAN;
  return (
    source.find((r) => r.weekday === weekday) ??
    DEFAULT_DAILY_STUDY_PLAN.find((r) => r.weekday === weekday) ??
    DEFAULT_DAILY_STUDY_PLAN[0]
  );
}

export interface DailyMissionStatus {
  rule: DailyStudyPlanRule;
  expectedExamType: MockExamType;
  completedTodayExams: MockExam[];
  matchingExamCompleted: boolean;
  latestTodayScore: number | null;
}

export function getDailyMissionStatus(params: {
  dateKey: string;
  timezone: string;
  planRows?: DailyStudyPlanRule[];
  mockExams: MockExam[];
}): DailyMissionStatus {
  const rule = getDailyPlanForDate(params.dateKey, params.timezone, params.planRows);
  const expectedExamType: MockExamType =
    rule.exam_mode === "mixed"
      ? "saturday_mixed"
      : rule.exam_mode === "recovery"
      ? "sunday_recovery"
      : "daily_subject";

  const completedTodayExams = params.mockExams.filter(
    (m) => m.status === "completed" && m.exam_date === params.dateKey
  );

  const matchingExamCompleted = completedTodayExams.some((m) => {
    if (rule.exam_mode === "subject" && rule.subject_code) {
      return m.subject_code === rule.subject_code;
    }
    if (rule.exam_mode === "mixed") {
      return m.exam_type === "saturday_mixed" || m.subject_code === null;
    }
    return true;
  });

  const latest = completedTodayExams[0] ?? null;

  return {
    rule,
    expectedExamType,
    completedTodayExams,
    matchingExamCompleted,
    latestTodayScore: latest ? Number(latest.score) : null,
  };
}

export interface TopicWeaknessSummary {
  subject_code: DisciplineCode;
  topic_slug: string;
  topic_title: string;
  attempts_count: number;
  correct_count: number;
  wrong_count: number;
  errorRatePercent: number;
  masteryLevel: number;
  status: StudyProgressEntry["status"];
}

export function computeWeakTopics(
  progress: StudyProgressEntry[],
  attempts: QuestionAttempt[]
): TopicWeaknessSummary[] {
  if (progress.length > 0) {
    return progress
      .filter((p) => p.attempts_count > 0)
      .map((p) => ({
        subject_code: p.subject_code,
        topic_slug: p.topic_slug,
        topic_title: p.topic_title,
        attempts_count: p.attempts_count,
        correct_count: p.correct_count,
        wrong_count: p.wrong_count,
        errorRatePercent: Math.round((p.wrong_count / Math.max(1, p.attempts_count)) * 1000) / 10,
        masteryLevel: Number(p.mastery_level),
        status: p.status,
      }))
      .sort((a, b) => b.errorRatePercent - a.errorRatePercent || b.wrong_count - a.wrong_count);
  }

  const map = new Map<string, TopicWeaknessSummary>();
  for (const a of attempts) {
    const key = `${a.subject_code}::${a.topic_slug}`;
    const cur = map.get(key) ?? {
      subject_code: a.subject_code,
      topic_slug: a.topic_slug,
      topic_title: a.topic_title,
      attempts_count: 0,
      correct_count: 0,
      wrong_count: 0,
      errorRatePercent: 0,
      masteryLevel: 0,
      status: "studied" as const,
    };
    cur.attempts_count += 1;
    if (a.is_correct) cur.correct_count += 1;
    else cur.wrong_count += 1;
    cur.errorRatePercent = Math.round((cur.wrong_count / cur.attempts_count) * 1000) / 10;
    cur.masteryLevel = Math.round((cur.correct_count / cur.attempts_count) * 1000) / 10;
    cur.status = cur.masteryLevel < 70 || cur.wrong_count > 0 ? "needs_review" : "studied";
    map.set(key, cur);
  }
  return Array.from(map.values()).sort(
    (a, b) => b.errorRatePercent - a.errorRatePercent || b.wrong_count - a.wrong_count
  );
}
