import {
  addDaysToDateKey,
  diffDaysDateKeys,
  getWeekdayFromDateKey,
  toDateKeyInTimezone,
  zonedDateTimeToUtc,
} from "@/lib/timezone";
import { aggregateEvaluations } from "@/domain/evaluations-engine";
import { getDailyPlanForDate } from "@/domain/daily-guide-engine";
import type {
  ActivityType,
  AlgorithmWeights,
  Discipline,
  Evaluation,
  FullMockExam,
  ReviewItem,
  ScheduleActivity,
  StudyPreferences,
  StudySession,
  SyllabusTopic,
} from "@/types/domain";

export const SCHEDULE_ALGORITHM_VERSION = "1.0.0";

export const DEFAULT_ALGORITHM_WEIGHTS: AlgorithmWeights = {
  insufficient_performance: 30,
  review_urgency: 25,
  error_recurrence: 15,
  uncovered_content: 15,
  manual_priority: 10,
  days_without_contact: 5,
};

export interface DisciplinePriorityBreakdown {
  disciplineId: string;
  code: Discipline["code"];
  name: string;
  score: number; // 0..100
  factors: {
    insufficient_performance: number; // 0..100
    review_urgency: number; // 0..100
    error_recurrence: number; // 0..100
    uncovered_content: number; // 0..100
    manual_priority: number; // 0..100
    days_without_contact: number; // 0..100
  };
  effectiveAccuracy: number | null;
  accuracySource: "recent_real" | "historical_provisional" | "unknown";
  reasons: string[];
  targetSharePercent: number;
}

export interface GeneratedActivityDraft {
  discipline_id: string | null;
  module_id: string | null;
  topic_id: string | null;
  activity_date: string;
  start_time: string;
  end_time: string;
  planned_minutes: number;
  activity_type: ActivityType;
  status: "pending";
  title: string;
  objective_instruction: string;
  priority_reason: string;
  is_intentional_overlap: boolean;
}

export interface ScheduleGenerationOutput {
  activities: GeneratedActivityDraft[];
  priorities: DisciplinePriorityBreakdown[];
  preservedCompletedCount: number;
  overdueResolutionNotes: string[];
  totalReservedMinutes: number;
  totalEffectiveStudyMinutes: number;
  totalBreakMinutes: number;
  summary: string;
}

export interface WeeklyAdaptationAnalysis {
  weekStart: string;
  weekEnd: string;
  mostImprovedDisciplineId: string | null;
  lowestDisciplineId: string | null;
  highErrorTopics: Array<{ topicId: string; title: string; disciplineCode: string; totalErrors: number }>;
  topicsNeedingReview: Array<{ topicId: string; title: string; scheduledFor: string }>;
  plannedMinutes: number;
  completedMinutes: number;
  adherencePercent: number;
  minutesByDiscipline: Record<string, number>;
  recommendations: string[];
  proposedShareAdjustments: Array<{
    disciplineId: string;
    code: string;
    name: string;
    proposedSharePercent: number;
    reason: string;
  }>;
}

function normalizeWeights(weights: AlgorithmWeights): AlgorithmWeights {
  const sum =
    weights.insufficient_performance +
    weights.review_urgency +
    weights.error_recurrence +
    weights.uncovered_content +
    weights.manual_priority +
    weights.days_without_contact;
  if (sum <= 0) return DEFAULT_ALGORITHM_WEIGHTS;
  const k = 100 / sum;
  return {
    insufficient_performance: weights.insufficient_performance * k,
    review_urgency: weights.review_urgency * k,
    error_recurrence: weights.error_recurrence * k,
    uncovered_content: weights.uncovered_content * k,
    manual_priority: weights.manual_priority * k,
    days_without_contact: weights.days_without_contact * k,
  };
}

/**
 * Calcula pontuação transparente (0..100) e justificativas para cada uma das 5 disciplinas.
 */
