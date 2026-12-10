"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  prepareFullMockExam,
  prepareManualEvaluation,
} from "@/domain/evaluations-engine";
import { computeNextReviewDecision } from "@/domain/review-engine";
import { computeWeeklyAdaptation, getWeekBounds } from "@/domain/schedule-engine";
import { creditMovementInputSchema } from "@/lib/validation/schemas";
import { toDateKeyInTimezone } from "@/lib/timezone";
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
import type { ActionResult } from "./schedule-timer-actions";

async function getAuthedClient() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Usuário não autenticado.");
  return { supabase, user };
}

export async function recordManualEvaluationAction(
  payload: unknown,
  creditsUsed?: number
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const prepared = prepareManualEvaluation(payload);

    if (creditsUsed && creditsUsed > 0) {
      const { data: movs } = await supabase
        .from("aero_credit_movements")
        .select("amount")
        .eq("user_id", user.id);
      const balance = (movs ?? []).reduce((s, m) => s + (m.amount as number), 0);
      if (balance < creditsUsed) {
        throw new Error(
          `Saldo insuficiente de créditos (atual: ${balance}, informado: ${creditsUsed}).`
        );
      }
    }

    const { data: inserted, error } = await supabase
      .from("evaluations")
      .insert({
        user_id: user.id,
        ...prepared,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    if (creditsUsed && creditsUsed > 0) {
      const { error: credErr } = await supabase.rpc("record_aero_credit_movement", {
        p_movement_type: "credit_use",
        p_amount: creditsUsed,
        p_description: `Avaliação registrada (${prepared.source_platform})`,
        p_occurred_at: prepared.occurred_at ?? new Date().toISOString(),
        p_evaluation_id: inserted.id,
      });
      if (credErr) {
        await supabase.from("evaluations").delete().eq("id", inserted.id).eq("user_id", user.id);
        throw new Error(credErr.message);
      }
    }

    // Atualiza erros e aproveitamento do assunto relacionado, se houver
    if (prepared.topic_id && !prepared.is_historical_reference) {
      const { data: topic } = await supabase
        .from("syllabus_topics")
        .select("*")
        .eq("id", prepared.topic_id)
        .eq("user_id", user.id)
        .single();

      if (topic) {
        const nextErrors = (topic.total_errors ?? 0) + (prepared.wrong_answers ?? 0);
        const needsRef = prepared.percentage < 70;
        await supabase
          .from("syllabus_topics")
          .update({
            total_errors: nextErrors,
            recent_accuracy: prepared.percentage,
            estimated_mastery: prepared.percentage,
            learning_status: needsRef ? "needs_reinforcement" : topic.learning_status,
            recommended_next_action: needsRef
              ? "Revisar pontos de erro e refazer questões desse assunto"
              : topic.recommended_next_action,
          })
          .eq("id", topic.id)
          .eq("user_id", user.id);
      }
    }

    revalidatePath("/", "layout");
    return { ok: true, data: inserted };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao registrar avaliação." };
  }
}

export async function updateEvaluationAction(
  evaluationId: string,
  payload: unknown
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const prepared = prepareManualEvaluation(payload);

    const { error } = await supabase
      .from("evaluations")
      .update(prepared)
      .eq("id", evaluationId)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar registro." };
  }
}

export async function deleteEvaluationAction(
  evaluationId: string
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: current } = await supabase
      .from("evaluations")
      .select("*")
      .eq("id", evaluationId)
      .eq("user_id", user.id)
      .single();

    const { error } = await supabase
      .from("evaluations")
      .delete()
      .eq("id", evaluationId)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);

    if (current) {
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        entity_type: "evaluation",
        entity_id: evaluationId,
        action: "delete",
        old_data: current,
        reason: "Exclusão confirmada pelo estudante",
      });
    }

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao excluir registro." };
  }
}

export async function recordFullMockExamAction(
  payload: unknown,
  creditsUsed?: number
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const prepared = prepareFullMockExam(payload);

    if (creditsUsed && creditsUsed > 0) {
      const { data: movs } = await supabase
        .from("aero_credit_movements")
        .select("amount")
        .eq("user_id", user.id);
      const balance = (movs ?? []).reduce((s, m) => s + (m.amount as number), 0);
      if (balance < creditsUsed) {
        throw new Error(
          `Saldo insuficiente de créditos (atual: ${balance}, informado: ${creditsUsed}).`
        );
      }
    }

    const { data: exam, error: examErr } = await supabase
      .from("full_mock_exams")
      .insert({
        user_id: user.id,
        ...prepared.exam,
      })
      .select("*")
      .single();

    if (examErr) throw new Error(examErr.message);

    const sectionRows = prepared.sections.map((s) => ({
      user_id: user.id,
      full_mock_exam_id: exam.id,
      ...s,
    }));

    const { error: secErr } = await supabase.from("evaluations").insert(sectionRows);
    if (secErr) {
      await supabase.from("full_mock_exams").delete().eq("id", exam.id).eq("user_id", user.id);
      throw new Error(secErr.message);
    }

    if (creditsUsed && creditsUsed > 0) {
      const { error: credErr } = await supabase.rpc("record_aero_credit_movement", {
        p_movement_type: "credit_use",
        p_amount: creditsUsed,
        p_description: `Simulado completo: ${prepared.exam.exam_title}`,
        p_occurred_at: prepared.exam.occurred_at,
        p_full_mock_exam_id: exam.id,
      });
      if (credErr) {
        await supabase.from("full_mock_exams").delete().eq("id", exam.id).eq("user_id", user.id);
        throw new Error(credErr.message);
      }
    }

    revalidatePath("/", "layout");
    return { ok: true, data: exam };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao registrar simulado completo." };
  }
}

