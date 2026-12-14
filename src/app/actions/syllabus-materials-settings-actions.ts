import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { notifyWorkspaceRefresh } from "@/lib/workspace-sync";
import { syncOfficialSyllabusForUser } from "@/services/bootstrap-service";
import {
  materialInputSchema,
  settingsUpdateSchema,
} from "@/lib/validation/schemas";
import type { LearningStatus, ValidationStatus } from "@/types/domain";
import type { ActionResult } from "./schedule-timer-actions";

async function getAuthedClient() {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Usuário não autenticado.");
  return { supabase, user };
}

export async function createModuleAction(params: {
  discipline_id: string;
  title: string;
  description?: string;
  validation_status: ValidationStatus;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { error } = await supabase.from("syllabus_modules").insert({
      user_id: user.id,
      discipline_id: params.discipline_id,
      title: params.title.trim(),
      description: params.description?.trim() || null,
      validation_status: params.validation_status,
    });
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao criar módulo." };
  }
}

export async function createTopicAction(params: {
  discipline_id: string;
  module_id: string;
  parent_topic_id?: string | null;
  title: string;
  description?: string;
  validation_status: ValidationStatus;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { error } = await supabase.from("syllabus_topics").insert({
      user_id: user.id,
      discipline_id: params.discipline_id,
      module_id: params.module_id,
      parent_topic_id: params.parent_topic_id ?? null,
      title: params.title.trim(),
      description: params.description?.trim() || null,
      validation_status: params.validation_status,
      learning_status: "not_started",
      confidence_level: "unknown",
    });
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao criar assunto." };
  }
}

export async function updateTopicAction(params: {
  topicId: string;
  title?: string;
  description?: string | null;
  learning_status?: LearningStatus;
  validation_status?: ValidationStatus;
  recommended_next_action?: string | null;
  archived_at?: string | null;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const patch: Record<string, unknown> = {};
    if (params.title !== undefined) patch.title = params.title.trim();
    if (params.description !== undefined) patch.description = params.description;
    if (params.learning_status !== undefined) patch.learning_status = params.learning_status;
    if (params.validation_status !== undefined) patch.validation_status = params.validation_status;
    if (params.recommended_next_action !== undefined) {
      patch.recommended_next_action = params.recommended_next_action;
    }
    if (params.archived_at !== undefined) patch.archived_at = params.archived_at;

    const { error } = await supabase
      .from("syllabus_topics")
      .update(patch)
      .eq("id", params.topicId)
      .eq("user_id", user.id);

    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar assunto." };
  }
}

export async function updateModuleAction(params: {
  moduleId: string;
  title: string;
  description?: string | null;
  validation_status: ValidationStatus;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    if (!params.title.trim()) throw new Error("Título do módulo é obrigatório.");
    const { error } = await supabase
      .from("syllabus_modules")
      .update({
        title: params.title.trim(),
        description: params.description?.trim() || null,
        validation_status: params.validation_status,
      })
      .eq("id", params.moduleId)
      .eq("user_id", user.id);
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao atualizar módulo." };
  }
}

export async function toggleArchiveModuleAction(
  moduleId: string,
  archive: boolean
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { error } = await supabase
      .from("syllabus_modules")
      .update({ archived_at: archive ? new Date().toISOString() : null })
      .eq("id", moduleId)
      .eq("user_id", user.id);
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao arquivar/restaurar módulo." };
  }
}

export async function createOrUpdateMaterialAction(
  payload: unknown,
  materialId?: string
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const parsed = materialInputSchema.parse(payload);
    const row = {
      user_id: user.id,
      title: parsed.title,
      material_type: parsed.material_type,
      discipline_id: parsed.discipline_id ?? null,
      module_id: parsed.module_id ?? null,
      topic_id: parsed.topic_id ?? null,
      author_or_origin: parsed.author_or_origin ?? null,
      url: parsed.url && parsed.url !== "" ? parsed.url : null,
      file_path: parsed.file_path ?? null,
      file_name: parsed.file_name ?? null,
      file_size_bytes: parsed.file_size_bytes ?? null,
      file_mime_type: parsed.file_mime_type ?? null,
      notes: parsed.notes ?? null,
    };

    if (materialId) {
      const { error } = await supabase
        .from("materials")
        .update(row)
        .eq("id", materialId)
        .eq("user_id", user.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from("materials").insert(row);
      if (error) throw new Error(error.message);
    }

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao salvar material." };
  }
}

