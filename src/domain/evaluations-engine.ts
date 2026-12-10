import type {
  AeroCreditMovement,
  CreditMovementType,
  Discipline,
  Evaluation,
  FullMockExam,
} from "@/types/domain";
import {
  fullMockExamInputSchema,
  manualEvaluationInputSchema,
} from "@/lib/validation/schemas";

export interface PreparedEvaluation {
  discipline_id: string;
  module_id: string | null;
  topic_id: string | null;
  evaluation_type: Evaluation["evaluation_type"];
  source_platform: string;
  occurred_at: string | null;
  is_date_unknown: boolean;
  is_historical_reference: boolean;
  is_approximate: boolean;
  approximate_context: string | null;
  total_questions: number | null;
  correct_answers: number | null;
  wrong_answers: number | null;
  percentage: number;
  duration_minutes: number | null;
  notes: string | null;
  difficulties: string | null;
}

export interface PreparedFullMockExam {
  exam: {
    source_platform: string;
    exam_title: string;
    occurred_at: string;
    total_questions: number;
    total_correct: number;
    total_wrong: number;
    percentage: number;
    duration_minutes: number | null;
    notes: string | null;
    difficulties: string | null;
  };
  sections: PreparedEvaluation[];
}

export function calculatePercentage(correct: number, total: number): number {
  if (total <= 0) throw new Error("Total de questões deve ser maior que zero.");
  if (correct < 0 || correct > total) {
    throw new Error("Acertos inválidos em relação ao total de questões.");
  }
  return Math.round((correct / total) * 10000) / 100;
}

/**
 * Valida e normaliza uma avaliação manual (sempre calcula o percentual quando houver acertos e total).
 */
export function prepareManualEvaluation(input: unknown): PreparedEvaluation {
  const parsed = manualEvaluationInputSchema.parse(input);

  let wrong = parsed.wrong_answers;
  let percentage: number;

  if (parsed.total_questions !== null && parsed.correct_answers !== null) {
    if (wrong === null) {
      wrong = parsed.total_questions - parsed.correct_answers;
    }
    if (parsed.correct_answers + wrong !== parsed.total_questions) {
      throw new Error("A soma de acertos e erros não confere com o total de questões.");
    }
    // Percentual sempre calculado pelo sistema quando os dados estão disponíveis
    percentage = calculatePercentage(parsed.correct_answers, parsed.total_questions);
  } else if (parsed.is_historical_reference && parsed.percentage !== undefined) {
    percentage = Math.round(parsed.percentage * 100) / 100;
  } else {
    throw new Error("Dados insuficientes para calcular o percentual de aproveitamento.");
  }

  return {
    discipline_id: parsed.discipline_id,
    module_id: parsed.module_id ?? null,
    topic_id: parsed.topic_id ?? null,
    evaluation_type: parsed.evaluation_type,
    source_platform: parsed.source_platform,
    occurred_at: parsed.is_date_unknown ? null : (parsed.occurred_at ?? new Date().toISOString()),
    is_date_unknown: parsed.is_date_unknown,
    is_historical_reference: parsed.is_historical_reference,
    is_approximate: parsed.is_approximate,
    approximate_context: parsed.approximate_context ?? null,
    total_questions: parsed.total_questions,
    correct_answers: parsed.correct_answers,
    wrong_answers: wrong,
    percentage,
    duration_minutes: parsed.duration_minutes ?? null,
    notes: parsed.notes ?? null,
    difficulties: parsed.difficulties ?? null,
  };
}

/**
 * Prepara um simulado completo e suas seções por disciplina sem dupla contagem.
 */