export async function recordCreditMovementAction(payload: unknown): Promise<ActionResult> {
  try {
    const { supabase } = await getAuthedClient();
    const parsed = creditMovementInputSchema.parse(payload);

    const { data, error } = await supabase.rpc("record_aero_credit_movement", {
      p_movement_type: parsed.movement_type,
      p_amount: parsed.amount,
      p_description: parsed.description,
      p_occurred_at: parsed.occurred_at ?? new Date().toISOString(),
    });

    if (error) throw new Error(error.message);

    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao movimentar créditos." };
  }
}

export async function createReviewAction(params: {
  discipline_id: string;
  topic_id: string;
  scheduled_for: string;
  interval_days?: number;
  reason: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const interval = params.interval_days ?? 1;

    const { data: rev, error } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        discipline_id: params.discipline_id,
        topic_id: params.topic_id,
        scheduled_for: params.scheduled_for,
        interval_days: interval,
        step_index: 0,
        status: "pending",
        reason: params.reason,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    await supabase.from("review_history").insert({
      user_id: user.id,
      review_id: rev.id,
      topic_id: params.topic_id,
      action: "scheduled",
      new_date: params.scheduled_for,
      new_interval_days: interval,
      notes: params.reason,
    });

    await supabase
      .from("syllabus_topics")
      .update({ next_review_at: params.scheduled_for })
      .eq("id", params.topic_id)
      .eq("user_id", user.id);

    revalidatePath("/", "layout");
    return { ok: true, data: rev };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao agendar revisão." };
  }
}

export async function completeReviewAction(params: {
  reviewId: string;
  accuracyPercentage: number | null;
  questionsCount: number | null;
  notes?: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: review, error: revErr } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", params.reviewId)
      .eq("user_id", user.id)
      .single();

    if (revErr || !review) throw new Error("Revisão não encontrada.");

    const [{ data: prefs }, { data: prof }, { data: priorRevs }] = await Promise.all([
      supabase.from("study_preferences").select("review_intervals_days").eq("user_id", user.id).single(),
      supabase.from("student_profiles").select("timezone").eq("id", user.id).single(),
      supabase
        .from("reviews")
        .select("id")
        .eq("user_id", user.id)
        .eq("topic_id", review.topic_id)
        .eq("status", "completed")
        .not("accuracy_percentage", "is", null),
    ]);

    const nowIso = new Date().toISOString();
    const tz = prof?.timezone ?? "America/Fortaleza";
    const todayKey = toDateKeyInTimezone(nowIso, tz);

    const decision = computeNextReviewDecision({
      baseDateKey: todayKey,
      intervalsDays: prefs?.review_intervals_days,
      currentStepIndex: review.step_index,
      accuracyPercentage: params.accuracyPercentage,
      questionsCount: params.questionsCount,
      priorValidReviewsCount: priorRevs?.length ?? 0,
    });

    const { error: updErr } = await supabase
      .from("reviews")
      .update({
        status: "completed",
        completed_at: nowIso,
        accuracy_percentage: params.accuracyPercentage,
        questions_count: params.questionsCount,
        notes: params.notes ?? null,
      })
      .eq("id", review.id)
      .eq("user_id", user.id);

    if (updErr) throw new Error(updErr.message);

    await supabase.from("review_history").insert({
      user_id: user.id,
      review_id: review.id,
      topic_id: review.topic_id,
      action: "completed",
      previous_date: review.scheduled_for,
      new_date: decision.nextScheduledFor,
      previous_interval_days: review.interval_days,
      new_interval_days: decision.nextIntervalDays,
      accuracy_percentage: params.accuracyPercentage,
      notes: decision.reason,
    });

    // Agenda automaticamente a próxima revisão do ciclo espaçado
    const { data: nextRev } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        discipline_id: review.discipline_id,
        topic_id: review.topic_id,
        scheduled_for: decision.nextScheduledFor,
        interval_days: decision.nextIntervalDays,
        step_index: decision.nextStepIndex,
        status: "pending",
        reason: decision.reason,
      })
      .select("id")
      .single();

    if (nextRev) {
      await supabase.from("review_history").insert({
        user_id: user.id,
        review_id: nextRev.id,
        topic_id: review.topic_id,
        action: "interval_adjusted",
        new_date: decision.nextScheduledFor,
        new_interval_days: decision.nextIntervalDays,
        notes: decision.reason,
      });
    }

    await supabase
      .from("syllabus_topics")
      .update({
        last_reviewed_at: nowIso,
        next_review_at: decision.nextScheduledFor,
        learning_status: decision.newLearningStatus,
        confidence_level: decision.newConfidence,
        recent_accuracy: params.accuracyPercentage ?? undefined,
        recommended_next_action: decision.reason,
      })
      .eq("id", review.topic_id)
      .eq("user_id", user.id);

    revalidatePath("/", "layout");
    return { ok: true, data: decision };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao concluir revisão." };
  }
}