export async function getMaterialSignedUrlAction(
  materialId: string
): Promise<ActionResult<{ signedUrl: string }>> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { data: mat, error } = await supabase
      .from("materials")
      .select("file_path")
      .eq("id", materialId)
      .eq("user_id", user.id)
      .single();
    if (error || !mat?.file_path) {
      throw new Error("Arquivo PDF não encontrado para este material.");
    }
    const { data: signed, error: signErr } = await supabase.storage
      .from("study-materials")
      .createSignedUrl(mat.file_path, 300);
    if (signErr || !signed?.signedUrl) {
      throw new Error(signErr?.message ?? "Erro ao gerar link seguro para o PDF.");
    }
    return { ok: true, data: { signedUrl: signed.signedUrl } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao abrir PDF." };
  }
}

export async function toggleArchiveMaterialAction(
  materialId: string,
  archive: boolean
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const { error } = await supabase
      .from("materials")
      .update({ archived_at: archive ? new Date().toISOString() : null })
      .eq("id", materialId)
      .eq("user_id", user.id);
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao arquivar/restaurar material." };
  }
}

export async function updateSettingsAction(
  payload: unknown,
  disciplineWeights?: Array<{ id: string; manual_priority_weight: number }>
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getAuthedClient();
    const parsed = settingsUpdateSchema.parse(payload);

    const { error: profErr } = await supabase
      .from("student_profiles")
      .update({
        full_name: parsed.full_name,
        goal_description: parsed.goal_description,
        exam_date: parsed.exam_date ?? null,
        timezone: parsed.timezone,
        aero_simulados_url:
          parsed.aero_simulados_url && parsed.aero_simulados_url !== ""
            ? parsed.aero_simulados_url
            : null,
        target_readiness_score: parsed.target_readiness_score,
        notifications_enabled: parsed.notifications_enabled,
      })
      .eq("id", user.id);

    if (profErr) throw new Error(profErr.message);

    const startTimeNorm =
      parsed.default_start_time.length === 5
        ? `${parsed.default_start_time}:00`
        : parsed.default_start_time;

    const { error: prefErr } = await supabase
      .from("study_preferences")
      .update({
        daily_total_minutes: parsed.daily_total_minutes,
        sunday_total_minutes: parsed.sunday_total_minutes,
        sunday_intensity: parsed.sunday_intensity,
        default_start_time: startTimeNorm,
        active_weekdays: parsed.active_weekdays,
        session_minutes: parsed.session_minutes,
        short_break_minutes: parsed.short_break_minutes,
        long_break_minutes: parsed.long_break_minutes,
        long_break_every_cycles: parsed.long_break_every_cycles,
        max_subject_share_percent: parsed.max_subject_share_percent,
        schedule_mode: parsed.schedule_mode,
        review_intervals_days: parsed.review_intervals_days,
        algorithm_weights: parsed.algorithm_weights,
        readiness_weights: parsed.readiness_weights,
      })
      .eq("user_id", user.id);

    if (prefErr) throw new Error(prefErr.message);

    if (disciplineWeights && disciplineWeights.length > 0) {
      for (const dw of disciplineWeights) {
        if (dw.manual_priority_weight < 0.1 || dw.manual_priority_weight > 5) {
          throw new Error("Peso manual da disciplina deve ficar entre 0.1 e 5.0.");
        }
        await supabase
          .from("disciplines")
          .update({ manual_priority_weight: dw.manual_priority_weight })
          .eq("id", dw.id)
          .eq("user_id", user.id);
      }
    }

    notifyWorkspaceRefresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao salvar configurações." };
  }
}

export async function syncOfficialSyllabusAction(): Promise<
  ActionResult<{ addedModules: number; addedTopics: number; archivedLegacy: number }>
> {
  try {
    const { supabase, user } = await getAuthedClient();
    const res = await syncOfficialSyllabusForUser(supabase, user.id);
    notifyWorkspaceRefresh();
    return { ok: true, data: res };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Erro ao sincronizar grade oficial.",
    };
  }
}
