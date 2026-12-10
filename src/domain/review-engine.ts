import { addDaysToDateKey } from "@/lib/timezone";
import type { ConfidenceLevel, LearningStatus, ReviewItem } from "@/types/domain";

export const DEFAULT_REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30];

export interface ReviewScheduleDecision {
  nextIntervalDays: number;
  nextStepIndex: number;
  nextScheduledFor: string;
  newLearningStatus: LearningStatus;
  newConfidence: ConfidenceLevel;
  reason: string;
}

/**
 * Calcula a próxima revisão espaçada após estudo ou conclusão de revisão,
 * considerando desempenho e tamanho da amostra (evitando promover domínio com amostra minúscula).
 */
export function computeNextReviewDecision(params: {
  baseDateKey: string;
  intervalsDays?: number[];
  currentStepIndex: number;
  accuracyPercentage: number | null;
  questionsCount: number | null;
  priorValidReviewsCount?: number;
}): ReviewScheduleDecision {
  const intervals =
    params.intervalsDays && params.intervalsDays.length > 0
      ? [...params.intervalsDays].sort((a, b) => a - b)
      : DEFAULT_REVIEW_INTERVALS_DAYS;

  const accuracy = params.accuracyPercentage;
  const questions = params.questionsCount ?? 0;
  const priorCount = params.priorValidReviewsCount ?? 0;

  // Ausência de resultado numérico: não assumir domínio; manter revisão de confirmação curta
  if (accuracy === null || questions === 0) {
    const confirmInterval = intervals[0] ?? 1;
    return {
      nextIntervalDays: confirmInterval,
      nextStepIndex: 0,
      nextScheduledFor: addDaysToDateKey(params.baseDateKey, confirmInterval),
      newLearningStatus: "reviewing",
      newConfidence: "low",
      reason:
        "Sem resultado quantitativo registrado — mantida revisão de confirmação para evitar falsa certeza de domínio.",
    };
  }

  // Resultado baixo (< 60%): antecipar próxima revisão e reforçar conteúdo
  if (accuracy < 60) {
    const firstInterval = intervals[0] ?? 1;
    return {
      nextIntervalDays: firstInterval,
      nextStepIndex: 0,
      nextScheduledFor: addDaysToDateKey(params.baseDateKey, firstInterval),
      newLearningStatus: "needs_reinforcement",
      newConfidence: questions >= 10 ? "moderate" : "low",
      reason: `Aproveitamento de ${accuracy.toFixed(0)}% abaixo de 60% — revisão antecipada para ${firstInterval} dia(s) com reforço direcionado.`,
    };
  }

  // Resultado intermediário (60% a 79.9%): manter ou avançar no máximo 1 passo curto
  if (accuracy < 80) {
    const nextIdx = Math.min(params.currentStepIndex, Math.max(0, intervals.length - 1));
    const interval = intervals[nextIdx] ?? 3;
    return {
      nextIntervalDays: interval,
      nextStepIndex: nextIdx,
      nextScheduledFor: addDaysToDateKey(params.baseDateKey, interval),
      newLearningStatus: "reviewing",
      newConfidence: questions >= 10 ? "moderate" : "low",
      reason: `Aproveitamento intermediário (${accuracy.toFixed(0)}%) — intervalo mantido em ${interval} dia(s) para consolidação.`,
    };
  }

  // Resultado alto (>= 80%): só avança com evidência suficiente (>= 8 questões)
  if (questions < 8) {
    const stayIdx = Math.min(params.currentStepIndex, intervals.length - 1);
    const interval = intervals[stayIdx] ?? 3;
    return {
      nextIntervalDays: interval,
      nextStepIndex: stayIdx,
      nextScheduledFor: addDaysToDateKey(params.baseDateKey, interval),
      newLearningStatus: "reviewing",
      newConfidence: "low",
      reason: `Bom acerto (${accuracy.toFixed(0)}%), mas amostra pequena (${questions} questões) — revisão mantida em ${interval} dia(s) antes de ampliar intervalo.`,
    };
  }

  const nextIdx = Math.min(params.currentStepIndex + 1, intervals.length - 1);
  const nextInterval = intervals[nextIdx] ?? 30;
  const isConsistentlyMastered =
    accuracy >= 85 && priorCount >= 2 && nextIdx >= Math.min(2, intervals.length - 1);

  return {
    nextIntervalDays: nextInterval,
    nextStepIndex: nextIdx,
    nextScheduledFor: addDaysToDateKey(params.baseDateKey, nextInterval),
    newLearningStatus: isConsistentlyMastered ? "mastered" : "reviewing",
    newConfidence: priorCount >= 2 && questions >= 15 ? "high" : "moderate",
    reason: isConsistentlyMastered
      ? `Desempenho consistente (${accuracy.toFixed(0)}% em ${questions} questões) — assunto consolidado e agendado para ${nextInterval} dias.`
      : `Bom desempenho (${accuracy.toFixed(0)}% em ${questions} questões) — intervalo ampliado gradualmente para ${nextInterval} dia(s).`,
  };
}

/**
 * Classifica revisões em vencidas, para hoje e futuras, ordenando por urgência.
 */
export function prioritizeReviews(
  reviews: ReviewItem[],
  todayDateKey: string
): Array<ReviewItem & { urgency: "overdue" | "due_today" | "upcoming" }> {
  return reviews
    .filter((r) => r.status === "pending" || r.status === "rescheduled")
    .map((r) => {
      const urgency: "overdue" | "due_today" | "upcoming" =
        r.scheduled_for < todayDateKey
          ? "overdue"
          : r.scheduled_for === todayDateKey
          ? "due_today"
          : "upcoming";
      return { ...r, urgency };
    })
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for));
}