export async function rescheduleOrCancelReviewAction(params: {
  reviewId: string;
  action: "rescheduled" | "cancelled";
  newDate?: string;
  notes?: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: review, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", params.reviewId)
      .eq("user_id", user.id)
      .single();
    if (error || !review) throw new Error("Revisão não encontrada.");

    const updatePayload =
      params.action === "rescheduled"
        ? {
            status: "rescheduled",
            scheduled_for: params.newDate ?? review.scheduled_for,
            notes: params.notes ?? review.notes,
          }
        : {
            status: "cancelled",
            notes: params.notes ?? "Cancelada pelo estudante",
          };

    const { error: updErr } = await supabase
      .from("reviews")
      .update(updatePayload)
      .eq("id", review.id)
      .eq("user_id", user.id);
    if (updErr) throw new Error(updErr.message);

    await supabase.from("review_history").insert({
      user_id: user.id,
      review_id: review.id,
      topic_id: review.topic_id,
      action: params.action,
      previous_date: review.scheduled_for,
      new_date: params.action === "rescheduled" ? updatePayload.scheduled_for : null,
      previous_interval_days: review.interval_days,
      notes: params.notes ?? null,
    });

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar revisão." };
  }
}

export async function generateWeeklyAdaptationAction(dateKey?: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const [profRes, prefsRes, discRes, topRes, actRes, sessRes, evalRes, examRes, revRes] =
      await Promise.all([
        supabase.from("student_profiles").select("timezone").eq("id", user.id).single(),
        supabase.from("study_preferences").select("*").eq("user_id", user.id).single(),
        supabase.from("disciplines").select("*").eq("user_id", user.id).is("archived_at", null),
        supabase.from("syllabus_topics").select("*").eq("user_id", user.id).is("archived_at", null),
        supabase.from("schedule_activities").select("*").eq("user_id", user.id),
        supabase.from("study_sessions").select("*").eq("user_id", user.id),
        supabase.from("evaluations").select("*").eq("user_id", user.id),
        supabase.from("full_mock_exams").select("*").eq("user_id", user.id),
        supabase.from("reviews").select("*").eq("user_id", user.id),
      ]);

    const tz = profRes.data?.timezone ?? "America/Fortaleza";
    const refDate = dateKey ?? toDateKeyInTimezone(new Date(), tz);
    const { weekStart, weekEnd } = getWeekBounds(refDate, tz);

    const analysis = computeWeeklyAdaptation({
      weekStart,
      weekEnd,
      timezone: tz,
      disciplines: (discRes.data ?? []) as Discipline[],
      topics: (topRes.data ?? []) as SyllabusTopic[],
      activities: (actRes.data ?? []) as ScheduleActivity[],
      sessions: (sessRes.data ?? []) as StudySession[],
      evaluations: (evalRes.data ?? []) as Evaluation[],
      fullMockExams: (examRes.data ?? []) as FullMockExam[],
      reviews: (revRes.data ?? []) as ReviewItem[],
      preferences: prefsRes.data as StudyPreferences,
    });

    const { data: saved, error } = await supabase
      .from("weekly_adaptations")
      .upsert(
        {
          user_id: user.id,
          week_start: analysis.weekStart,
          week_end: analysis.weekEnd,
          most_improved_discipline_id: analysis.mostImprovedDisciplineId,
          lowest_discipline_id: analysis.lowestDisciplineId,
          planned_minutes: analysis.plannedMinutes,
          completed_minutes: analysis.completedMinutes,
          adherence_percent: analysis.adherencePercent,
          analysis_payload: {
            highErrorTopics: analysis.highErrorTopics,
            topicsNeedingReview: analysis.topicsNeedingReview,
            minutesByDiscipline: analysis.minutesByDiscipline,
            proposedShareAdjustments: analysis.proposedShareAdjustments,
          },
          recommendations: analysis.recommendations,
        },
        { onConflict: "user_id,week_start" }
      )
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    revalidatePath("/", "layout");
    return { ok: true, data: saved };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao gerar análise semanal." };
  }
}