export function computeDisciplinePriorities(params: {
  disciplines: Discipline[];
  topics: SyllabusTopic[];
  evaluations: Evaluation[];
  fullMockExams: FullMockExam[];
  reviews: ReviewItem[];
  weights?: AlgorithmWeights;
  todayDateKey: string;
  nowMs?: number;
}): DisciplinePriorityBreakdown[] {
  const nowMs = params.nowMs ?? Date.now();
  const w = normalizeWeights(params.weights ?? DEFAULT_ALGORITHM_WEIGHTS);
  const agg = aggregateEvaluations(
    params.disciplines,
    params.evaluations,
    params.fullMockExams,
    nowMs
  );

  const activeDisciplines = params.disciplines.filter((d) => !d.archived_at);
  const maxManual = Math.max(
    1,
    ...activeDisciplines.map((d) => d.manual_priority_weight)
  );

  const rawBreakdowns: Omit<DisciplinePriorityBreakdown, "targetSharePercent">[] =
    activeDisciplines.map((disc) => {
      const discAgg = agg.byDiscipline[disc.id];
      const discTopics = params.topics.filter(
        (t) => t.discipline_id === disc.id && !t.archived_at
      );
      const discReviews = params.reviews.filter(
        (r) =>
          r.discipline_id === disc.id &&
          (r.status === "pending" || r.status === "rescheduled")
      );

      // 1. Desempenho insuficiente (0..100)
      let effectiveAccuracy: number | null = null;
      let accuracySource: DisciplinePriorityBreakdown["accuracySource"] = "unknown";
      let insufficientScore = 55; // Desconhecido recebe atenção moderada (não zero e não máximo)

      if (discAgg && discAgg.recentWeightedAccuracy !== null) {
        effectiveAccuracy = discAgg.recentWeightedAccuracy;
        accuracySource = "recent_real";
        // Meta de banca é 70%; abaixo de 70% sobe fortemente, acima de 85% reduz prioridade
        insufficientScore = Math.max(
          0,
          Math.min(100, ((90 - effectiveAccuracy) / 60) * 100)
        );
      } else if (discAgg && discAgg.historicalReferenceAccuracy !== null) {
        effectiveAccuracy = discAgg.historicalReferenceAccuracy;
        accuracySource = "historical_provisional";
        // Referência histórica tem menor confiança, mas orienta início
        insufficientScore = Math.max(
          15,
          Math.min(95, ((90 - effectiveAccuracy) / 60) * 90)
        );
      }

      // 2. Urgência de revisão (0..100)
      const overdueCount = discReviews.filter(
        (r) => r.scheduled_for < params.todayDateKey
      ).length;
      const dueTodayCount = discReviews.filter(
        (r) => r.scheduled_for === params.todayDateKey
      ).length;
      const reviewUrgencyScore = Math.min(
        100,
        overdueCount * 35 + dueTodayCount * 20
      );

      // 3. Recorrência de erros (0..100)
      const topicErrors = discTopics.reduce((s, t) => s + t.total_errors, 0);
      const evalErrors = discAgg?.totalWrong ?? 0;
      const errorRatePenalty =
        discAgg && discAgg.totalQuestions >= 5
          ? Math.min(100, (evalErrors / discAgg.totalQuestions) * 140)
          : Math.min(80, topicErrors * 8);
      const reinforcementTopics = discTopics.filter(
        (t) => t.learning_status === "needs_reinforcement"
      ).length;
      const errorRecurrenceScore = Math.min(
        100,
        errorRatePenalty * 0.7 + reinforcementTopics * 15
      );

      // 4. Cobertura de conteúdo / não estudado (0..100)
      const totalTopics = discTopics.length;
      const uncoveredTopics = discTopics.filter(
        (t) => t.learning_status === "not_started" || t.learning_status === "planned"
      ).length;
      const nonMasteredTopics = discTopics.filter(
        (t) => t.learning_status !== "mastered"
      ).length;
      const uncoveredScore =
        totalTopics > 0
          ? Math.min(
              100,
              (uncoveredTopics / totalTopics) * 70 +
                (nonMasteredTopics / totalTopics) * 30
            )
          : 50;

      // 5. Prioridade manual / inicial (0..100)
      // Reduz gradualmente influência da prioridade inicial se houver >= 3 avaliações reais e desempenho >= 75%
      let manualFactor = (disc.manual_priority_weight / maxManual) * 100;
      if (
        disc.is_initial_highest_priority &&
        discAgg &&
        discAgg.validEvaluationCount >= 3 &&
        (discAgg.recentWeightedAccuracy ?? 0) >= 75
      ) {
        manualFactor = Math.min(manualFactor, 55);
      }

      // 6. Dias sem contato (0..100)
      const lastDates: number[] = [];
      for (const t of discTopics) {
        if (t.last_studied_at) lastDates.push(new Date(t.last_studied_at).getTime());
        if (t.last_reviewed_at) lastDates.push(new Date(t.last_reviewed_at).getTime());
      }
      if (discAgg && discAgg.validEvaluationCount > 0) {
        const latestReal = params.evaluations
          .filter((e) => e.discipline_id === disc.id && !e.is_historical_reference && e.occurred_at)
          .sort((a, b) => new Date(b.occurred_at!).getTime() - new Date(a.occurred_at!).getTime())[0];
        if (latestReal?.occurred_at) {
          lastDates.push(new Date(latestReal.occurred_at).getTime());
        }
      }
      const latestTouchMs = lastDates.length > 0 ? Math.max(...lastDates) : null;
      const daysSinceTouch = latestTouchMs
        ? Math.max(0, (nowMs - latestTouchMs) / 86_400_000)
        : 10;
      const daysWithoutContactScore = Math.min(100, (daysSinceTouch / 10) * 100);

      const finalScore =
        (insufficientScore * w.insufficient_performance +
          reviewUrgencyScore * w.review_urgency +
          errorRecurrenceScore * w.error_recurrence +
          uncoveredScore * w.uncovered_content +
          manualFactor * w.manual_priority +
          daysWithoutContactScore * w.days_without_contact) /
        100;

      const reasons: string[] = [];
      if (accuracySource === "recent_real" && effectiveAccuracy !== null) {
        if (effectiveAccuracy < 70) {
          reasons.push(
            `Desempenho recente em ${effectiveAccuracy.toFixed(1)}% (abaixo dos 70% de referência ANAC)`
          );
        } else {
          reasons.push(`Desempenho recente ponderado de ${effectiveAccuracy.toFixed(1)}%`);
        }
      } else if (accuracySource === "historical_provisional" && effectiveAccuracy !== null) {
        reasons.push(
          `Referência histórica provisória de ${effectiveAccuracy.toFixed(0)}% (sem avaliações recentes registradas)`
        );
      } else {
        reasons.push("Desempenho ainda desconhecido — precisa de avaliação diagnóstica");
      }

      if (overdueCount > 0) {
        reasons.push(`${overdueCount} revisão(ões) vencida(s)`);
      } else if (dueTodayCount > 0) {
        reasons.push(`${dueTodayCount} revisão(ões) prevista(s) para hoje`);
      }

      if (reinforcementTopics > 0) {
        reasons.push(`${reinforcementTopics} assunto(s) marcados para reforço`);
      }
      if (disc.manual_priority_weight > 1.0) {
        reasons.push("Prioridade manual elevada pelo estudante");
      }
      if (daysSinceTouch >= 5) {
        reasons.push(`${Math.round(daysSinceTouch)} dias sem contato recente`);
      }

      return {
        disciplineId: disc.id,
        code: disc.code,
        name: disc.name,
        score: Math.round(finalScore * 100) / 100,
        factors: {
          insufficient_performance: Math.round(insufficientScore * 10) / 10,
          review_urgency: Math.round(reviewUrgencyScore * 10) / 10,
          error_recurrence: Math.round(errorRecurrenceScore * 10) / 10,
          uncovered_content: Math.round(uncoveredScore * 10) / 10,
          manual_priority: Math.round(manualFactor * 10) / 10,
          days_without_contact: Math.round(daysWithoutContactScore * 10) / 10,
        },
        effectiveAccuracy,
        accuracySource,
        reasons,
      };
    });

  // Distribuição proporcional com piso mínimo (10%) e teto máximo configurável (padrão 35%)
  return allocateSharesWithBounds(rawBreakdowns, 35);
}

