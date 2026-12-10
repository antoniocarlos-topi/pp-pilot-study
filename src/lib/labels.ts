import type {
  ActivityStatus,
  ActivityType,
  ConfidenceLevel,
  EvaluationType,
} from "@/types/domain";

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  theory_study: "Estudo teórico",
  reading: "Leitura",
  video_lesson: "Vídeo-aula",
  notes_summary: "Anotações / resumo",
  aero_questions: "Questões Aero Simulados",
  aero_mock_exam: "Simulado Aero Simulados",
  review: "Revisão",
  break: "Pausa",
};

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  pending: "Pendente",
  in_progress: "Em andamento",
  completed: "Concluída",
  skipped: "Ignorada",
  rescheduled: "Reagendada",
  cancelled: "Cancelada",
};

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  unknown: "Desconhecida",
  low: "Baixa",
  moderate: "Moderada",
  high: "Alta",
};

export const EVALUATION_TYPE_LABELS: Record<EvaluationType, string> = {
  aero_discipline_test: "Teste por disciplina",
  aero_topic_questions: "Questões por assunto",
  aero_full_exam_section: "Seção de simulado completo",
  historical_reference: "Referência histórica",
};
