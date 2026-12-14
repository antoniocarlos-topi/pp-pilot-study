import { describe, expect, it } from "vitest";
import {
  DEFAULT_ALGORITHM_WEIGHTS,
  computeDisciplinePriorities,
  generateAdaptiveSchedule,
  hasTimeOverlap,
} from "@/domain/schedule-engine";
import {
  cancelTimerSessionState,
  completeTimerSessionState,
  computeTimerSnapshot,
  pauseTimerSessionState,
  resetTimerSessionState,
  resumeTimerSessionState,
  startTimerSessionState,
} from "@/domain/timer-engine";
import {
  aggregateEvaluations,
  computeCreditBalance,
  prepareFullMockExam,
  prepareManualEvaluation,
  previewCreditMovement,
} from "@/domain/evaluations-engine";
import {
  computeNextReviewDecision,
  prioritizeReviews,
} from "@/domain/review-engine";
import {
  DEFAULT_READINESS_BANDS,
  DEFAULT_READINESS_WEIGHTS,
  INSUFFICIENT_DATA_MESSAGE,
  computeReadinessIndex,
} from "@/domain/readiness-engine";
import {
  buildPeriodReport,
  exportReportToCsv,
  exportReportToPdfBuffer,
} from "@/domain/reports-engine";
import {
  DEFAULT_DAILY_STUDY_PLAN,
  computeWeakTopics,
  getDailyMissionStatus,
  getDailyPlanForDate,
} from "@/domain/daily-guide-engine";
import {
  solveAltitudesAndPerformance,
  solveChartScale,
  solveCoordinatesAndTime,
  solveEstimatedNavigation,
  solveWindTriangle,
} from "@/domain/formulas-engine";
import type {
  AeroCreditMovement,
  Discipline,
  Evaluation,
  FullMockExam,
  ReviewItem,
  ScheduleActivity,
  StudyPreferences,
  SyllabusTopic,
} from "@/types/domain";

const USER_ID = "11111111-1111-4111-8111-111111111111";

const makeDisciplines = (): Discipline[] => [
  {
    id: "00000000-0000-4000-8000-000000000001",
    user_id: USER_ID,
    code: "REG",
    slug: "regulamentos-de-trafego-aereo",
    name: "Regulamentos de Tráfego Aéreo",
    description: null,
    manual_priority_weight: 1.6,
    is_initial_highest_priority: true,
    books_completed: true,
    sort_order: 1,
    archived_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    user_id: USER_ID,
    code: "NAV",
    slug: "navegacao-aerea",
    name: "Navegação Aérea",
    description: null,
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    books_completed: true,
    sort_order: 2,
    archived_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    user_id: USER_ID,
    code: "CTA",
    slug: "conhecimentos-tecnicos-de-aeronaves",
    name: "Conhecimentos Técnicos de Aeronaves",
    description: null,
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    books_completed: true,
    sort_order: 3,
    archived_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    user_id: USER_ID,
    code: "MET",
    slug: "meteorologia",
    name: "Meteorologia",
    description: null,
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    books_completed: true,
    sort_order: 4,
    archived_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    user_id: USER_ID,
    code: "TV",
    slug: "teoria-de-voo",
    name: "Teoria de Voo",
    description: null,
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    books_completed: true,
    sort_order: 5,
    archived_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  },
];

const makePreferences = (): StudyPreferences => ({
  user_id: USER_ID,
  daily_total_minutes: 360,
  sunday_total_minutes: 180,
  sunday_intensity: "light",
  default_start_time: "14:00:00",
  active_weekdays: [0, 1, 2, 3, 4, 5, 6],
  session_minutes: 45,
  short_break_minutes: 10,
  long_break_minutes: 15,
  long_break_every_cycles: 3,
  max_subject_share_percent: 35,
  review_intervals_days: [1, 3, 7, 14, 30],
  algorithm_weights: DEFAULT_ALGORITHM_WEIGHTS,
  readiness_weights: DEFAULT_READINESS_WEIGHTS,
  readiness_bands: DEFAULT_READINESS_BANDS,
  updated_at: "2026-12-01T00:00:00Z",
});

