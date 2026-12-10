import { aggregateEvaluations } from "@/domain/evaluations-engine";
import { diffDaysDateKeys, toDateKeyInTimezone } from "@/lib/timezone";
import type {
  ConfidenceLevel,
  Discipline,
  Evaluation,
  FullMockExam,
  ReadinessBand,
  ReadinessWeights,
  ReviewItem,
  StudyPreferences,
  StudySession,
  SyllabusTopic,
} from "@/types/domain";

export const DEFAULT_READINESS_WEIGHTS: ReadinessWeights = {
  balanced_recent: 40,
  full_exams: 20,
  mastery_coverage: 15,
  consistency: 15,
  review_retention: 10,
};

export const DEFAULT_READINESS_BANDS: ReadinessBand[] = [
  { key: "initial", label: "Preparação inicial", min: 0, max: 39.99 },
  { key: "developing", label: "Em desenvolvimento", min: 40, max: 64.99 },
  { key: "good", label: "Boa preparação", min: 65, max: 81.99 },
  { key: "advanced", label: "Preparação avançada", min: 82, max: 100 },
];

export const INSUFFICIENT_DATA_MESSAGE =
  "Aguardando dados suficientes para estimar sua preparação.";

export interface ReadinessDisciplineStatus {
  disciplineId: string;
  code: Discipline["code"];
  name: string;
  validEvaluationCount: number;
  recentAccuracy: number | null;
  historicalAccuracy: number | null;
  statusLabel: "Crítica" | "Abaixo da meta" | "Na meta (≥ 70%)" | "Sem evidências";
  limitingTopics: string[];
}

export interface ReadinessResult {
  score: number | null; // null quando não atingir critérios mínimos
  rawProvisionalScore: number | null;
  hasMinimumData: boolean;
  message: string;
  band: ReadinessBand | null;
  confidence: ConfidenceLevel;
  confidenceReasons: string[];
  imbalancePenaltyApplied: number;
  components: Array<{
    key: keyof ReadinessWeights;
    label: string;
    configuredWeight: number;
    effectiveWeight: number;
    value: number | null; // null se sem dados na categoria
  }>;
  disciplineStatuses: ReadinessDisciplineStatus[];
  timeToGoalEstimate: {
    available: boolean;
    message: string;
    estimatedDaysMin?: number;
    estimatedDaysMax?: number;
    limitingDisciplines?: string[];
  };
}

/**
 * Calcula o Índice de Prontidão para a Prova (0–100) como métrica interna transparente.
 * - Não é índice oficial da ANAC e não garante aprovação.
 * - Exige critérios mínimos antes de exibir projeção definitiva: >= 3 avaliações válidas por disciplina e >= 2 simulados completos.
 * - Redistribui pesos quando categorias não têm dados, reduzindo a confiança em vez de atribuir zero automático.
 * - Penaliza desequilíbrio acentuado entre as 5 disciplinas (ex: uma matéria muito baixa derruba o índice global).
 */