/**
 * Converte pontuações em percentuais de distribuição respeitando piso (mín 10%) e teto (máx capPercent, padrão 35%).
 */
export function allocateSharesWithBounds(
  items: Omit<DisciplinePriorityBreakdown, "targetSharePercent">[],
  maxSharePercent: number = 35
): DisciplinePriorityBreakdown[] {
  if (items.length === 0) return [];
  const minShare = Math.min(10, Math.floor(100 / items.length));
  const cap = Math.max(Math.ceil(100 / items.length), maxSharePercent);

  const totalScore = items.reduce((s, i) => s + Math.max(1, i.score), 0);
  let shares = items.map((i) => (Math.max(1, i.score) / totalScore) * 100);

  // Projeção iterativa para respeitar [minShare, cap] com soma = 100
  for (let iter = 0; iter < 15; iter++) {
    let excess = 0;
    const freeIndices: number[] = [];

    shares = shares.map((s, idx) => {
      if (s > cap) {
        excess += s - cap;
        return cap;
      }
      if (s < minShare) {
        excess -= minShare - s;
        return minShare;
      }
      freeIndices.push(idx);
      return s;
    });

    if (Math.abs(excess) < 0.01 || freeIndices.length === 0) break;

    const freeSum = freeIndices.reduce((s, idx) => s + shares[idx], 0);
    for (const idx of freeIndices) {
      shares[idx] += freeSum > 0 ? (shares[idx] / freeSum) * excess : excess / freeIndices.length;
    }
  }

  return items
    .map((item, idx) => ({
      ...item,
      targetSharePercent: Math.round(shares[idx] * 100) / 100,
    }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Verifica se há sobreposição de horário entre uma atividade candidata e atividades existentes.
 */
export function hasTimeOverlap(
  candidateStartMs: number,
  candidateEndMs: number,
  existing: Array<{ start_time: string; end_time: string; status: string; is_intentional_overlap?: boolean }>
): boolean {
  return existing.some((act) => {
    if (act.status === "cancelled" || act.status === "skipped" || act.is_intentional_overlap) {
      return false;
    }
    const s = new Date(act.start_time).getTime();
    const e = new Date(act.end_time).getTime();
    return candidateStartMs < e && candidateEndMs > s;
  });
}

/**
 * Gera cronograma diário ou multi-dia (ex: 7 dias), preservando atividades já concluídas/em andamento,
 * separando pausas do tempo efetivo de estudo e evitando carga diária impossível por tarefas atrasadas.
 */
export function generateAdaptiveSchedule(params: {
  startDateKey: string;
  daysCount: number;
  timezone: string;
  preferences: StudyPreferences;
  disciplines: Discipline[];
  topics: SyllabusTopic[];
  evaluations: Evaluation[];
  fullMockExams: FullMockExam[];
  reviews: ReviewItem[];
  existingActivities: ScheduleActivity[];
  nowMs?: number;
}): ScheduleGenerationOutput {
  const nowMs = params.nowMs ?? Date.now();
  const priorities = computeDisciplinePriorities({
    disciplines: params.disciplines,
    topics: params.topics,
    evaluations: params.evaluations,
    fullMockExams: params.fullMockExams,
    reviews: params.reviews,
    weights: params.preferences.algorithm_weights,
    todayDateKey: params.startDateKey,
    nowMs,
  });

  // Ajusta teto conforme preferência do usuário
  const boundedPriorities = allocateSharesWithBounds(
    priorities,
    params.preferences.max_subject_share_percent
  );

  const overdueActivities = params.existingActivities.filter(
    (a) =>
      a.activity_date < params.startDateKey &&
      a.status === "pending" &&
      a.activity_type !== "break"
  );
  const overdueResolutionNotes: string[] = [];
  if (overdueActivities.length > 0) {
    overdueResolutionNotes.push(
      `${overdueActivities.length} atividade(s) pendente(s) de dias anteriores não foram empilhadas automaticamente; o algoritmo reabsorveu apenas os assuntos prioritários dentro da carga real disponível.`
    );
  }

  const preservedActivities = params.existingActivities.filter(
    (a) =>
      a.status === "completed" ||
      a.status === "in_progress" ||
      a.status === "rescheduled"
  );
  const preservedCompletedCount = preservedActivities.filter(
    (a) => a.activity_date >= params.startDateKey && a.status === "completed"
  ).length;

  const generated: GeneratedActivityDraft[] = [];
  let totalReservedMinutes = 0;
  let totalEffectiveStudyMinutes = 0;
  let totalBreakMinutes = 0;

  // Contador semanal de blocos por disciplina para garantir contato com todas as 5 matérias
  const plannedMinutesByDiscipline = new Map<string, number>();
  for (const p of boundedPriorities) plannedMinutesByDiscipline.set(p.disciplineId, 0);

  const pendingReviews = params.reviews
    .filter((r) => r.status === "pending" || r.status === "rescheduled")
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for));
  const usedReviewIds = new Set<string>();
  const usedTopicIds = new Set<string>();

  const pickNextTopic = <
    T extends {
      id: string;
      learning_status: string;
      total_errors: number;
    },
  >(
    topics: T[],
    preferErrors = false
  ): T | undefined => {
    const unused = topics.filter((t) => !usedTopicIds.has(t.id));
    if (unused.length === 0) {
      for (const t of topics) usedTopicIds.delete(t.id);
    }
    const pool = unused.length > 0 ? unused : topics;
    const picked = preferErrors
      ? pool.find((t) => t.learning_status === "needs_reinforcement") ??
        pool.find((t) => t.total_errors > 0) ??
        pool[0]
      : pool.find((t) => t.learning_status === "needs_reinforcement") ??
        pool.find((t) => t.learning_status === "studying") ??
        pool.find((t) => t.learning_status === "not_started") ??
        pool.find((t) => t.learning_status !== "mastered") ??
        pool[0];
    if (picked) usedTopicIds.add(picked.id);
    return picked;
  };

  for (let dayOffset = 0; dayOffset < params.daysCount; dayOffset++) {
    const dateKey = addDaysToDateKey(params.startDateKey, dayOffset);
    const weekday = getWeekdayFromDateKey(dateKey, params.timezone);

    if (!params.preferences.active_weekdays.includes(weekday)) {
      continue;
    }

    const isSunday = weekday === 0;
    if (isSunday && params.preferences.sunday_intensity === "off") {
      continue;
    }

    const totalDayBudget = isSunday
      ? params.preferences.sunday_total_minutes
      : params.preferences.daily_total_minutes;

    if (totalDayBudget < params.preferences.session_minutes) {
      continue;
    }

    const dayPreserved = preservedActivities.filter((a) => a.activity_date === dateKey);
    const alreadyPreservedMinutes = dayPreserved.reduce(
      (s, a) => s + a.planned_minutes,
      0
    );

    let remainingBudget = Math.max(0, totalDayBudget - alreadyPreservedMinutes);
    const startHHmm = params.preferences.default_start_time.slice(0, 5);
    let cursorMs = zonedDateTimeToUtc(dateKey, startHHmm, params.timezone).getTime();
    const dayEndLimitMs = cursorMs + totalDayBudget * 60_000;

    let studyCycleCount = 0;
    const scheduleMode = params.preferences.schedule_mode ?? "guided_weekly";
    const dailyRule = getDailyPlanForDate(dateKey, params.timezone);
    const guidedDisciplinePriority =
      dailyRule.subject_code
        ? boundedPriorities.find((p) => p.code === dailyRule.subject_code) ?? null
        : null;
    let dailyMockPlaced = false;

    while (
      remainingBudget >= params.preferences.session_minutes &&
      cursorMs + params.preferences.session_minutes * 60_000 <= dayEndLimitMs
    ) {
      // Avança cursor caso conflite com atividade preservada
      const sessionMs = params.preferences.session_minutes * 60_000;
      const conflicting = dayPreserved.find((act) => {
        const s = new Date(act.start_time).getTime();
        const e = new Date(act.end_time).getTime();
        return cursorMs < e && cursorMs + sessionMs > s;
      });
      if (conflicting) {
        cursorMs = new Date(conflicting.end_time).getTime();
        continue;
      }

      // Verifica se este é o último bloco possível do dia (para encerrar o dia com simulado obrigatório no modo guided_weekly)
      const nextBreakEst =
        (studyCycleCount + 1) % params.preferences.long_break_every_cycles === 0
          ? params.preferences.long_break_minutes
          : params.preferences.short_break_minutes;
      const hasRoomForAnotherBlockAfterThis =
        remainingBudget >= params.preferences.session_minutes * 2 + nextBreakEst &&
        cursorMs + (params.preferences.session_minutes * 2 + nextBreakEst) * 60_000 <= dayEndLimitMs;
      const isLastStudyBlockOfDay = !hasRoomForAnotherBlockAfterThis;

      // Escolhe disciplina: no modo guided_weekly segue o Plano Semanal (Seg=REG, Ter=MET, Qua=NAV, Qui=TV, Sex=CTA); no modo adaptive usa targetSharePercent
      const totalPlannedSoFar = Math.max(
        1,
        Array.from(plannedMinutesByDiscipline.values()).reduce((s, v) => s + v, 0)
      );

      let chosenPriority = boundedPriorities[0];
      if (scheduleMode === "guided_weekly" && guidedDisciplinePriority) {
        chosenPriority = guidedDisciplinePriority;
      } else {
        let bestDeficit = -Infinity;
        for (const p of boundedPriorities) {
          const currentMin = plannedMinutesByDiscipline.get(p.disciplineId) ?? 0;
          const currentShare = (currentMin / totalPlannedSoFar) * 100;
          const deficit = p.targetSharePercent - currentShare + p.score * 0.01;
          if (deficit > bestDeficit) {
            bestDeficit = deficit;
            chosenPriority = p;
          }
        }
      }

      if (!chosenPriority) break;

      const discTopics = params.topics.filter(
        (t) => t.discipline_id === chosenPriority.disciplineId && !t.archived_at
      );

      // Verifica se há revisão vencida ou prevista para a disciplina escolhida (ou qualquer revisão vencida urgente)
      const matchingReview =
        pendingReviews.find(
          (r) =>
            !usedReviewIds.has(r.id) &&
            r.discipline_id === chosenPriority.disciplineId &&
            r.scheduled_for <= dateKey
        ) ??
        pendingReviews.find(
          (r) => !usedReviewIds.has(r.id) && r.scheduled_for < dateKey
        );

      let activityType: ActivityType = "theory_study";
      let chosenTopic: SyllabusTopic | undefined;
      let objectiveInstruction = "";
      let title = "";

      if (scheduleMode === "guided_weekly" && isLastStudyBlockOfDay && !dailyMockPlaced) {
        dailyMockPlaced = true;
        activityType = "aero_mock_exam";
        if (dailyRule.exam_mode === "mixed") {
          title = "Simulado Diário PPA — Misto das 5 Matérias (Obrigatório)";
          objectiveInstruction =
            "Encerrar o sábado com simulado misto (REG, MET, NAV, TV, CTA), registrar nota, tempo, erros e explicação de cada questão.";
          chosenTopic = undefined;
        } else if (dailyRule.exam_mode === "recovery") {
          title = "Simulado Diário PPA — Curto de Revisão/Recuperação (Obrigatório)";
          objectiveInstruction =
            "Encerrar o domingo com simulado curto (misto ou focado nos assuntos com maior taxa de erro) e revisar o gabarito comentado.";
          chosenTopic = undefined;
        } else {
          title = `Simulado Diário PPA — ${chosenPriority.code} (Obrigatório)`;
          objectiveInstruction = `Terminar o estudo de ${chosenPriority.name} com simulado de ${chosenPriority.code} (5, 10, 20 ou personalizado), conferindo gabarito e explicações.`;
          chosenTopic =
            discTopics.find((t) => t.learning_status === "needs_reinforcement") ?? discTopics[0];
        }
      } else if (matchingReview) {
        usedReviewIds.add(matchingReview.id);
        activityType = "review";
        chosenTopic = discTopics.find((t) => t.id === matchingReview.topic_id) ??
          params.topics.find((t) => t.id === matchingReview.topic_id);
        title = `Revisão: ${chosenTopic?.title ?? chosenPriority.name}`;
        objectiveInstruction = `Revisar anotações e erros anteriores. Motivo: ${matchingReview.reason}`;
      } else if (scheduleMode === "guided_weekly" && (dailyRule.exam_mode === "mixed" || dailyRule.exam_mode === "recovery")) {
        activityType = "review";
        chosenTopic = pickNextTopic(discTopics, true);
        title =
          dailyRule.exam_mode === "mixed"
            ? `Revisão Geral (${chosenPriority.code}): ${chosenTopic?.title ?? chosenPriority.name}`
            : `Revisão Leve (${chosenPriority.code}): ${chosenTopic?.title ?? chosenPriority.name}`;
        objectiveInstruction =
          dailyRule.exam_mode === "mixed"
            ? "Revisar os erros da semana, fórmulas e anotações antes do simulado misto."
            : "Revisão curta e direcionada dos assuntos com maior taxa de erro.";
      } else if (
        studyCycleCount % 3 === 2 ||
        (chosenPriority.effectiveAccuracy !== null &&
          chosenPriority.effectiveAccuracy < 55 &&
          studyCycleCount % 2 === 1)
      ) {
        // Alterna prática de questões da aula / Aero Simulados
        activityType =
          isSunday && studyCycleCount === 0 && params.preferences.sunday_intensity === "moderate"
            ? "aero_mock_exam"
            : "aero_questions";
        chosenTopic = pickNextTopic(discTopics, true);
        title =
          activityType === "aero_mock_exam"
            ? `Simulado — ${chosenPriority.code}`
            : `Exercícios do Assunto — ${chosenTopic?.title ?? chosenPriority.name}`;
        objectiveInstruction =
          "Resolver exercícios do assunto estudado, conferir explicação de cada alternativa e registrar dificuldades.";
      } else {
        // Estudo dirigido de assunto não iniciado, em estudo ou necessitando reforço
        chosenTopic = pickNextTopic(discTopics, false);

        activityType =
          chosenTopic?.learning_status === "needs_reinforcement"
            ? "notes_summary"
            : "theory_study";
        title = `${chosenPriority.code}: ${chosenTopic?.title ?? chosenPriority.name}`;
        objectiveInstruction =
          chosenTopic?.learning_status === "needs_reinforcement"
            ? "Consolidar pontos de erro, revisar conceitos-chave e produzir resumo objetivo."
            : "Estudar teoria do assunto, exemplos resolvidos passo a passo e preparar fixação por exercícios.";
      }

      const endMs = cursorMs + sessionMs;
      const disciplineIdUsed =
        scheduleMode === "guided_weekly" &&
        activityType === "aero_mock_exam" &&
        (dailyRule.exam_mode === "mixed" || dailyRule.exam_mode === "recovery")
          ? null
          : chosenTopic?.discipline_id ?? chosenPriority.disciplineId;

      generated.push({
        discipline_id: disciplineIdUsed,
        module_id: chosenTopic?.module_id ?? null,
        topic_id: chosenTopic?.id ?? null,
        activity_date: dateKey,
        start_time: new Date(cursorMs).toISOString(),
        end_time: new Date(endMs).toISOString(),
        planned_minutes: params.preferences.session_minutes,
        activity_type: activityType,
        status: "pending",
        title,
        objective_instruction: objectiveInstruction,
        priority_reason:
          scheduleMode === "guided_weekly"
            ? `${dailyRule.weekday_label}: ${dailyRule.focus_title}`
            : chosenPriority.reasons.slice(0, 2).join(" • "),
        is_intentional_overlap: false,
      });

      if (disciplineIdUsed) {
        plannedMinutesByDiscipline.set(
          disciplineIdUsed,
          (plannedMinutesByDiscipline.get(disciplineIdUsed) ?? 0) +
            params.preferences.session_minutes
        );
      }
      totalEffectiveStudyMinutes += params.preferences.session_minutes;
      totalReservedMinutes += params.preferences.session_minutes;
      remainingBudget -= params.preferences.session_minutes;
      cursorMs = endMs;
      studyCycleCount += 1;

      // Inserir pausa curta ou longa (separada do estudo efetivo!)
      const breakMinutes =
        studyCycleCount % params.preferences.long_break_every_cycles === 0
          ? params.preferences.long_break_minutes
          : params.preferences.short_break_minutes;

      if (
        breakMinutes > 0 &&
        remainingBudget >= breakMinutes + params.preferences.session_minutes &&
        cursorMs + breakMinutes * 60_000 <= dayEndLimitMs
      ) {
        const breakEndMs = cursorMs + breakMinutes * 60_000;
        const breakOverlaps = dayPreserved.some((act) => {
          const s = new Date(act.start_time).getTime();
          const e = new Date(act.end_time).getTime();
          return cursorMs < e && breakEndMs > s;
        });

        if (!breakOverlaps) {
          generated.push({
            discipline_id: null,
            module_id: null,
            topic_id: null,
            activity_date: dateKey,
            start_time: new Date(cursorMs).toISOString(),
            end_time: new Date(breakEndMs).toISOString(),
            planned_minutes: breakMinutes,
            activity_type: "break",
            status: "pending",
            title:
              breakMinutes >= params.preferences.long_break_minutes
                ? "Pausa longa"
                : "Pausa curta",
            objective_instruction:
              "Descanso programado. Não é contabilizado como tempo efetivo de estudo.",
            priority_reason: "Gestão de fadiga cognitiva e ritmo de ciclos",
            is_intentional_overlap: false,
          });
          totalBreakMinutes += breakMinutes;
          totalReservedMinutes += breakMinutes;
          remainingBudget -= breakMinutes;
          cursorMs = breakEndMs;
        }
      }
    }
  }

  const topDisc = boundedPriorities[0];
  const isGuided = (params.preferences.schedule_mode ?? "guided_weekly") === "guided_weekly";
  const summary = !topDisc
    ? "Nenhuma disciplina ativa encontrada para gerar cronograma."
    : isGuided
    ? "Cronograma gerado no modo Guia Semanal PPA (Seg=REG, Ter=MET, Qua=NAV, Qui=TV, Sex=CTA, Sáb=Revisão+Misto, Dom=Recuperação), encerrando todo dia com simulado obrigatório."
    : `Cronograma gerado com foco principal em ${topDisc.name} (${topDisc.targetSharePercent.toFixed(1)}% do tempo planejado, teto de ${params.preferences.max_subject_share_percent}%), garantindo exposição às ${boundedPriorities.length} disciplinas.`;

  return {
    activities: generated,
    priorities: boundedPriorities,
    preservedCompletedCount,
    overdueResolutionNotes,
    totalReservedMinutes,
    totalEffectiveStudyMinutes,
    totalBreakMinutes,
    summary,
  };
}

/**
 * Gera análise de adaptação semanal com base estritamente nos dados reais persistidos.
 */
export function computeWeeklyAdaptation(params: {
  weekStart: string;
  weekEnd: string;
  timezone: string;
  disciplines: Discipline[];
  topics: SyllabusTopic[];
  activities: ScheduleActivity[];
  sessions: StudySession[];
  evaluations: Evaluation[];
  fullMockExams: FullMockExam[];
  reviews: ReviewItem[];
  preferences: StudyPreferences;
}): WeeklyAdaptationAnalysis {
  const weekActivities = params.activities.filter(
    (a) =>
      a.activity_date >= params.weekStart &&
      a.activity_date <= params.weekEnd &&
      a.activity_type !== "break"
  );

  const plannedMinutes = weekActivities.reduce((s, a) => s + a.planned_minutes, 0);

  const minutesByDiscipline: Record<string, number> = {};
  for (const d of params.disciplines) minutesByDiscipline[d.id] = 0;

  let completedMinutes = 0;
  for (const sess of params.sessions) {
    if (sess.is_break || sess.status === "cancelled") continue;
    const key = toDateKeyInTimezone(sess.started_at, params.timezone);
    if (key >= params.weekStart && key <= params.weekEnd) {
      const mins = Math.round(
        (sess.accumulated_effective_seconds + sess.manual_adjustment_seconds) / 60
      );
      completedMinutes += mins;
      if (sess.discipline_id) {
        minutesByDiscipline[sess.discipline_id] =
          (minutesByDiscipline[sess.discipline_id] ?? 0) + mins;
      }
    }
  }

  // Fallback para atividades concluídas sem sessão vinculada, se houver
  if (completedMinutes === 0) {
    for (const act of weekActivities) {
      if (act.status === "completed") {
        completedMinutes += act.planned_minutes;
        if (act.discipline_id) {
          minutesByDiscipline[act.discipline_id] =
            (minutesByDiscipline[act.discipline_id] ?? 0) + act.planned_minutes;
        }
      }
    }
  }

  const adherencePercent =
    plannedMinutes > 0
      ? Math.round((completedMinutes / plannedMinutes) * 10000) / 100
      : 0;

  const agg = aggregateEvaluations(
    params.disciplines,
    params.evaluations,
    params.fullMockExams
  );

  let lowestDisciplineId: string | null = null;
  let lowestAcc = Infinity;
  let mostImprovedDisciplineId: string | null = null;
  let bestUpScore = -Infinity;

  for (const d of params.disciplines) {
    const stat = agg.byDiscipline[d.id];
    const acc = stat?.recentWeightedAccuracy ?? stat?.historicalReferenceAccuracy ?? null;
    if (acc !== null && acc < lowestAcc) {
      lowestAcc = acc;
      lowestDisciplineId = d.id;
    }
    if (stat?.trend === "up" && (stat.recentWeightedAccuracy ?? 0) > bestUpScore) {
      bestUpScore = stat.recentWeightedAccuracy ?? 0;
      mostImprovedDisciplineId = d.id;
    }
  }

  const discMap = new Map(params.disciplines.map((d) => [d.id, d]));
  const highErrorTopics = params.topics
    .filter((t) => t.total_errors > 0 && !t.archived_at)
    .sort((a, b) => b.total_errors - a.total_errors)
    .slice(0, 5)
    .map((t) => ({
      topicId: t.id,
      title: t.title,
      disciplineCode: discMap.get(t.discipline_id)?.code ?? "",
      totalErrors: t.total_errors,
    }));

  const topicsNeedingReview = params.reviews
    .filter((r) => (r.status === "pending" || r.status === "rescheduled") && r.scheduled_for <= params.weekEnd)
    .map((r) => ({
      topicId: r.topic_id,
      title: params.topics.find((t) => t.id === r.topic_id)?.title ?? "Assunto",
      scheduledFor: r.scheduled_for,
    }));

  const priorities = computeDisciplinePriorities({
    disciplines: params.disciplines,
    topics: params.topics,
    evaluations: params.evaluations,
    fullMockExams: params.fullMockExams,
    reviews: params.reviews,
    weights: params.preferences.algorithm_weights,
    todayDateKey: params.weekEnd,
  });

  const recommendations: string[] = [];
  if (plannedMinutes > 0 && adherencePercent < 70) {
    recommendations.push(
      `Cumprimento semanal de ${adherencePercent.toFixed(0)}% ficou abaixo de 70%. Considere revisar a carga horária ou blocos diários antes da próxima semana.`
    );
  }
  if (lowestDisciplineId) {
    const low = discMap.get(lowestDisciplineId);
    if (low) {
      recommendations.push(
        `Reforçar ${low.name} (${lowestAcc.toFixed(1)}%), atualmente com menor desempenho disponível.`
      );
    }
  }
  if (topicsNeedingReview.length > 0) {
    recommendations.push(
      `Priorizar ${topicsNeedingReview.length} revisão(ões) pendente(s) antes de avançar em conteúdo novo.`
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Registrar avaliações no Aero Simulados e sessões no temporizador para aumentar a precisão das recomendações semanais."
    );
  }

  const proposedShareAdjustments = priorities.map((p) => ({
    disciplineId: p.disciplineId,
    code: p.code,
    name: p.name,
    proposedSharePercent: p.targetSharePercent,
    reason: p.reasons[0] ?? "Equilíbrio semanal",
  }));

  return {
    weekStart: params.weekStart,
    weekEnd: params.weekEnd,
    mostImprovedDisciplineId,
    lowestDisciplineId,
    highErrorTopics,
    topicsNeedingReview,
    plannedMinutes,
    completedMinutes,
    adherencePercent,
    minutesByDiscipline,
    recommendations,
    proposedShareAdjustments,
  };
}

export function getWeekBounds(dateKey: string, timezone: string): { weekStart: string; weekEnd: string } {
  const weekday = getWeekdayFromDateKey(dateKey, timezone); // 0=Sun..6=Sat
  const diffToMonday = weekday === 0 ? -6 : 1 - weekday;
  const weekStart = addDaysToDateKey(dateKey, diffToMonday);
  const weekEnd = addDaysToDateKey(weekStart, 6);
  return { weekStart, weekEnd };
}

export { diffDaysDateKeys };