const makeTopics = (disciplines: Discipline[]): SyllabusTopic[] =>
  disciplines.map((d, idx) => ({
    id: `20000000-0000-4000-8000-00000000000${idx + 1}`,
    user_id: USER_ID,
    discipline_id: d.id,
    module_id: `30000000-0000-4000-8000-00000000000${idx + 1}`,
    parent_topic_id: null,
    source_id: null,
    title: `Assunto principal ${d.code}`,
    description: null,
    validation_status: "pending_validation",
    learning_status: "not_started",
    estimated_mastery: null,
    confidence_level: "unknown",
    accumulated_study_seconds: 0,
    first_studied_at: null,
    last_studied_at: null,
    last_reviewed_at: null,
    next_review_at: null,
    total_errors: 0,
    recent_accuracy: null,
    historical_accuracy: null,
    recommended_next_action: null,
    sort_order: 1,
    archived_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  }));

describe("Motor de Cronograma Adaptativo (20.1)", () => {
  it("respeita disponibilidade diária (6h seg-sáb, 3h dom), separa pausas do estudo efetivo e não gera sobreposições", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const prefs = makePreferences();

    // 2026-12-07 é segunda-feira; gerar 7 dias até domingo 2026-12-13
    const result = generateAdaptiveSchedule({
      startDateKey: "2026-12-07",
      daysCount: 7,
      timezone: "America/Fortaleza",
      preferences: prefs,
      disciplines,
      topics,
      evaluations: [],
      fullMockExams: [],
      reviews: [],
      existingActivities: [],
    });

    expect(result.totalEffectiveStudyMinutes + result.totalBreakMinutes).toBe(
      result.totalReservedMinutes
    );

    // Verificar limites por dia e ausência de sobreposição
    const byDate = new Map<string, typeof result.activities>();
    for (const act of result.activities) {
      const list = byDate.get(act.activity_date) ?? [];
      list.push(act);
      byDate.set(act.activity_date, list);
    }

    // Segunda-feira <= 360 min; Domingo (2026-12-13) <= 180 min
    const monTotal = (byDate.get("2026-12-07") ?? []).reduce(
      (s, a) => s + a.planned_minutes,
      0
    );
    const sunTotal = (byDate.get("2026-12-13") ?? []).reduce(
      (s, a) => s + a.planned_minutes,
      0
    );
    expect(monTotal).toBeLessThanOrEqual(360);
    expect(sunTotal).toBeLessThanOrEqual(180);
    expect(sunTotal).toBeGreaterThan(0);

    for (const [, dayActs] of byDate) {
      for (let i = 0; i < dayActs.length; i++) {
        const current = dayActs[i];
        const others = dayActs.filter((_, j) => j !== i);
        expect(
          hasTimeOverlap(
            new Date(current.start_time).getTime(),
            new Date(current.end_time).getTime(),
            others
          )
        ).toBe(false);
      }
    }

    // Garante exposição semanal às 5 disciplinas e teto de 35%
    const coveredDiscIds = new Set(
      result.activities.filter((a) => a.discipline_id).map((a) => a.discipline_id)
    );
    expect(coveredDiscIds.size).toBe(5);
    for (const p of result.priorities) {
      expect(p.targetSharePercent).toBeLessThanOrEqual(35.05);
    }
  });

  it("adapta prioridade quando Regulamentos melhora e Navegação apresenta baixo desempenho", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const reg = disciplines[0];
    const nav = disciplines[1];

    const evaluations: Evaluation[] = [
      // REG com ótimo desempenho recente
      ...[1, 2, 3].map((n) => ({
        id: `ev-reg-${n}`,
        user_id: USER_ID,
        full_mock_exam_id: null,
        discipline_id: reg.id,
        module_id: null,
        topic_id: null,
        evaluation_type: "aero_discipline_test" as const,
        source_platform: "Aero Simulados",
        occurred_at: `2026-12-0${n}T16:00:00Z`,
        is_date_unknown: false,
        is_historical_reference: false,
        is_approximate: false,
        approximate_context: null,
        total_questions: 20,
        correct_answers: 18,
        wrong_answers: 2,
        percentage: 90,
        duration_minutes: 25,
        notes: null,
        difficulties: null,
        created_at: "2026-12-01T00:00:00Z",
        updated_at: "2026-12-01T00:00:00Z",
      })),
      // NAV com dificuldade acentuada
      {
        id: "ev-nav-1",
        user_id: USER_ID,
        full_mock_exam_id: null,
        discipline_id: nav.id,
        module_id: null,
        topic_id: null,
        evaluation_type: "aero_discipline_test",
        source_platform: "Aero Simulados",
        occurred_at: "2026-12-05T16:00:00Z",
        is_date_unknown: false,
        is_historical_reference: false,
        is_approximate: false,
        approximate_context: null,
        total_questions: 20,
        correct_answers: 7,
        wrong_answers: 13,
        percentage: 35,
        duration_minutes: 40,
        notes: null,
        difficulties: "Triângulo de ventos",
        created_at: "2026-12-05T00:00:00Z",
        updated_at: "2026-12-05T00:00:00Z",
      },
    ];

    const priorities = computeDisciplinePriorities({
      disciplines,
      topics,
      evaluations,
      fullMockExams: [],
      reviews: [],
      todayDateKey: "2026-12-07",
      nowMs: new Date("2026-12-07T14:00:00Z").getTime(),
    });

    const navPriority = priorities.find((p) => p.code === "NAV")!;
    const regPriority = priorities.find((p) => p.code === "REG")!;
    expect(navPriority.score).toBeGreaterThan(regPriority.score);
  });

  it("preserva atividades concluídas ao regenerar e não empilha tarefas atrasadas em carga impossível", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const prefs = makePreferences();

    const existing: ScheduleActivity[] = [
      {
        id: "completed-today",
        user_id: USER_ID,
        plan_id: null,
        discipline_id: disciplines[0].id,
        module_id: null,
        topic_id: topics[0].id,
        material_id: null,
        activity_date: "2026-12-07",
        start_time: "2026-12-07T17:00:00.000Z", // 14:00 Fortaleza
        end_time: "2026-12-07T17:45:00.000Z",
        planned_minutes: 45,
        activity_type: "theory_study",
        status: "completed",
        title: "Já concluída",
        objective_instruction: null,
        priority_reason: null,
        is_intentional_overlap: false,
        original_activity_id: null,
        change_notes: null,
        created_at: "2026-12-07T10:00:00Z",
        updated_at: "2026-12-07T18:00:00Z",
      },
      {
        id: "overdue-old",
        user_id: USER_ID,
        plan_id: null,
        discipline_id: disciplines[1].id,
        module_id: null,
        topic_id: topics[1].id,
        material_id: null,
        activity_date: "2026-12-05",
        start_time: "2026-12-05T17:00:00.000Z",
        end_time: "2026-12-05T17:45:00.000Z",
        planned_minutes: 45,
        activity_type: "theory_study",
        status: "pending",
        title: "Atrasada",
        objective_instruction: null,
        priority_reason: null,
        is_intentional_overlap: false,
        original_activity_id: null,
        change_notes: null,
        created_at: "2026-12-05T10:00:00Z",
        updated_at: "2026-12-05T10:00:00Z",
      },
    ];

    const res = generateAdaptiveSchedule({
      startDateKey: "2026-12-07",
      daysCount: 1,
      timezone: "America/Fortaleza",
      preferences: prefs,
      disciplines,
      topics,
      evaluations: [],
      fullMockExams: [],
      reviews: [],
      existingActivities: existing,
    });

    expect(res.preservedCompletedCount).toBe(1);
    expect(res.overdueResolutionNotes.length).toBeGreaterThan(0);
    const totalDayWithPreserved =
      res.activities.reduce((s, a) => s + a.planned_minutes, 0) + 45;
    expect(totalDayWithPreserved).toBeLessThanOrEqual(360);
    // Nenhuma atividade gerada sobrepõe a concluída (17:00Z..17:45Z)
    for (const act of res.activities) {
      expect(
        hasTimeOverlap(
          new Date(act.start_time).getTime(),
          new Date(act.end_time).getTime(),
          [existing[0]]
        )
      ).toBe(false);
    }
  });

  it("respeita dias sem disponibilidade (ex: domingo off)", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const prefs = {
      ...makePreferences(),
      sunday_intensity: "off" as const,
      active_weekdays: [1, 2, 3, 4, 5, 6],
    };
    // 2026-12-13 é domingo
    const res = generateAdaptiveSchedule({
      startDateKey: "2026-12-13",
      daysCount: 1,
      timezone: "America/Fortaleza",
      preferences: prefs,
      disciplines,
      topics,
      evaluations: [],
      fullMockExams: [],
      reviews: [],
      existingActivities: [],
    });
    expect(res.activities).toHaveLength(0);
  });
});

