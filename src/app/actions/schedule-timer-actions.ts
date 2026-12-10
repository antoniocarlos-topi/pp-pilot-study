import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { notifyWorkspaceRefresh } from "@/lib/workspace-sync";
import {
  SCHEDULE_ALGORITHM_VERSION,
  generateAdaptiveSchedule,
  hasTimeOverlap,
} from "@/domain/schedule-engine";
import {
  cancelTimerSessionState,
  completeTimerSessionState,
  pauseTimerSessionState,
  resetTimerSessionState,
  resumeTimerSessionState,
  startTimerSessionState,
} from "@/domain/timer-engine";
import { addDaysToDateKey, toDateKeyInTimezone } from "@/lib/timezone";
import type {
  ActivityStatus,
  ActivityType,
  Discipline,
  Evaluation,
  FullMockExam,
  ReviewItem,
  ScheduleActivity,
  StudyPreferences,
  StudySession,
  SyllabusTopic,
} from "@/types/domain";

export interface ActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function getAuthedClient() {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error("Sessão expirada ou usuário não autenticado.");
  }
  return { supabase, user };
}

export async function generateScheduleAction(params: {
  startDateKey: string;
  daysCount: number;
}): Promise<ActionResult<{ count: number; summary: string }>> {
  try {
    const { supabase, user } = await getAuthedClient();

    const [profileRes, prefsRes, discRes, topRes, evalRes, examRes, revRes, actRes, planCountRes] =
      await Promise.all([
        supabase.from("student_profiles").select("timezone").eq("id", user.id).single(),
        supabase.from("study_preferences").select("*").eq("user_id", user.id).single(),
        supabase.from("disciplines").select("*").eq("user_id", user.id).is("archived_at", null),
        supabase.from("syllabus_topics").select("*").eq("user_id", user.id).is("archived_at", null),
        supabase.from("evaluations").select("*").eq("user_id", user.id),
        supabase.from("full_mock_exams").select("*").eq("user_id", user.id),
        supabase.from("reviews").select("*").eq("user_id", user.id),
        supabase.from("schedule_activities").select("*").eq("user_id", user.id),
        supabase.from("schedule_plans").select("version_number").eq("user_id", user.id).order("version_number", { ascending: false }).limit(1),
      ]);

    const err =
      profileRes.error ||
      prefsRes.error ||
      discRes.error ||
      topRes.error ||
      evalRes.error ||
      examRes.error ||
      revRes.error ||
      actRes.error;
    if (err) throw new Error(err.message);

    const timezone = profileRes.data?.timezone ?? "America/Fortaleza";
    const prefs = prefsRes.data as StudyPreferences;
    const endDateKey = addDaysToDateKey(params.startDateKey, Math.max(0, params.daysCount - 1));

    const generation = generateAdaptiveSchedule({
      startDateKey: params.startDateKey,
      daysCount: params.daysCount,
      timezone,
      preferences: prefs,
      disciplines: (discRes.data ?? []) as Discipline[],
      topics: (topRes.data ?? []) as SyllabusTopic[],
      evaluations: (evalRes.data ?? []) as Evaluation[],
      fullMockExams: (examRes.data ?? []) as FullMockExam[],
      reviews: (revRes.data ?? []) as ReviewItem[],
      existingActivities: (actRes.data ?? []) as ScheduleActivity[],
    });

    const nextVersion = ((planCountRes.data?.[0]?.version_number as number | undefined) ?? 0) + 1;

    await supabase
      .from("schedule_plans")
      .update({ is_active: false })
      .eq("user_id", user.id)
      .eq("is_active", true);

    const { data: plan, error: planErr } = await supabase
      .from("schedule_plans")
      .insert({
        user_id: user.id,
        plan_date_start: params.startDateKey,
        plan_date_end: endDateKey,
        version_number: nextVersion,
        algorithm_version: SCHEDULE_ALGORITHM_VERSION,
        weights_snapshot: prefs.algorithm_weights,
        priorities_snapshot: { priorities: generation.priorities },
        generation_summary: generation.summary,
        is_active: true,
      })
      .select("id")
      .single();

    if (planErr) throw new Error(planErr.message);

    // Preserva atividades concluídas e em andamento; substitui apenas pendentes futuras do intervalo
    const { error: delErr } = await supabase
      .from("schedule_activities")
      .delete()
      .eq("user_id", user.id)
      .gte("activity_date", params.startDateKey)
      .lte("activity_date", endDateKey)
      .eq("status", "pending");

    if (delErr) throw new Error(delErr.message);

    if (generation.activities.length > 0) {
      const rows = generation.activities.map((a) => ({
        ...a,
        user_id: user.id,
        plan_id: plan.id,
      }));
      const { error: insErr } = await supabase.from("schedule_activities").insert(rows);
      if (insErr) throw new Error(insErr.message);
    }

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_plan",
      entity_id: plan.id,
      action: "generate",
      new_data: {
        startDateKey: params.startDateKey,
        endDateKey,
        version: nextVersion,
        count: generation.activities.length,
      },
      reason: generation.summary,
    });

    notifyWorkspaceRefresh();
    return {
      ok: true,
      data: { count: generation.activities.length, summary: generation.summary },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao gerar cronograma." };
  }
}

