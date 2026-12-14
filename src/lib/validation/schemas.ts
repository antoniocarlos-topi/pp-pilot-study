import { z } from "zod";
import { isValidTimeZone } from "@/lib/timezone";

export const algorithmWeightsSchema = z
  .object({
    insufficient_performance: z.number().min(0).max(100),
    review_urgency: z.number().min(0).max(100),
    error_recurrence: z.number().min(0).max(100),
    uncovered_content: z.number().min(0).max(100),
    manual_priority: z.number().min(0).max(100),
    days_without_contact: z.number().min(0).max(100),
  })
  .refine(
    (w) =>
      Math.abs(
        w.insufficient_performance +
          w.review_urgency +
          w.error_recurrence +
          w.uncovered_content +
          w.manual_priority +
          w.days_without_contact -
          100
      ) < 0.01,
    { message: "Os pesos do algoritmo de prioridade devem totalizar exatamente 100%." }
  );

export const readinessWeightsSchema = z
  .object({
    balanced_recent: z.number().min(0).max(100),
    full_exams: z.number().min(0).max(100),
    mastery_coverage: z.number().min(0).max(100),
    consistency: z.number().min(0).max(100),
    review_retention: z.number().min(0).max(100),
  })
  .refine(
    (w) =>
      Math.abs(
        w.balanced_recent +
          w.full_exams +
          w.mastery_coverage +
          w.consistency +
          w.review_retention -
          100
      ) < 0.01,
    { message: "Os pesos do Índice de Prontidão devem totalizar exatamente 100%." }
  );

export const settingsUpdateSchema = z
  .object({
    full_name: z.string().trim().min(2, "Informe seu nome").max(100),
    goal_description: z.string().trim().min(5).max(300),
    exam_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Data da prova inválida")
      .nullable()
      .optional(),
    timezone: z
      .string()
      .refine((tz) => isValidTimeZone(tz), "Fuso horário IANA inválido"),
    aero_simulados_url: z
      .string()
      .trim()
      .url("Informe uma URL válida (https://...)")
      .nullable()
      .or(z.literal("")),
    target_readiness_score: z.number().min(50).max(100),
    notifications_enabled: z.boolean(),
    daily_total_minutes: z.number().int().min(30).max(960),
    sunday_total_minutes: z.number().int().min(0).max(960),
    sunday_intensity: z.enum(["light", "moderate", "off"]),
    default_start_time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Horário inicial inválido (HH:mm)"),
    active_weekdays: z
      .array(z.number().int().min(0).max(6))
      .min(1, "Selecione pelo menos um dia de estudo")
      .refine((days) => new Set(days).size === days.length, "Não repita dias da semana"),
    session_minutes: z.number().int().min(15).max(180),
    short_break_minutes: z.number().int().min(0).max(60),
    long_break_minutes: z.number().int().min(0).max(90),
    long_break_every_cycles: z.number().int().min(1).max(8),
    max_subject_share_percent: z.number().int().min(20).max(80),
    schedule_mode: z.enum(["guided_weekly", "adaptive"]).optional().default("guided_weekly"),
    review_intervals_days: z
      .array(z.number().int().min(1).max(365))
      .min(1, "Informe pelo menos um intervalo de revisão"),
    algorithm_weights: algorithmWeightsSchema,
    readiness_weights: readinessWeightsSchema,
  })
  .refine(
    (d) => {
      if (d.sunday_intensity === "off") return true;
      return d.sunday_total_minutes >= 0;
    },
    { message: "Carga de domingo inválida" }
  )
  .refine(
    (d) => {
      const [hh, mm] = d.default_start_time.split(":").map(Number);
      const startMinutes = hh * 60 + mm;
      return startMinutes + d.daily_total_minutes <= 24 * 60;
    },
    {
      message:
        "Horário de início + carga horária diária ultrapassa 24:00. Ajuste o início ou a duração.",
    }
  );