describe("Temporizador e Pausas (20.2)", () => {
  it("inicia, pausa, retoma, restaura por timestamps e exclui pausas do estudo efetivo", () => {
    const start = startTimerSessionState({
      id: "sess-1",
      user_id: USER_ID,
      activity_id: null,
      discipline_id: null,
      topic_id: null,
      session_type: "theory_study",
      planned_minutes: 45,
      nowIso: "2026-12-08T17:00:00.000Z",
    });

    // Simula reload 10 minutos depois
    const snapRunning = computeTimerSnapshot(
      start.session,
      new Date("2026-12-08T17:10:00.000Z").getTime(),
      [
        {
          id: "e1",
          ...start.event,
          created_at: start.event.event_at,
        },
      ]
    );
    expect(snapRunning.effectiveSeconds).toBe(600);
    expect(snapRunning.pauseSeconds).toBe(0);

    // Pausa aos 10 minutos e fica 5 minutos pausado
    const paused = pauseTimerSessionState(
      start.session,
      "2026-12-08T17:10:00.000Z"
    );
    const snapPaused = computeTimerSnapshot(
      paused.session,
      new Date("2026-12-08T17:15:00.000Z").getTime(),
      [
        {
          id: "e2",
          ...paused.event,
          created_at: paused.event.event_at,
        },
      ]
    );
    expect(snapPaused.effectiveSeconds).toBe(600);
    expect(snapPaused.pauseSeconds).toBe(300);

    // Retoma aos 15 minutos e conclui aos 25 minutos (mais 10min efetivos -> 20min total efetivo, 5min pausa)
    const resumed = resumeTimerSessionState(
      paused.session,
      "2026-12-08T17:15:00.000Z",
      paused.event.event_at
    );
    const completed = completeTimerSessionState(
      resumed.session,
      "2026-12-08T17:25:00.000Z"
    );
    expect(completed.session.accumulated_effective_seconds).toBe(1200);
    expect(completed.session.accumulated_pause_seconds).toBe(300);

    // Reinício zera acumuladores e gera evento
    const reset = resetTimerSessionState(
      resumed.session,
      "2026-12-08T17:20:00.000Z"
    );
    expect(reset.session.accumulated_effective_seconds).toBe(0);
    expect(reset.event.event_type).toBe("reset");

    // Cancelamento preserva registro com status cancelled
    const cancelled = cancelTimerSessionState(
      resumed.session,
      "2026-12-08T17:20:00.000Z",
      "Imprevisto"
    );
    expect(cancelled.session.status).toBe("cancelled");
  });
});