export function prepareFullMockExam(input: unknown): PreparedFullMockExam {
  const parsed = fullMockExamInputSchema.parse(input);

  let totalQuestions = 0;
  let totalCorrect = 0;
  let totalWrong = 0;

  const sections: PreparedEvaluation[] = parsed.sections.map((sec) => {
    if (sec.correct_answers > sec.total_questions) {
      throw new Error("Acertos em uma disciplina excedem o total de questões.");
    }
    const wrong =
      sec.wrong_answers !== undefined
        ? sec.wrong_answers
        : sec.total_questions - sec.correct_answers;
    if (sec.correct_answers + wrong !== sec.total_questions) {
      throw new Error("Soma de acertos e erros inválida em uma disciplina do simulado.");
    }

    totalQuestions += sec.total_questions;
    totalCorrect += sec.correct_answers;
    totalWrong += wrong;

    return {
      discipline_id: sec.discipline_id,
      module_id: null,
      topic_id: null,
      evaluation_type: "aero_full_exam_section",
      source_platform: "Aero Simulados",
      occurred_at: parsed.occurred_at,
      is_date_unknown: false,
      is_historical_reference: false,
      is_approximate: false,
      approximate_context: null,
      total_questions: sec.total_questions,
      correct_answers: sec.correct_answers,
      wrong_answers: wrong,
      percentage: calculatePercentage(sec.correct_answers, sec.total_questions),
      duration_minutes: null,
      notes: parsed.notes ?? null,
      difficulties: sec.difficulties ?? null,
    };
  });

  return {
    exam: {
      source_platform: "Aero Simulados",
      exam_title: parsed.exam_title,
      occurred_at: parsed.occurred_at,
      total_questions: totalQuestions,
      total_correct: totalCorrect,
      total_wrong: totalWrong,
      percentage: calculatePercentage(totalCorrect, totalQuestions),
      duration_minutes: parsed.duration_minutes ?? null,
      notes: parsed.notes ?? null,
      difficulties: parsed.difficulties ?? null,
    },
    sections,
  };
}

export interface AggregatedEvaluationSummary {
  /** Total de eventos de avaliação únicos (simulados completos contam como 1 evento global, sem duplicar suas 5 seções) */
  totalAssessmentEvents: number;
  totalQuestionsAnswered: number;
  totalCorrectAnswered: number;
  overallAccuracyPercent: number | null;
  byDiscipline: Record<
    string,
    {
      disciplineId: string;
      evaluationCount: number;
      validEvaluationCount: number; // exclui referências históricas sem amostra
      totalQuestions: number;
      totalCorrect: number;
      totalWrong: number;
      recentWeightedAccuracy: number | null;
      historicalReferenceAccuracy: number | null;
      hasApproximateHistorical: boolean;
      trend: "up" | "down" | "stable" | "insufficient_data";
    }
  >;
}

/**
 * Agrega avaliações e simulados completos SEM dupla contagem:
 * - Estatísticas globais somam `full_mock_exams` + `evaluations` avulsas (`full_mock_exam_id === null` e não históricas).
 * - Estatísticas por disciplina usam todas as `evaluations` da disciplina com ponderação por recência e tamanho da amostra.
 */