export async function updateActivityStatusAction(params: {
  activityId: string;
  status: ActivityStatus;
  changeNotes?: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();

    const { data: current, error: fetchErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("id", params.activityId)
      .eq("user_id", user.id)
      .single();

    if (fetchErr || !current) throw new Error("Atividade não encontrada.");

    const { error: updErr } = await supabase
      .from("schedule_activities")
      .update({
        status: params.status,
        change_notes: params.changeNotes ?? current.change_notes,
      })
      .eq("id", params.activityId)
      .eq("user_id", user.id);

    if (updErr) throw new Error(updErr.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: params.activityId,
      action: `status_${params.status}`,
      old_data: { status: current.status },
      new_data: { status: params.status },
      reason: params.changeNotes ?? null,
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar atividade." };
  }
}

export async function skipMultipleActivitiesAction(params: {
  activityIds: string[];
  changeNotes: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    if (params.activityIds.length === 0) return { ok: true };

    const { error } = await supabase
      .from("schedule_activities")
      .update({
        status: "skipped",
        change_notes: params.changeNotes,
      })
      .in("id", params.activityIds)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: null,
      action: "bulk_skip",
      new_data: { activityIds: params.activityIds },
      reason: params.changeNotes,
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao descartar atividades." };
  }
}

export async function rescheduleActivityAction(params: {
  activityId: string;
  newDateKey: string;
  newStartTimeIso: string;
  newEndTimeIso: string;
  plannedMinutes: number;
  allowIntentionalOverlap?: boolean;
  reason?: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();

    const startMs = new Date(params.newStartTimeIso).getTime();
    const endMs = new Date(params.newEndTimeIso).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      throw new Error("Horário final deve ser posterior ao horário inicial.");
    }

    const { data: sameDayActs, error: dayErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("user_id", user.id)
      .eq("activity_date", params.newDateKey)
      .neq("id", params.activityId);

    if (dayErr) throw new Error(dayErr.message);

    const overlaps = hasTimeOverlap(startMs, endMs, sameDayActs ?? []);
    if (overlaps && !params.allowIntentionalOverlap) {
      throw new Error(
        "Conflito de horário detectado com outra atividade nesse dia. Escolha outro horário ou marque sobreposição intencional."
      );
    }

    const { data: current, error: curErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("id", params.activityId)
      .eq("user_id", user.id)
      .single();

    if (curErr || !current) throw new Error("Atividade não encontrada.");

    const { error: updErr } = await supabase
      .from("schedule_activities")
      .update({
        activity_date: params.newDateKey,
        start_time: params.newStartTimeIso,
        end_time: params.newEndTimeIso,
        planned_minutes: params.plannedMinutes,
        status: "rescheduled",
        is_intentional_overlap: Boolean(params.allowIntentionalOverlap),
        change_notes: params.reason ?? "Reagendada pelo estudante",
      })
      .eq("id", params.activityId)
      .eq("user_id", user.id);

    if (updErr) throw new Error(updErr.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: params.activityId,
      action: "reschedule",
      old_data: {
        activity_date: current.activity_date,
        start_time: current.start_time,
        end_time: current.end_time,
      },
      new_data: {
        activity_date: params.newDateKey,
        start_time: params.newStartTimeIso,
        end_time: params.newEndTimeIso,
      },
      reason: params.reason ?? "Reagendamento manual",
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao reagendar." };
  }
}

export async function updateActivityDetailsAction(params: {
  activityId: string;
  title: string;
  discipline_id: string | null;
  topic_id: string | null;
  material_id: string | null;
  activity_type: ActivityType;
  objective_instruction?: string | null;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    if (!params.title.trim()) throw new Error("Título obrigatório.");

    const { error } = await supabase
      .from("schedule_activities")
      .update({
        title: params.title.trim(),
        discipline_id: params.discipline_id,
        topic_id: params.topic_id,
        material_id: params.material_id,
        activity_type: params.activity_type,
        objective_instruction: params.objective_instruction?.trim() || null,
      })
      .eq("id", params.activityId)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar detalhes." };
  }
}

export async function updateAndRescheduleActivityAction(params: {
  activityId: string;
  title: string;
  discipline_id: string | null;
  topic_id: string | null;
  material_id: string | null;
  activity_type: ActivityType;
  objective_instruction?: string | null;
  status?: ActivityStatus;
  newDateKey: string;
  newStartTimeIso: string;
  newEndTimeIso: string;
  plannedMinutes: number;
  allowIntentionalOverlap?: boolean;
  reason?: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    if (!params.title.trim()) throw new Error("Título obrigatório.");
    if (!Number.isFinite(params.plannedMinutes) || params.plannedMinutes < 5 || params.plannedMinutes > 720) {
      throw new Error("Duração deve estar entre 5 e 720 minutos.");
    }

    const startMs = new Date(params.newStartTimeIso).getTime();
    const endMs = new Date(params.newEndTimeIso).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      throw new Error("Horário final deve ser posterior ao horário inicial.");
    }

    const { data: current, error: curErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("id", params.activityId)
      .eq("user_id", user.id)
      .single();

    if (curErr || !current) throw new Error("Atividade não encontrada.");

    const nextStatus: ActivityStatus =
      params.status ??
      (current.activity_date !== params.newDateKey ||
      new Date(current.start_time).getTime() !== startMs ||
      new Date(current.end_time).getTime() !== endMs ||
      current.planned_minutes !== params.plannedMinutes
        ? "rescheduled"
        : current.status);

    if (nextStatus !== "cancelled" && nextStatus !== "skipped" && !params.allowIntentionalOverlap) {
      const { data: sameDayActs, error: dayErr } = await supabase
        .from("schedule_activities")
        .select("*")
        .eq("user_id", user.id)
        .eq("activity_date", params.newDateKey)
        .neq("id", params.activityId);

      if (dayErr) throw new Error(dayErr.message);

      if (hasTimeOverlap(startMs, endMs, sameDayActs ?? [])) {
        throw new Error(
          "Conflito de horário detectado com outra atividade nesse dia. Escolha outro horário ou marque sobreposição intencional."
        );
      }
    }

    const scheduleChanged =
      current.activity_date !== params.newDateKey ||
      new Date(current.start_time).getTime() !== startMs ||
      new Date(current.end_time).getTime() !== endMs ||
      current.planned_minutes !== params.plannedMinutes;

    const { error: updErr } = await supabase
      .from("schedule_activities")
      .update({
        title: params.title.trim(),
        discipline_id: params.activity_type === "break" ? null : params.discipline_id,
        topic_id: params.activity_type === "break" ? null : params.topic_id,
        material_id: params.activity_type === "break" ? null : params.material_id,
        activity_type: params.activity_type,
        objective_instruction: params.objective_instruction?.trim() || null,
        activity_date: params.newDateKey,
        start_time: params.newStartTimeIso,
        end_time: params.newEndTimeIso,
        planned_minutes: Math.round(params.plannedMinutes),
        status: nextStatus,
        is_intentional_overlap: Boolean(params.allowIntentionalOverlap),
        change_notes: scheduleChanged ? (params.reason ?? "Editada pelo estudante") : current.change_notes,
      })
      .eq("id", params.activityId)
      .eq("user_id", user.id);

    if (updErr) throw new Error(updErr.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: params.activityId,
      action: scheduleChanged ? "reschedule" : "update_details",
      old_data: {
        title: current.title,
        status: current.status,
        activity_date: current.activity_date,
        start_time: current.start_time,
        end_time: current.end_time,
        planned_minutes: current.planned_minutes,
      },
      new_data: {
        title: params.title.trim(),
        status: nextStatus,
        activity_date: params.newDateKey,
        start_time: params.newStartTimeIso,
        end_time: params.newEndTimeIso,
        planned_minutes: Math.round(params.plannedMinutes),
      },
      reason: params.reason ?? "Editada pelo estudante",
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar atividade." };
  }
}

export async function createManualActivityAction(params: {
  discipline_id: string | null;
  topic_id: string | null;
  material_id: string | null;
  activity_date: string;
  start_time: string;
  end_time: string;
  planned_minutes: number;
  activity_type: ActivityType;
  title: string;
  objective_instruction?: string;
  allowIntentionalOverlap?: boolean;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    if (!params.title.trim()) {
      throw new Error("Título da atividade é obrigatório.");
    }
    if (!Number.isFinite(params.planned_minutes) || params.planned_minutes < 5 || params.planned_minutes > 720) {
      throw new Error("Duração deve estar entre 5 e 720 minutos.");
    }

    const startMs = new Date(params.start_time).getTime();
    const endMs = new Date(params.end_time).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      throw new Error("Horário final deve ser maior que o inicial.");
    }

    const { data: sameDayActs, error: dayErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("user_id", user.id)
      .eq("activity_date", params.activity_date);

    if (dayErr) throw new Error(dayErr.message);

    if (hasTimeOverlap(startMs, endMs, sameDayActs ?? []) && !params.allowIntentionalOverlap) {
      throw new Error("Existe outra atividade ocupando este horário.");
    }

    const { data: inserted, error } = await supabase
      .from("schedule_activities")
      .insert({
        user_id: user.id,
        discipline_id: params.activity_type === "break" ? null : params.discipline_id,
        topic_id: params.activity_type === "break" ? null : params.topic_id,
        material_id: params.activity_type === "break" ? null : params.material_id,
        activity_date: params.activity_date,
        start_time: params.start_time,
        end_time: params.end_time,
        planned_minutes: Math.round(params.planned_minutes),
        activity_type: params.activity_type,
        status: "pending",
        title: params.title.trim(),
        objective_instruction: params.objective_instruction?.trim() || null,
        priority_reason: "Criada manualmente pelo estudante",
        is_intentional_overlap: Boolean(params.allowIntentionalOverlap),
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: inserted?.id ?? null,
      action: "create_manual",
      new_data: {
        title: params.title.trim(),
        activity_date: params.activity_date,
        start_time: params.start_time,
        end_time: params.end_time,
        planned_minutes: Math.round(params.planned_minutes),
      },
      reason: "Atividade adicionada manualmente",
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao criar atividade." };
  }
}

export async function duplicateActivityAction(params: {
  activityId: string;
  targetDateKey: string;
  newStartTimeIso: string;
  newEndTimeIso: string;
  allowIntentionalOverlap?: boolean;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const startMs = new Date(params.newStartTimeIso).getTime();
    const endMs = new Date(params.newEndTimeIso).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
      throw new Error("Horário final deve ser maior que o inicial.");
    }

    const { data: source, error: srcErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("id", params.activityId)
      .eq("user_id", user.id)
      .single();

    if (srcErr || !source) throw new Error("Atividade original não encontrada.");

    const { data: sameDayActs, error: dayErr } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("user_id", user.id)
      .eq("activity_date", params.targetDateKey);

    if (dayErr) throw new Error(dayErr.message);

    if (hasTimeOverlap(startMs, endMs, sameDayActs ?? []) && !params.allowIntentionalOverlap) {
      throw new Error("Já existe outra atividade ocupando este horário na data de destino.");
    }

    const plannedMinutes = Math.max(5, Math.round((endMs - startMs) / 60_000));
    const { error: insErr } = await supabase.from("schedule_activities").insert({
      user_id: user.id,
      discipline_id: source.discipline_id,
      module_id: source.module_id,
      topic_id: source.topic_id,
      material_id: source.material_id,
      activity_date: params.targetDateKey,
      start_time: params.newStartTimeIso,
      end_time: params.newEndTimeIso,
      planned_minutes: plannedMinutes,
      activity_type: source.activity_type,
      status: "pending",
      title: source.title,
      objective_instruction: source.objective_instruction,
      priority_reason: "Duplicada pelo estudante",
      is_intentional_overlap: Boolean(params.allowIntentionalOverlap),
      original_activity_id: source.id,
    });

    if (insErr) throw new Error(insErr.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao duplicar atividade." };
  }
}

export async function swapScheduleActivitySlotsAction(params: {
  firstActivityId: string;
  secondActivityId: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: pair, error } = await supabase
      .from("schedule_activities")
      .select("*")
      .eq("user_id", user.id)
      .in("id", [params.firstActivityId, params.secondActivityId]);

    if (error || !pair || pair.length !== 2) {
      throw new Error("Não foi possível localizar as duas atividades para reordenar.");
    }

    const [a, b] = pair as ScheduleActivity[];
    if (a.activity_date !== b.activity_date) {
      throw new Error("A reordenação rápida só pode ser feita entre blocos do mesmo dia.");
    }

    const sorted = [a, b].sort(
      (x, y) => new Date(x.start_time).getTime() - new Date(y.start_time).getTime()
    );
    const earlier = sorted[0];
    const later = sorted[1];

    const earlierStartMs = new Date(earlier.start_time).getTime();
    const laterEndMs = new Date(later.end_time).getTime();
    const laterDurMs = later.planned_minutes * 60_000;
    const earlierDurMs = earlier.planned_minutes * 60_000;

    if (laterEndMs - earlierStartMs < earlierDurMs + laterDurMs) {
      throw new Error("Os blocos possuem sobreposição atual; ajuste os horários no editor.");
    }

    // later passa a ocupar o início da janela; earlier vai para o final da janela
    const newLaterStart = new Date(earlierStartMs).toISOString();
    const newLaterEnd = new Date(earlierStartMs + laterDurMs).toISOString();
    const newEarlierStart = new Date(laterEndMs - earlierDurMs).toISOString();
    const newEarlierEnd = new Date(laterEndMs).toISOString();

    const [u1, u2] = await Promise.all([
      supabase
        .from("schedule_activities")
        .update({
          start_time: newLaterStart,
          end_time: newLaterEnd,
          change_notes: "Ordem ajustada no cronograma",
        })
        .eq("id", later.id)
        .eq("user_id", user.id),
      supabase
        .from("schedule_activities")
        .update({
          start_time: newEarlierStart,
          end_time: newEarlierEnd,
          change_notes: "Ordem ajustada no cronograma",
        })
        .eq("id", earlier.id)
        .eq("user_id", user.id),
    ]);

    if (u1.error) throw new Error(u1.error.message);
    if (u2.error) throw new Error(u2.error.message);

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao reordenar atividades." };
  }
}

export async function deleteActivityAction(activityId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();

    const { data: openSess, error: sessErr } = await supabase
      .from("study_sessions")
      .select("id")
      .eq("user_id", user.id)
      .eq("activity_id", activityId)
      .in("status", ["running", "paused"]);

    if (sessErr) throw new Error(sessErr.message);
    if (openSess && openSess.length > 0) {
      throw new Error(
        "Esta atividade está com um temporizador aberto. Finalize ou cancele a sessão antes de excluir."
      );
    }

    const { data: existing, error: fetchErr } = await supabase
      .from("schedule_activities")
      .select("id, title, activity_date, start_time, end_time")
      .eq("id", activityId)
      .eq("user_id", user.id)
      .single();

    if (fetchErr || !existing) throw new Error("Atividade não encontrada.");

    const { error: delErr } = await supabase
      .from("schedule_activities")
      .delete()
      .eq("id", activityId)
      .eq("user_id", user.id);

    if (delErr) throw new Error(delErr.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: activityId,
      action: "delete",
      old_data: existing,
      reason: "Excluída pelo estudante",
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao excluir atividade." };
  }
}

export async function deleteDayActivitiesAction(params: {
  dateKey: string;
  includeCompleted?: boolean;
}): Promise<ActionResult<{ deleted: number }>> {
  try {
    const { supabase, user } = await getAuthedClient();

    let query = supabase
      .from("schedule_activities")
      .select("id")
      .eq("user_id", user.id)
      .eq("activity_date", params.dateKey);

    if (!params.includeCompleted) {
      query = query.neq("status", "completed");
    }

    const { data: targets, error: fetchErr } = await query;
    if (fetchErr) throw new Error(fetchErr.message);

    const targetIds = (targets ?? []).map((t) => t.id as string);
    if (targetIds.length === 0) return { ok: true, data: { deleted: 0 } };

    const { data: openSess, error: sessErr } = await supabase
      .from("study_sessions")
      .select("id")
      .eq("user_id", user.id)
      .in("activity_id", targetIds)
      .in("status", ["running", "paused"]);

    if (sessErr) throw new Error(sessErr.message);
    if (openSess && openSess.length > 0) {
      throw new Error(
        "Há um temporizador ativo vinculado a uma tarefa deste dia. Finalize ou cancele a sessão antes de limpar o dia."
      );
    }

    const { error: delErr } = await supabase
      .from("schedule_activities")
      .delete()
      .in("id", targetIds)
      .eq("user_id", user.id);

    if (delErr) throw new Error(delErr.message);

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_activity",
      entity_id: null,
      action: "delete_day",
      old_data: { dateKey: params.dateKey, count: targetIds.length, includeCompleted: Boolean(params.includeCompleted) },
      reason: "Limpeza diária de cronograma",
    });

    notifyWorkspaceRefresh();
    return { ok: true, data: { deleted: targetIds.length } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao limpar atividades do dia." };
  }
}

export async function clearScheduleAction(params: {
  scope: "all" | "pending_only" | "from_date";
  fromDateKey?: string;
}): Promise<ActionResult<{ deletedActivities: number }>> {
  try {
    const { supabase, user } = await getAuthedClient();

    let query = supabase
      .from("schedule_activities")
      .select("id")
      .eq("user_id", user.id);

    if (params.scope === "pending_only") {
      query = query.in("status", ["pending", "rescheduled", "in_progress"]);
    } else if (params.scope === "from_date") {
      if (!params.fromDateKey) throw new Error("Data inicial obrigatória.");
      query = query.gte("activity_date", params.fromDateKey).neq("status", "completed");
    }

    const { data: targets, error: fetchErr } = await query;
    if (fetchErr) throw new Error(fetchErr.message);

    const targetIds = (targets ?? []).map((t) => t.id as string);

    if (targetIds.length > 0) {
      const { data: openSess, error: sessErr } = await supabase
        .from("study_sessions")
        .select("id")
        .eq("user_id", user.id)
        .in("activity_id", targetIds)
        .in("status", ["running", "paused"]);

      if (sessErr) throw new Error(sessErr.message);
      if (openSess && openSess.length > 0) {
        throw new Error(
          "Há um temporizador aberto vinculado ao cronograma. Finalize ou cancele o temporizador antes de limpar."
        );
      }

      const { error: delActErr } = await supabase
        .from("schedule_activities")
        .delete()
        .in("id", targetIds)
        .eq("user_id", user.id);

      if (delActErr) throw new Error(delActErr.message);
    }

    if (params.scope === "all") {
      const { error: delPlanErr } = await supabase
        .from("schedule_plans")
        .delete()
        .eq("user_id", user.id);
      if (delPlanErr) throw new Error(delPlanErr.message);
    }

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "schedule_plan",
      entity_id: null,
      action: `clear_${params.scope}`,
      old_data: { deletedActivities: targetIds.length, fromDateKey: params.fromDateKey ?? null },
      reason: "Limpeza solicitada pelo estudante",
    });

    notifyWorkspaceRefresh();
    return { ok: true, data: { deletedActivities: targetIds.length } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao limpar cronograma." };
  }
}

export async function startSessionAction(params: {
  activityId?: string | null;
  disciplineId?: string | null;
  topicId?: string | null;
  sessionType: ActivityType;
  plannedMinutes: number;
}): Promise<ActionResult<StudySession>> {
  try {
    const { supabase, user } = await getAuthedClient();

    // Impede duas sessões abertas simultâneas
    const { data: openSessions, error: openErr } = await supabase
      .from("study_sessions")
      .select("id")
      .eq("user_id", user.id)
      .in("status", ["running", "paused"]);

    if (openErr) throw new Error(openErr.message);
    if (openSessions && openSessions.length > 0) {
      throw new Error("Já existe uma sessão aberta. Retome ou encerre a sessão atual antes de iniciar outra.");
    }

    const sessionId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    const { session, event } = startTimerSessionState({
      id: sessionId,
      user_id: user.id,
      activity_id: params.activityId ?? null,
      discipline_id: params.disciplineId ?? null,
      topic_id: params.topicId ?? null,
      session_type: params.sessionType,
      planned_minutes: params.plannedMinutes,
      nowIso,
    });

    const { data: inserted, error: insErr } = await supabase
      .from("study_sessions")
      .insert(session)
      .select("*")
      .single();

    if (insErr) throw new Error(insErr.message);

    const { error: evErr } = await supabase.from("session_events").insert(event);
    if (evErr) throw new Error(evErr.message);

    if (params.activityId) {
      await supabase
        .from("schedule_activities")
        .update({ status: "in_progress" })
        .eq("id", params.activityId)
        .eq("user_id", user.id);
    }

    notifyWorkspaceRefresh();
    return { ok: true, data: inserted as StudySession };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao iniciar sessão." };
  }
}

export async function pauseSessionAction(sessionId: string): Promise<ActionResult<StudySession>> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: current, error } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .single();
    if (error || !current) throw new Error("Sessão não encontrada.");

    const nowIso = new Date().toISOString();
    const { session, event } = pauseTimerSessionState(current as StudySession, nowIso);

    const { data: updated, error: updErr } = await supabase
      .from("study_sessions")
      .update({
        status: session.status,
        last_resumed_at: session.last_resumed_at,
        accumulated_effective_seconds: session.accumulated_effective_seconds,
        accumulated_pause_seconds: session.accumulated_pause_seconds,
      })
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .select("*")
      .single();
    if (updErr) throw new Error(updErr.message);

    await supabase.from("session_events").insert(event);
    notifyWorkspaceRefresh();
    return { ok: true, data: updated as StudySession };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao pausar sessão." };
  }
}

export async function resumeSessionAction(sessionId: string): Promise<ActionResult<StudySession>> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: current, error } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .single();
    if (error || !current) throw new Error("Sessão não encontrada.");

    const { data: lastPause } = await supabase
      .from("session_events")
      .select("event_at")
      .eq("session_id", sessionId)
      .eq("event_type", "pause")
      .order("event_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nowIso = new Date().toISOString();
    const { session, event } = resumeTimerSessionState(
      current as StudySession,
      nowIso,
      lastPause?.event_at ?? null
    );

    const { data: updated, error: updErr } = await supabase
      .from("study_sessions")
      .update({
        status: session.status,
        last_resumed_at: session.last_resumed_at,
        accumulated_pause_seconds: session.accumulated_pause_seconds,
      })
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .select("*")
      .single();
    if (updErr) throw new Error(updErr.message);

    await supabase.from("session_events").insert(event);
    notifyWorkspaceRefresh();
    return { ok: true, data: updated as StudySession };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao retomar sessão." };
  }
}