describe("Avaliações, Simulados e Créditos Aero Simulados (20.3)", () => {
  it("calcula percentual pelo sistema e rejeita soma incompatível", () => {
    const disciplines = makeDisciplines();
    const prepared = prepareManualEvaluation({
      discipline_id: disciplines[0].id,
      evaluation_type: "aero_discipline_test",
      total_questions: 20,
      correct_answers: 15,
      wrong_answers: 5,
      percentage: 10, // deve ser ignorado em favor de 15/20 = 75%
    });
    expect(prepared.percentage).toBe(75);

    expect(() =>
      prepareManualEvaluation({
        discipline_id: disciplines[0].id,
        evaluation_type: "aero_discipline_test",
        total_questions: 20,
        correct_answers: 15,
        wrong_answers: 3, // soma 18 != 20
      })
    ).toThrow();
  });

  it("registra simulado completo e agrega sem dupla contagem", () => {
    const disciplines = makeDisciplines();
    const mockPrepared = prepareFullMockExam({
      exam_title: "Simulado Completo #1",
      occurred_at: "2026-12-08T15:00:00Z",
      sections: disciplines.map((d, idx) => ({
        discipline_id: d.id,
        total_questions: 20,
        correct_answers: 14 + (idx % 2),
      })),
    });

    expect(mockPrepared.exam.total_questions).toBe(100);
    expect(mockPrepared.exam.total_correct).toBe(72);
    expect(mockPrepared.exam.percentage).toBe(72);

    const examRow: FullMockExam = {
      id: "exam-1",
      user_id: USER_ID,
      ...mockPrepared.exam,
      created_at: "2026-12-08T15:00:00Z",
    };

    const sectionRows: Evaluation[] = mockPrepared.sections.map((s, idx) => ({
      id: `sec-${idx}`,
      user_id: USER_ID,
      full_mock_exam_id: "exam-1",
      ...s,
      created_at: "2026-12-08T15:00:00Z",
      updated_at: "2026-12-08T15:00:00Z",
    }));

    const agg = aggregateEvaluations(disciplines, sectionRows, [examRow]);
    // 1 evento global de simulado, 100 questões totais (NÃO 200!)
    expect(agg.totalAssessmentEvents).toBe(1);
    expect(agg.totalQuestionsAnswered).toBe(100);
    expect(agg.totalCorrectAnswered).toBe(72);
  });

  it("mantém saldo consistente de créditos e bloqueia saldo negativo", () => {
    const movements: AeroCreditMovement[] = [
      {
        id: "m1",
        user_id: USER_ID,
        movement_type: "credit_add",
        amount: 20,
        balance_after: 20,
        occurred_at: "2026-12-01T12:00:00Z",
        description: "Pacote inicial",
        evaluation_id: null,
        full_mock_exam_id: null,
        created_at: "2026-12-01T12:00:00Z",
      },
      {
        id: "m2",
        user_id: USER_ID,
        movement_type: "credit_use",
        amount: -3,
        balance_after: 17,
        occurred_at: "2026-12-02T12:00:00Z",
        description: "Simulado REG",
        evaluation_id: null,
        full_mock_exam_id: null,
        created_at: "2026-12-02T12:00:00Z",
      },
    ];
    expect(computeCreditBalance(movements)).toBe(17);
    expect(previewCreditMovement(17, "credit_use", 2)).toEqual({
      signedDelta: -2,
      balanceAfter: 15,
    });
    expect(() => previewCreditMovement(17, "credit_use", 18)).toThrow();
  });
});