export function aggregateEvaluations(
  disciplines: Discipline[],
  evaluations: Evaluation[],
  fullMockExams: FullMockExam[],
  nowMs: number = Date.now()
): AggregatedEvaluationSummary {
  const standaloneNonHistorical = evaluations.filter(
    (e) => !e.is_historical_reference && e.full_mock_exam_id === null
  );

  let totalQuestionsAnswered = 0;
  let totalCorrectAnswered = 0;

  for (const exam of fullMockExams) {
    totalQuestionsAnswered += exam.total_questions;
    totalCorrectAnswered += exam.total_correct;
  }

  for (const ev of standaloneNonHistorical) {
    totalQuestionsAnswered += ev.total_questions ?? 0;
    totalCorrectAnswered += ev.correct_answers ?? 0;
  }

  const totalAssessmentEvents = fullMockExams.length + standaloneNonHistorical.length;
  const overallAccuracyPercent =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrectAnswered / totalQuestionsAnswered) * 10000) / 100
      : null;

  const byDiscipline: AggregatedEvaluationSummary["byDiscipline"] = {};

  for (const disc of disciplines) {
    const discEvals = evaluations.filter((e) => e.discipline_id === disc.id);
    const historical = discEvals.filter((e) => e.is_historical_reference);
    const validReal = discEvals
      .filter((e) => !e.is_historical_reference && (e.total_questions ?? 0) > 0)
      .sort((a, b) => {
        const ta = a.occurred_at ? new Date(a.occurred_at).getTime() : 0;
        const tb = b.occurred_at ? new Date(b.occurred_at).getTime() : 0;
        return ta - tb;
      });

    let totalQ = 0;
    let totalC = 0;
    let totalW = 0;
    let weightedSum = 0;
    let totalWeight = 0;

    for (const ev of validReal) {
      const q = ev.total_questions ?? 0;
      const c = ev.correct_answers ?? 0;
      const w = ev.wrong_answers ?? Math.max(0, q - c);
      totalQ += q;
      totalC += c;
      totalW += w;

      // Ponderação: tamanho da amostra (saturando suavemente em 40 questões) × decaimento temporal (meia-vida ~30 dias)
      const sampleFactor = Math.min(1, Math.sqrt(q / 20));
      const ageDays = ev.occurred_at
        ? Math.max(0, (nowMs - new Date(ev.occurred_at).getTime()) / 86_400_000)
        : 30;
      const recencyFactor = Math.exp(-ageDays / 35);
      const weight = sampleFactor * recencyFactor;
      weightedSum += ev.percentage * weight;
      totalWeight += weight;
    }

    // Se ainda não há avaliações reais, usa referência histórica apenas com peso provisório (ou retorna null em recentWeightedAccuracy se preferirmos distinguir!)
    const historicalLatest =
      historical.length > 0 ? historical[historical.length - 1] : null;

    let trend: "up" | "down" | "stable" | "insufficient_data" = "insufficient_data";
    if (validReal.length >= 3) {
      const mid = Math.floor(validReal.length / 2);
      const earlier = validReal.slice(0, mid);
      const recent = validReal.slice(mid);
      const avg = (arr: Evaluation[]) => {
        const qSum = arr.reduce((s, e) => s + (e.total_questions ?? 0), 0);
        const cSum = arr.reduce((s, e) => s + (e.correct_answers ?? 0), 0);
        return qSum > 0 ? (cSum / qSum) * 100 : 0;
      };
      const diff = avg(recent) - avg(earlier);
      if (diff >= 3) trend = "up";
      else if (diff <= -3) trend = "down";
      else trend = "stable";
    }

    byDiscipline[disc.id] = {
      disciplineId: disc.id,
      evaluationCount: discEvals.length,
      validEvaluationCount: validReal.length,
      totalQuestions: totalQ,
      totalCorrect: totalC,
      totalWrong: totalW,
      recentWeightedAccuracy:
        totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) / 100 : null,
      historicalReferenceAccuracy: historicalLatest ? historicalLatest.percentage : null,
      hasApproximateHistorical: historical.some((h) => h.is_approximate),
      trend,
    };
  }

  return {
    totalAssessmentEvents,
    totalQuestionsAnswered,
    totalCorrectAnswered,
    overallAccuracyPercent,
    byDiscipline,
  };
}

/**
 * Calcula saldo atual e valida nova movimentação de créditos do Aero Simulados.
 */
export function computeCreditBalance(movements: AeroCreditMovement[]): number {
  return movements.reduce((sum, m) => sum + m.amount, 0);
}

export function previewCreditMovement(
  currentBalance: number,
  movementType: CreditMovementType,
  amount: number
): { signedDelta: number; balanceAfter: number } {
  if (amount === 0) throw new Error("Quantidade não pode ser zero.");
  const signedDelta =
    movementType === "credit_use"
      ? -Math.abs(amount)
      : movementType === "credit_add"
      ? Math.abs(amount)
      : amount;
  const balanceAfter = currentBalance + signedDelta;
  if (balanceAfter < 0) {
    throw new Error(
      `Saldo insuficiente de créditos (${currentBalance} disponíveis).`
    );
  }
  return { signedDelta, balanceAfter };
}