export async function completeSessionAction(
  sessionId: string,
  notes?: string
): Promise<ActionResult<StudySession>> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: current, error } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .single();
    if (error || !current) throw new Error("Sessão não encontrada.");

    const { data: lastPause } = await supabase
      .from("session_events")
      .select("event_at")
      .eq("session_id", sessionId)
      .eq("event_type", "pause")
      .order("event_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nowIso = new Date().toISOString();
    const { session, event } = completeTimerSessionState(
      current as StudySession,
      nowIso,
      lastPause?.event_at ?? null
    );

    const { data: updated, error: updErr } = await supabase
      .from("study_sessions")
      .update({
        status: session.status,
        last_resumed_at: session.last_resumed_at,
        ended_at: session.ended_at,
        accumulated_effective_seconds: session.accumulated_effective_seconds,
        accumulated_pause_seconds: session.accumulated_pause_seconds,
        notes: notes ?? current.notes,
      })
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .select("*")
      .single();
    if (updErr) throw new Error(updErr.message);

    await supabase.from("session_events").insert(event);

    // Atualiza atividade associada e tempo acumulado do assunto + agenda primeira revisão se necessário
    if (current.activity_id) {
      await supabase
        .from("schedule_activities")
        .update({ status: "completed" })
        .eq("id", current.activity_id)
        .eq("user_id", user.id);
    }

    if (!current.is_break && current.topic_id) {
      const { data: topic } = await supabase
        .from("syllabus_topics")
        .select("*")
        .eq("id", current.topic_id)
        .eq("user_id", user.id)
        .single();

      if (topic) {
        const effectiveAdded = session.accumulated_effective_seconds;
        const { data: prof } = await supabase
          .from("student_profiles")
          .select("timezone")
          .eq("id", user.id)
          .single();
        const tz = prof?.timezone ?? "America/Fortaleza";
        const todayKey = toDateKeyInTimezone(nowIso, tz);
        const nextRevKey = addDaysToDateKey(todayKey, 1);

        await supabase
          .from("syllabus_topics")
          .update({
            accumulated_study_seconds: (topic.accumulated_study_seconds ?? 0) + effectiveAdded,
            first_studied_at: topic.first_studied_at ?? nowIso,
            last_studied_at: nowIso,
            learning_status:
              topic.learning_status === "not_started" || topic.learning_status === "planned"
                ? "studied"
                : topic.learning_status,
            next_review_at: topic.next_review_at ?? nextRevKey,
          })
          .eq("id", topic.id)
          .eq("user_id", user.id);

        // Cria revisão espaçada inicial (1 dia) se não houver revisão pendente para o assunto
        const { data: existingRev } = await supabase
          .from("reviews")
          .select("id")
          .eq("user_id", user.id)
          .eq("topic_id", topic.id)
          .in("status", ["pending", "rescheduled"])
          .limit(1);

        if (!existingRev || existingRev.length === 0) {
          const { data: createdRev } = await supabase
            .from("reviews")
            .insert({
              user_id: user.id,
              discipline_id: topic.discipline_id,
              topic_id: topic.id,
              scheduled_for: nextRevKey,
              interval_days: 1,
              step_index: 0,
              status: "pending",
              reason: "Revisão espaçada inicial automática após sessão de estudo concluída",
            })
            .select("id")
            .single();

          if (createdRev) {
            await supabase.from("review_history").insert({
              user_id: user.id,
              review_id: createdRev.id,
              topic_id: topic.id,
              action: "scheduled",
              new_date: nextRevKey,
              new_interval_days: 1,
              notes: "Agendada automaticamente após estudo",
            });
          }
        }
      }
    }

    notifyWorkspaceRefresh();
    return { ok: true, data: updated as StudySession };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao finalizar sessão." };
  }
}