describe("Sistema de Revisões Inteligentes (20.4)", () => {
  it("antecipa após desempenho baixo, exige amostra mínima para avançar e trata ausência de resultado", () => {
    const low = computeNextReviewDecision({
      baseDateKey: "2026-12-08",
      currentStepIndex: 2,
      accuracyPercentage: 45,
      questionsCount: 15,
    });
    expect(low.nextIntervalDays).toBe(1);
    expect(low.newLearningStatus).toBe("needs_reinforcement");

    const smallSample = computeNextReviewDecision({
      baseDateKey: "2026-12-08",
      currentStepIndex: 1,
      accuracyPercentage: 100,
      questionsCount: 2,
    });
    expect(smallSample.nextIntervalDays).toBe(3);
    expect(smallSample.newLearningStatus).not.toBe("mastered");

    const consistent = computeNextReviewDecision({
      baseDateKey: "2026-12-08",
      currentStepIndex: 2,
      accuracyPercentage: 90,
      questionsCount: 20,
      priorValidReviewsCount: 2,
    });
    expect(consistent.nextIntervalDays).toBe(14);
    expect(consistent.newLearningStatus).toBe("mastered");

    const noScore = computeNextReviewDecision({
      baseDateKey: "2026-12-08",
      currentStepIndex: 2,
      accuracyPercentage: null,
      questionsCount: null,
    });
    expect(noScore.nextIntervalDays).toBe(1);
    expect(noScore.newConfidence).toBe("low");
  });

  it("prioriza revisões vencidas antes das futuras", () => {
    const list: ReviewItem[] = [
      {
        id: "r-future",
        user_id: USER_ID,
        discipline_id: "d1",
        topic_id: "t1",
        scheduled_for: "2026-12-10",
        interval_days: 3,
        step_index: 1,
        status: "pending",
        reason: "Futura",
        completed_at: null,
        accuracy_percentage: null,
        questions_count: null,
        notes: null,
        created_at: "2026-12-07T00:00:00Z",
        updated_at: "2026-12-07T00:00:00Z",
      },
      {
        id: "r-overdue",
        user_id: USER_ID,
        discipline_id: "d1",
        topic_id: "t2",
        scheduled_for: "2026-12-06",
        interval_days: 1,
        step_index: 0,
        status: "pending",
        reason: "Atrasada",
        completed_at: null,
        accuracy_percentage: null,
        questions_count: null,
        notes: null,
        created_at: "2026-12-05T00:00:00Z",
        updated_at: "2026-12-05T00:00:00Z",
      },
    ];
    const sorted = prioritizeReviews(list, "2026-12-08");
    expect(sorted[0].id).toBe("r-overdue");
    expect(sorted[0].urgency).toBe("overdue");
  });
});