export function computeReadinessIndex(params: {
  disciplines: Discipline[];
  topics: SyllabusTopic[];
  evaluations: Evaluation[];
  fullMockExams: FullMockExam[];
  reviews: ReviewItem[];
  sessions: StudySession[];
  preferences: StudyPreferences;
  targetReadinessScore: number;
  timezone: string;
  todayDateKey: string;
  nowMs?: number;
}): ReadinessResult {
  const nowMs = params.nowMs ?? Date.now();
  const activeDisciplines = params.disciplines.filter((d) => !d.archived_at);
  const agg = aggregateEvaluations(
    activeDisciplines,
    params.evaluations,
    params.fullMockExams,
    nowMs
  );

  // Critérios mínimos (Seção 10.3): >= 3 avaliações válidas por disciplina e >= 2 simulados completos
  const minEvalsPerDisciplineMet =
    activeDisciplines.length === 5 &&
    activeDisciplines.every((d) => (agg.byDiscipline[d.id]?.validEvaluationCount ?? 0) >= 3);
  const minFullExamsMet = params.fullMockExams.length >= 2;

  const validRealEvaluations = params.evaluations.filter(
    (e) => !e.is_historical_reference && (e.total_questions ?? 0) > 0 && e.occurred_at
  );
  const distinctDays = new Set(
    validRealEvaluations.map((e) => toDateKeyInTimezone(e.occurred_at!, params.timezone))
  );
  const spreadDaysMet = distinctDays.size >= 3;

  const hasMinimumData = minEvalsPerDisciplineMet && minFullExamsMet && spreadDaysMet;

  // 1. Componente: Desempenho recente equilibrado (40%)
  const discAccuracies = activeDisciplines
    .map((d) => agg.byDiscipline[d.id]?.recentWeightedAccuracy ?? null)
    .filter((v): v is number => v !== null);

  let balancedRecentValue: number | null = null;
  let imbalancePenalty = 0;

  if (discAccuracies.length > 0) {
    const mean = discAccuracies.reduce((s, v) => s + v, 0) / discAccuracies.length;
    const minDisc = Math.min(...discAccuracies);
    // Penalidade de desequilíbrio: se houver disciplina abaixo de 70% (mínimo ANAC), penaliza forte
    if (minDisc < 70) {
      imbalancePenalty = Math.min(25, (70 - minDisc) * 0.65);
    }
    const variance =
      discAccuracies.reduce((s, v) => s + (v - mean) ** 2, 0) / discAccuracies.length;
    const stdDev = Math.sqrt(variance);
    imbalancePenalty += Math.min(10, Math.max(0, stdDev - 6) * 0.5);

    balancedRecentValue = Math.max(0, Math.min(100, mean - imbalancePenalty * 0.5));
  }

  // 2. Componente: Resultados de simulados completos (20%)
  let fullExamsValue: number | null = null;
  if (params.fullMockExams.length > 0) {
    const sorted = [...params.fullMockExams].sort(
      (a, b) => new Date(a.occurred_at).getTime() - new Date(b.occurred_at).getTime()
    );
    const recentSlice = sorted.slice(-4);
    fullExamsValue =
      recentSlice.reduce((s, e) => s + e.percentage, 0) / recentSlice.length;
  }

  // 3. Componente: Domínio dos assuntos e cobertura (15%)
  const activeTopics = params.topics.filter((t) => !t.archived_at);
  let masteryCoverageValue: number | null = null;
  if (activeTopics.length > 0) {
    const statusScoreMap: Record<SyllabusTopic["learning_status"], number> = {
      not_started: 0,
      planned: 10,
      studying: 35,
      studied: 55,
      reviewing: 75,
      needs_reinforcement: 30,
      mastered: 100,
    };
    const sum = activeTopics.reduce((s, t) => {
      if (t.estimated_mastery !== null) return s + t.estimated_mastery;
      return s + statusScoreMap[t.learning_status];
    }, 0);
    const anyProgress = activeTopics.some((t) => t.learning_status !== "not_started");
    masteryCoverageValue = anyProgress ? sum / activeTopics.length : null;
  }

  // 4. Componente: Consistência ao longo do tempo (15%)
  let consistencyValue: number | null = null;
  if (validRealEvaluations.length >= 3) {
    const scores = validRealEvaluations.map((e) => e.percentage);
    const mean = scores.reduce((s, v) => s + v, 0) / scores.length;
    const std = Math.sqrt(
      scores.reduce((s, v) => s + (v - mean) ** 2, 0) / scores.length
    );
    const recentStudySessions = params.sessions.filter(
      (s) => !s.is_break && s.status === "completed"
    );
    const activeStudyDays = new Set(
      recentStudySessions.map((s) => toDateKeyInTimezone(s.started_at, params.timezone))
    ).size;
    const stabilityPart = Math.max(0, 100 - std * 2.2);
    const cadencePart = Math.min(100, activeStudyDays * 10);
    consistencyValue = stabilityPart * 0.65 + cadencePart * 0.35;
  }

  // 5. Componente: Retenção em revisões (10%)
  const completedReviewsWithScore = params.reviews.filter(
    (r) => r.status === "completed" && r.accuracy_percentage !== null
  );
  let reviewRetentionValue: number | null = null;
  if (completedReviewsWithScore.length > 0) {
    reviewRetentionValue =
      completedReviewsWithScore.reduce((s, r) => s + (r.accuracy_percentage ?? 0), 0) /
      completedReviewsWithScore.length;
  }

  const configuredWeights =
    params.preferences.readiness_weights ?? DEFAULT_READINESS_WEIGHTS;

  const rawComponents: Array<{
    key: keyof ReadinessWeights;
    label: string;
    configuredWeight: number;
    value: number | null;
  }> = [
    {
      key: "balanced_recent",
      label: "Desempenho recente equilibrado",
      configuredWeight: configuredWeights.balanced_recent,
      value: balancedRecentValue,
    },
    {
      key: "full_exams",
      label: "Simulados completos",
      configuredWeight: configuredWeights.full_exams,
      value: fullExamsValue,
    },
    {
      key: "mastery_coverage",
      label: "Domínio e cobertura curricular",
      configuredWeight: configuredWeights.mastery_coverage,
      value: masteryCoverageValue,
    },
    {
      key: "consistency",
      label: "Consistência temporal",
      configuredWeight: configuredWeights.consistency,
      value: consistencyValue,
    },
    {
      key: "review_retention",
      label: "Retenção em revisões",
      configuredWeight: configuredWeights.review_retention,
      value: reviewRetentionValue,
    },
  ];

  // Redistribuição proporcional apenas entre categorias com dados (nunca atribui 0 a categoria vazia!)
  const availableWeightSum = rawComponents
    .filter((c) => c.value !== null)
    .reduce((s, c) => s + c.configuredWeight, 0);

  const components = rawComponents.map((c) => ({
    ...c,
    effectiveWeight:
      c.value !== null && availableWeightSum > 0
        ? Math.round(((c.configuredWeight / availableWeightSum) * 100) * 100) / 100
        : 0,
    value: c.value !== null ? Math.round(c.value * 100) / 100 : null,
  }));

  let rawProvisionalScore: number | null = null;
  if (availableWeightSum > 0) {
    const weighted = components.reduce(
      (s, c) => s + (c.value ?? 0) * (c.effectiveWeight / 100),
      0
    );
    rawProvisionalScore = Math.max(0, Math.min(100, Math.round((weighted - imbalancePenalty * 0.4) * 100) / 100));
  }

  // Cálculo de Confiança (Baixo / Moderado / Alto)
  const confidenceReasons: string[] = [];
  if (!minEvalsPerDisciplineMet) {
    confidenceReasons.push(
      "Ainda faltam pelo menos 3 avaliações reais válidas em cada uma das 5 disciplinas."
    );
  }
  if (!minFullExamsMet) {
    confidenceReasons.push(
      `Registrados ${params.fullMockExams.length} de 2 simulados completos mínimos recomendados.`
    );
  }
  if (!spreadDaysMet) {
    confidenceReasons.push(
      `Registros distribuídos em ${distinctDays.size} dia(s); recomenda-se histórico em mais dias.`
    );
  }
  if (availableWeightSum < 80) {
    confidenceReasons.push("Algumas dimensões (revisões/consistência) ainda possuem dados parciais.");
  }

  let confidence: ConfidenceLevel = "low";
  if (hasMinimumData) {
    const totalValidEvals = validRealEvaluations.length;
    if (totalValidEvals >= 25 && params.fullMockExams.length >= 4 && availableWeightSum >= 85) {
      confidence = "high";
      confidenceReasons.push("Volume elevado e distribuído de avaliações e simulados.");
    } else {
      confidence = "moderate";
      confidenceReasons.push("Critérios mínimos atingidos; confiança cresce com mais simulados e revisões.");
    }
  }

  const bands = params.preferences.readiness_bands ?? DEFAULT_READINESS_BANDS;
  const finalScore = hasMinimumData ? rawProvisionalScore : null;
  const matchedBand =
    finalScore !== null
      ? bands.find((b) => finalScore >= b.min && finalScore <= b.max) ?? bands[bands.length - 1]
      : null;

  const disciplineStatuses: ReadinessDisciplineStatus[] = activeDisciplines.map((d) => {
    const stat = agg.byDiscipline[d.id];
    const recent = stat?.recentWeightedAccuracy ?? null;
    const hist = stat?.historicalReferenceAccuracy ?? null;
    const limitingTopics = activeTopics
      .filter(
        (t) =>
          t.discipline_id === d.id &&
          (t.learning_status === "needs_reinforcement" || t.total_errors > 0)
      )
      .sort((a, b) => b.total_errors - a.total_errors)
      .slice(0, 3)
      .map((t) => t.title);

    let statusLabel: ReadinessDisciplineStatus["statusLabel"] = "Sem evidências";
    if (recent !== null) {
      if (recent < 55) statusLabel = "Crítica";
      else if (recent < 70) statusLabel = "Abaixo da meta";
      else statusLabel = "Na meta (≥ 70%)";
    }

    return {
      disciplineId: d.id,
      code: d.code,
      name: d.name,
      validEvaluationCount: stat?.validEvaluationCount ?? 0,
      recentAccuracy: recent,
      historicalAccuracy: hist,
      statusLabel,
      limitingTopics,
    };
  });

  // Estimativa de tempo até a meta (Seção 10.4)
  const limitingDisciplines = disciplineStatuses
    .filter((d) => d.recentAccuracy === null || d.recentAccuracy < params.targetReadinessScore)
    .map((d) => d.name);

  let timeToGoalEstimate: ReadinessResult["timeToGoalEstimate"] = {
    available: false,
    message: INSUFFICIENT_DATA_MESSAGE,
  };

  if (hasMinimumData && finalScore !== null && distinctDays.size >= 5) {
    if (finalScore >= params.targetReadinessScore) {
      timeToGoalEstimate = {
        available: true,
        message: `Meta interna (${params.targetReadinessScore}%) já atingida na estimativa atual. Mantenha revisões e simulados até a prova.`,
        estimatedDaysMin: 0,
        estimatedDaysMax: 0,
        limitingDisciplines,
      };
    } else {
      const sortedEvals = [...validRealEvaluations].sort(
        (a, b) => new Date(a.occurred_at!).getTime() - new Date(b.occurred_at!).getTime()
      );
      const firstDate = toDateKeyInTimezone(sortedEvals[0].occurred_at!, params.timezone);
      const lastDate = toDateKeyInTimezone(
        sortedEvals[sortedEvals.length - 1].occurred_at!,
        params.timezone
      );
      const spanDays = Math.max(7, diffDaysDateKeys(firstDate, lastDate));
      const half = Math.floor(sortedEvals.length / 2);
      const earlyAvg =
        sortedEvals.slice(0, half).reduce((s, e) => s + e.percentage, 0) /
        Math.max(1, half);
      const lateAvg =
        sortedEvals.slice(half).reduce((s, e) => s + e.percentage, 0) /
        Math.max(1, sortedEvals.length - half);

      const gainPerDay = Math.max(0.15, (lateAvg - earlyAvg) / spanDays);
      const gap = params.targetReadinessScore - finalScore;
      const baseDays = Math.round(gap / gainPerDay);
      const minDays = Math.max(7, Math.round(baseDays * 0.8));
      const maxDays = Math.min(180, Math.max(minDays + 7, Math.round(baseDays * 1.35)));

      timeToGoalEstimate = {
        available: true,
        message: `Faixa estimada de ${minDays} a ${maxDays} dias mantendo a carga horária configurada (projeção indicativa, não é garantia de aprovação).`,
        estimatedDaysMin: minDays,
        estimatedDaysMax: maxDays,
        limitingDisciplines,
      };
    }
  }

  return {
    score: finalScore,
    rawProvisionalScore,
    hasMinimumData,
    message: hasMinimumData
      ? `Índice interno calculado com confiança ${confidence === "high" ? "alta" : "moderada"} (métrica de acompanhamento, não oficial da ANAC).`
      : INSUFFICIENT_DATA_MESSAGE,
    band: matchedBand,
    confidence,
    confidenceReasons,
    imbalancePenaltyApplied: Math.round(imbalancePenalty * 100) / 100,
    components,
    disciplineStatuses,
    timeToGoalEstimate,
  };
}