export async function resetSessionAction(
  sessionId: string,
  reason?: string
): Promise<ActionResult<StudySession>> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: current, error } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .single();
    if (error || !current) throw new Error("Sessão não encontrada.");

    const nowIso = new Date().toISOString();
    const { session, event } = resetTimerSessionState(
      current as StudySession,
      nowIso,
      reason
    );

    const { data: updated, error: updErr } = await supabase
      .from("study_sessions")
      .update({
        status: session.status,
        started_at: session.started_at,
        last_resumed_at: session.last_resumed_at,
        ended_at: null,
        accumulated_effective_seconds: 0,
        accumulated_pause_seconds: 0,
        manual_adjustment_seconds: 0,
      })
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .select("*")
      .single();
    if (updErr) throw new Error(updErr.message);

    await supabase.from("session_events").insert(event);
    notifyWorkspaceRefresh();
    return { ok: true, data: updated as StudySession };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao reiniciar sessão." };
  }
}

export async function cancelSessionAction(
  sessionId: string,
  reason: string
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: current, error } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .single();
    if (error || !current) throw new Error("Sessão não encontrada.");

    const nowIso = new Date().toISOString();
    const { session, event } = cancelTimerSessionState(
      current as StudySession,
      nowIso,
      reason
    );

    const { error: updErr } = await supabase
      .from("study_sessions")
      .update({
        status: session.status,
        last_resumed_at: null,
        ended_at: session.ended_at,
        notes: session.notes,
      })
      .eq("id", sessionId)
      .eq("user_id", user.id);
    if (updErr) throw new Error(updErr.message);

    await supabase.from("session_events").insert(event);

    if (current.activity_id) {
      await supabase
        .from("schedule_activities")
        .update({ status: "pending" })
        .eq("id", current.activity_id)
        .eq("user_id", user.id);
    }

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao cancelar sessão." };
  }
}