describe("Índice de Prontidão e Relatórios (20.5)", () => {
  it("não inventa estimativa quando não atinge critérios mínimos", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const prefs = makePreferences();

    const readiness = computeReadinessIndex({
      disciplines,
      topics,
      evaluations: [],
      fullMockExams: [],
      reviews: [],
      sessions: [],
      preferences: prefs,
      targetReadinessScore: 80,
      timezone: "America/Fortaleza",
      todayDateKey: "2026-12-08",
    });

    expect(readiness.hasMinimumData).toBe(false);
    expect(readiness.score).toBeNull();
    expect(readiness.message).toBe(INSUFFICIENT_DATA_MESSAGE);
    expect(readiness.timeToGoalEstimate.available).toBe(false);
    expect(readiness.timeToGoalEstimate.message).toBe(INSUFFICIENT_DATA_MESSAGE);
  });

  it("calcula prontidão de forma determinística, penaliza desequilíbrio e gera CSV/PDF", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const prefs = makePreferences();

    const evals: Evaluation[] = [];
    const dates = ["2026-12-01T15:00:00Z", "2026-12-03T15:00:00Z", "2026-12-06T15:00:00Z"];
    for (const [dIdx, d] of disciplines.entries()) {
      for (const [dtIdx, dt] of dates.entries()) {
        // Navegação (dIdx === 1) fica com 45% para testar penalidade de desequilíbrio
        const correct = dIdx === 1 ? 9 : 17;
        evals.push({
          id: `e-${d.code}-${dtIdx}`,
          user_id: USER_ID,
          full_mock_exam_id: null,
          discipline_id: d.id,
          module_id: null,
          topic_id: null,
          evaluation_type: "aero_discipline_test",
          source_platform: "Aero Simulados",
          occurred_at: dt,
          is_date_unknown: false,
          is_historical_reference: false,
          is_approximate: false,
          approximate_context: null,
          total_questions: 20,
          correct_answers: correct,
          wrong_answers: 20 - correct,
          percentage: (correct / 20) * 100,
          duration_minutes: 25,
          notes: null,
          difficulties: null,
          created_at: dt,
          updated_at: dt,
        });
      }
    }

    const fullExams: FullMockExam[] = [1, 2].map((n) => ({
      id: `fm-${n}`,
      user_id: USER_ID,
      source_platform: "Aero Simulados",
      exam_title: `Simulado ${n}`,
      occurred_at: `2026-12-0${n + 4}T15:00:00Z`,
      total_questions: 100,
      total_correct: 78,
      total_wrong: 22,
      percentage: 78,
      duration_minutes: 130,
      notes: null,
      difficulties: null,
      created_at: `2026-12-0${n + 4}T15:00:00Z`,
    }));

    const readiness = computeReadinessIndex({
      disciplines,
      topics,
      evaluations: evals,
      fullMockExams: fullExams,
      reviews: [],
      sessions: [],
      preferences: prefs,
      targetReadinessScore: 80,
      timezone: "America/Fortaleza",
      todayDateKey: "2026-12-08",
      nowMs: new Date("2026-12-08T15:00:00Z").getTime(),
    });

    expect(readiness.hasMinimumData).toBe(true);
    expect(readiness.score).not.toBeNull();
    expect(readiness.imbalancePenaltyApplied).toBeGreaterThan(10);
    // Categorias sem dados (revisões) recebem effectiveWeight 0, não nota zero
    const reviewComp = readiness.components.find((c) => c.key === "review_retention")!;
    expect(reviewComp.value).toBeNull();
    expect(reviewComp.effectiveWeight).toBe(0);

    const report = buildPeriodReport({
      periodLabel: "Semana Teste",
      startDateKey: "2026-12-01",
      endDateKey: "2026-12-08",
      timezone: "America/Fortaleza",
      disciplines,
      topics,
      activities: [],
      sessions: [],
      evaluations: evals,
      fullMockExams: fullExams,
      reviews: [],
      preferences: prefs,
      targetReadinessScore: 80,
    });

    const csv = exportReportToCsv(report);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Navegação Aérea");

    const pdf = exportReportToPdfBuffer(report);
    expect(pdf.byteLength).toBeGreaterThan(500);
  });
});