export const manualEvaluationInputSchema = z
  .object({
    discipline_id: z.string().uuid("Disciplina inválida"),
    module_id: z.string().uuid().nullable().optional(),
    topic_id: z.string().uuid().nullable().optional(),
    evaluation_type: z.enum([
      "aero_discipline_test",
      "aero_topic_questions",
      "aero_full_exam_section",
      "historical_reference",
    ]),
    source_platform: z.string().trim().min(1).max(80).default("Aero Simulados"),
    occurred_at: z.string().nullable().optional(),
    is_date_unknown: z.boolean().default(false),
    is_historical_reference: z.boolean().default(false),
    is_approximate: z.boolean().default(false),
    approximate_context: z.string().trim().max(300).nullable().optional(),
    total_questions: z.number().int().positive("Total de questões deve ser maior que zero").nullable(),
    correct_answers: z.number().int().min(0, "Acertos não pode ser negativo").nullable(),
    wrong_answers: z.number().int().min(0, "Erros não pode ser negativo").nullable(),
    percentage: z.number().min(0).max(100).optional(),
    duration_minutes: z.number().int().positive().nullable().optional(),
    notes: z.string().trim().max(1000).nullable().optional(),
    difficulties: z.string().trim().max(1000).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.is_historical_reference) {
      if (val.total_questions === null || val.total_questions <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["total_questions"],
          message: "Total de questões deve ser maior que zero.",
        });
        return;
      }
      if (val.correct_answers === null || val.correct_answers < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["correct_answers"],
          message: "Informe a quantidade de acertos (não negativa).",
        });
        return;
      }
      if (val.correct_answers > val.total_questions) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["correct_answers"],
          message: "Acertos não podem exceder o total de questões.",
        });
      }
      if (
        val.wrong_answers !== null &&
        val.correct_answers + val.wrong_answers !== val.total_questions
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["wrong_answers"],
          message: "A soma de acertos e erros deve ser igual ao total de questões.",
        });
      }
    } else if (val.total_questions !== null && val.correct_answers !== null) {
      if (val.correct_answers > val.total_questions) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["correct_answers"],
          message: "Acertos não podem exceder o total de questões.",
        });
      }
      if (
        val.wrong_answers !== null &&
        val.correct_answers + val.wrong_answers !== val.total_questions
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["wrong_answers"],
          message: "A soma de acertos e erros deve ser igual ao total de questões.",
        });
      }
    }
  });

export const fullMockExamInputSchema = z.object({
  exam_title: z.string().trim().min(3, "Informe um título para o simulado").max(120),
  occurred_at: z.string().min(1, "Informe data e horário do simulado"),
  duration_minutes: z.number().int().positive().nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  difficulties: z.string().trim().max(1000).nullable().optional(),
  sections: z
    .array(
      z.object({
        discipline_id: z.string().uuid(),
        total_questions: z.number().int().positive(),
        correct_answers: z.number().int().min(0),
        wrong_answers: z.number().int().min(0).optional(),
        difficulties: z.string().trim().max(500).nullable().optional(),
      })
    )
    .min(1, "Informe pelo menos uma disciplina do simulado")
    .refine(
      (sections) => {
        const ids = sections.map((s) => s.discipline_id);
        return new Set(ids).size === ids.length;
      },
      { message: "Não repita a mesma disciplina no mesmo simulado completo." }
    ),
});

export const creditMovementInputSchema = z.object({
  movement_type: z.enum(["credit_add", "credit_use", "adjustment"]),
  amount: z.number().int().refine((v) => v !== 0, "Quantidade deve ser diferente de zero"),
  description: z.string().trim().min(3, "Informe o motivo ou descrição").max(250),
  occurred_at: z.string().optional(),
});

export const materialInputSchema = z
  .object({
    title: z.string().trim().min(2, "Título obrigatório").max(160),
    material_type: z.enum([
      "book",
      "pdf",
      "video_link",
      "website",
      "personal_note",
      "complementary",
    ]),
    discipline_id: z.string().uuid().nullable().optional(),
    module_id: z.string().uuid().nullable().optional(),
    topic_id: z.string().uuid().nullable().optional(),
    author_or_origin: z.string().trim().max(160).nullable().optional(),
    url: z
      .string()
      .trim()
      .url("URL inválida (inclua https://)")
      .nullable()
      .or(z.literal("")),
    file_path: z.string().trim().max(500).nullable().optional(),
    file_name: z.string().trim().max(255).nullable().optional(),
    file_size_bytes: z
      .number()
      .int()
      .min(0)
      .max(25 * 1024 * 1024, "Arquivo excede o limite de 25 MB")
      .nullable()
      .optional(),
    file_mime_type: z.string().trim().max(100).nullable().optional(),
    notes: z.string().trim().max(2000).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (
      (val.material_type === "video_link" || val.material_type === "website") &&
      (!val.url || val.url.trim() === "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["url"],
        message: "Links de vídeo e sites exigem uma URL válida.",
      });
    }
    if (val.file_mime_type && val.material_type === "pdf" && val.file_mime_type !== "application/pdf") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["file_mime_type"],
        message: "Apenas arquivos PDF são permitidos para o tipo PDF.",
      });
    }
  });