export async function adjustSessionDurationAction(params: {
  sessionId: string;
  deltaMinutes: number;
  reason: string;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    if (!params.reason.trim()) {
      throw new Error("Informe o motivo do ajuste manual.");
    }
    const { data: current, error } = await supabase
      .from("study_sessions")
      .select("*")
      .eq("id", params.sessionId)
      .eq("user_id", user.id)
      .single();
    if (error || !current) throw new Error("Sessão não encontrada.");

    const deltaSeconds = Math.round(params.deltaMinutes * 60);
    const nextAdjustment = (current.manual_adjustment_seconds ?? 0) + deltaSeconds;
    if ((current.accumulated_effective_seconds ?? 0) + nextAdjustment < 0) {
      throw new Error("O ajuste não pode tornar a duração efetiva negativa.");
    }

    const { error: updErr } = await supabase
      .from("study_sessions")
      .update({ manual_adjustment_seconds: nextAdjustment })
      .eq("id", params.sessionId)
      .eq("user_id", user.id);
    if (updErr) throw new Error(updErr.message);

    await supabase.from("session_events").insert({
      user_id: user.id,
      session_id: params.sessionId,
      event_type: "manual_adjust",
      event_at: new Date().toISOString(),
      delta_seconds: deltaSeconds,
      reason: params.reason,
    });

    await supabase.from("audit_logs").insert({
      user_id: user.id,
      entity_type: "study_session",
      entity_id: params.sessionId,
      action: "manual_adjust",
      old_data: { manual_adjustment_seconds: current.manual_adjustment_seconds },
      new_data: { manual_adjustment_seconds: nextAdjustment },
      reason: params.reason,
    });

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao ajustar duração." };
  }
}