describe("Guia Semanal PPA, Fórmulas e Simulados Diários (Seções 1, 7 e 8)", () => {
  it("aplica organização semanal obrigatória (Seg=REG, Ter=MET, Qua=NAV, Qui=TV, Sex=CTA, Sáb=Misto, Dom=Recuperação) encerrando todo dia com simulado", () => {
    const disciplines = makeDisciplines();
    const topics = makeTopics(disciplines);
    const prefs: StudyPreferences = { ...makePreferences(), schedule_mode: "guided_weekly" };

    // 2026-12-07 é segunda-feira; 2026-12-13 é domingo
    const result = generateAdaptiveSchedule({
      startDateKey: "2026-12-07",
      daysCount: 7,
      timezone: "America/Fortaleza",
      preferences: prefs,
      disciplines,
      topics,
      evaluations: [],
      fullMockExams: [],
      reviews: [],
      existingActivities: [],
    });

    const expectedByDate: Array<[string, string | null]> = [
      ["2026-12-07", "REG"],
      ["2026-12-08", "MET"],
      ["2026-12-09", "NAV"],
      ["2026-12-10", "TV"],
      ["2026-12-11", "CTA"],
    ];

    for (const [dateKey, expectedCode] of expectedByDate) {
      const dayStudy = result.activities.filter(
        (a) => a.activity_date === dateKey && a.activity_type !== "break"
      );
      expect(dayStudy.length).toBeGreaterThan(1);
      const disc = disciplines.find((d) => d.code === expectedCode)!;
      expect(dayStudy.every((a) => a.discipline_id === disc.id)).toBe(true);
      expect(dayStudy[dayStudy.length - 1].activity_type).toBe("aero_mock_exam");
    }

    // Sábado (misto) e Domingo (recuperação) também terminam com aero_mock_exam
    for (const weekendDate of ["2026-12-12", "2026-12-13"]) {
      const dayStudy = result.activities.filter(
        (a) => a.activity_date === weekendDate && a.activity_type !== "break"
      );
      expect(dayStudy.length).toBeGreaterThanOrEqual(2);
      expect(dayStudy[dayStudy.length - 1].activity_type).toBe("aero_mock_exam");
    }

    const monRule = getDailyPlanForDate("2026-12-07", "America/Fortaleza", DEFAULT_DAILY_STUDY_PLAN);
    expect(monRule.subject_code).toBe("REG");

    const missionPending = getDailyMissionStatus({
      dateKey: "2026-12-07",
      timezone: "America/Fortaleza",
      planRows: DEFAULT_DAILY_STUDY_PLAN,
      mockExams: [],
    });
    expect(missionPending.matchingExamCompleted).toBe(false);

    const missionDone = getDailyMissionStatus({
      dateKey: "2026-12-07",
      timezone: "America/Fortaleza",
      planRows: DEFAULT_DAILY_STUDY_PLAN,
      mockExams: [
        {
          id: "m1",
          user_id: USER_ID,
          exam_date: "2026-12-07",
          subject_code: "REG",
          exam_type: "daily_subject",
          difficulty_filter: "all",
          topic_slug: null,
          question_count: 10,
          correct_count: 8,
          wrong_count: 2,
          score: 80,
          duration_seconds: 420,
          status: "completed",
          started_at: "2026-12-07T19:00:00Z",
          completed_at: "2026-12-07T19:07:00Z",
          created_at: "2026-12-07T19:00:00Z",
        },
      ],
    });
    expect(missionDone.matchingExamCompleted).toBe(true);
    expect(missionDone.latestTodayScore).toBe(80);
  });

  it("calcula corretamente fórmulas aeronáuticas passo a passo da Seção 7 e ranqueia tópicos fracos", () => {
    const navEst = solveEstimatedNavigation({
      solveFor: "T",
      distanceNm: 165,
      speedKt: 110,
      minutes: 0,
      fuelBurnLph: 36,
      usableFuelL: 140,
    });
    expect(navEst.result).toContain("1h 30min");
    expect(navEst.result).toContain("54.0 L");

    const coords = solveCoordinatesAndTime({
      latDegDiff: 3,
      latMinDiff: 30,
      lonDegDiff: 15,
      lonDirection: "W",
      baseUtcMinutes: 17 * 60 + 30,
      timezoneOffsetHours: -3,
    });
    expect(coords.result).toContain("210 NM");
    expect(coords.result).toContain("14:30");

    const wind = solveWindTriangle({
      courseDeg: 90,
      tasKt: 120,
      windFromDeg: 90,
      windSpeedKt: 20,
    });
    expect(wind.result).toContain("GS = 100.0 kt");
    expect(wind.result).toContain("090°");

    const scale = solveChartScale({ mapDistanceCm: 10, scaleDenominator: 1000000 });
    expect(scale.result).toContain("100.00 km");

    const alt = solveAltitudesAndPerformance({
      elevationFt: 2000,
      qnhHpa: 1003.2,
      oatCelsius: 31,
    });
    expect(alt.result).toContain("2.300 ft");
    expect(alt.warning).toContain("POH");

    const weak = computeWeakTopics(
      [
        {
          id: "sp1",
          user_id: USER_ID,
          subject_code: "NAV",
          topic_slug: "nav-vento",
          topic_title: "Triângulo do Vento",
          status: "needs_review",
          mastery_level: 40,
          attempts_count: 5,
          correct_count: 2,
          wrong_count: 3,
          last_studied_at: "2026-12-07T18:00:00Z",
          updated_at: "2026-12-07T18:00:00Z",
        },
        {
          id: "sp2",
          user_id: USER_ID,
          subject_code: "REG",
          topic_slug: "reg-luzes",
          topic_title: "Luzes",
          status: "mastered",
          mastery_level: 100,
          attempts_count: 4,
          correct_count: 4,
          wrong_count: 0,
          last_studied_at: "2026-12-07T18:00:00Z",
          updated_at: "2026-12-07T18:00:00Z",
        },
      ],
      []
    );
    expect(weak[0].topic_slug).toBe("nav-vento");
    expect(weak[0].errorRatePercent).toBe(60);
  });

  it("alterna teoria e questões entre tópicos distintos mesmo com acurácia histórica baixa", () => {
    const disciplines = makeDisciplines();
    const baseTopic = makeTopics(disciplines)[0];
    const regTopics: SyllabusTopic[] = Array.from({ length: 6 }, (_, idx) => ({
      ...baseTopic,
      id: `21000000-0000-4000-8000-00000000000${idx + 1}`,
      title: `Tópico REG ${idx + 1}`,
      sort_order: idx + 1,
    }));
    const prefs: StudyPreferences = { ...makePreferences(), schedule_mode: "guided_weekly" };

    const result = generateAdaptiveSchedule({
      startDateKey: "2026-12-07",
      daysCount: 1,
      timezone: "America/Fortaleza",
      preferences: prefs,
      disciplines,
      topics: regTopics,
      evaluations: [],
      fullMockExams: [],
      reviews: [],
      existingActivities: [],
    });

    const regularBlocks = result.activities.filter(
      (a) => a.activity_type !== "break" && a.activity_type !== "aero_mock_exam"
    );
    expect(regularBlocks.length).toBeGreaterThanOrEqual(4);
    const topicIds = regularBlocks.map((b) => b.topic_id);
    expect(new Set(topicIds).size).toBe(regularBlocks.length);
    expect(regularBlocks.some((b) => b.activity_type === "theory_study")).toBe(true);
    expect(regularBlocks.some((b) => b.activity_type === "aero_questions")).toBe(true);
  });
});
