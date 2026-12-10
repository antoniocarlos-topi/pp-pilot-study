import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  INITIAL_DISCIPLINES_SEED,
  VERIFIED_ANAC_SOURCES,
} from "@/data/anac-syllabus-seed";

const inflightInitializations = new Map<string, Promise<void>>();

/**
 * Inicializa de forma idempotente e segura contra concorrência o workspace do estudante autenticado:
 * - Evita corrida quando múltiplos Server Components ou abas renderizam simultaneamente no primeiro login.
 * - Perfil inicial (America/Fortaleza, meta PP ANAC)
 * - Preferências (6h seg-sáb início 14:00, 3h dom leve, sessões 45min, pausas 10/15min)
 * - Fontes oficiais consultadas (IS 00-003H, IS 141-007)
 * - 5 disciplinas + módulos/assuntos/subassuntos pendentes de validação oficial detalhada
 * - Registros históricos iniciais da Seção 18 (sem fabricar datas ou quantidades)
 */
export async function ensureWorkspaceInitialized(
  supabase: SupabaseClient,
  user: User
): Promise<void> {
  const existingPromise = inflightInitializations.get(user.id);
  if (existingPromise) {
    return existingPromise;
  }

  const run = runWorkspaceInitialization(supabase, user).finally(() => {
    inflightInitializations.delete(user.id);
  });
  inflightInitializations.set(user.id, run);
  return run;
}

async function waitForConcurrentSeed(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const { data } = await supabase
      .from("student_profiles")
      .select("seed_completed")
      .eq("id", userId)
      .maybeSingle();
    if (data?.seed_completed) return true;
  }
  return false;
}

async function runWorkspaceInitialization(
  supabase: SupabaseClient,
  user: User
): Promise<void> {
  const fullName =
    (user.user_metadata?.full_name as string | undefined)?.trim() ||
    user.email?.split("@")[0] ||
    "Estudante PP";

  const { data: existingProfile, error: profErr } = await supabase
    .from("student_profiles")
    .select("id, seed_completed")
    .eq("id", user.id)
    .maybeSingle();

  if (profErr) {
    throw new Error(`Erro ao verificar perfil do estudante: ${profErr.message}`);
  }

  if (!existingProfile) {
    const { error: insertProfErr } = await supabase
      .from("student_profiles")
      .upsert(
        { id: user.id, full_name: fullName },
        { onConflict: "id", ignoreDuplicates: true }
      );
    if (insertProfErr) {
      throw new Error(`Erro ao criar perfil inicial: ${insertProfErr.message}`);
    }
  }

  const { error: prefErr } = await supabase
    .from("study_preferences")
    .upsert({ user_id: user.id }, { onConflict: "user_id", ignoreDuplicates: true });
  if (prefErr) {
    throw new Error(`Erro ao inicializar preferências: ${prefErr.message}`);
  }

  if (existingProfile?.seed_completed) {
    return;
  }

  const { data: existingDiscs, error: discCheckErr } = await supabase
    .from("disciplines")
    .select("id, code")
    .eq("user_id", user.id);

  if (discCheckErr) {
    throw new Error(`Erro ao verificar disciplinas: ${discCheckErr.message}`);
  }

  if (existingDiscs && existingDiscs.length > 0) {
    if (existingDiscs.length < INITIAL_DISCIPLINES_SEED.length) {
      // Outro worker está finalizando o seed neste instante
      const finished = await waitForConcurrentSeed(supabase, user.id);
      if (finished) return;
    }
    await supabase
      .from("student_profiles")
      .update({ seed_completed: true })
      .eq("id", user.id);
    return;
  }

  // 1. Inserir fontes oficiais verificadas
  const sourceIdByKey = new Map<string, string>();
  for (const src of VERIFIED_ANAC_SOURCES) {
    const { data: insertedSrc, error: srcErr } = await supabase
      .from("syllabus_sources")
      .insert({
        user_id: user.id,
        title: src.title,
        url: src.url,
        version_or_date: src.version_or_date,
        consulted_at: src.consulted_at,
        is_official: src.is_official,
        notes: src.notes,
      })
      .select("id")
      .single();

    if (srcErr) {
      throw new Error(`Erro ao registrar fonte curricular: ${srcErr.message}`);
    }
    sourceIdByKey.set(src.key, insertedSrc.id);
  }

  // 2. Inserir disciplinas, módulos, assuntos, subassuntos e referências históricas iniciais
  for (const discSeed of INITIAL_DISCIPLINES_SEED) {
    const { data: insertedDisc, error: discErr } = await supabase
      .from("disciplines")
      .insert({
        user_id: user.id,
        code: discSeed.code,
        slug: discSeed.slug,
        name: discSeed.name,
        description: discSeed.description,
        manual_priority_weight: discSeed.manual_priority_weight,
        is_initial_highest_priority: discSeed.is_initial_highest_priority,
        books_completed: true,
        sort_order: discSeed.sort_order,
      })
      .select("id")
      .single();

    if (discErr) {
      // Se outro processo concorrente acabou de inserir esta disciplina, aguarda concluir o seed
      if (discErr.code === "23505" || discErr.message.includes("duplicate key")) {
        const finished = await waitForConcurrentSeed(supabase, user.id);
        if (finished) return;
      }
      throw new Error(`Erro ao criar disciplina ${discSeed.code}: ${discErr.message}`);
    }

    const { error: histErr } = await supabase.from("evaluations").insert({
      user_id: user.id,
      discipline_id: insertedDisc.id,
      evaluation_type: "historical_reference",
      source_platform: "Histórico informado pelo estudante",
      occurred_at: null,
      is_date_unknown: true,
      is_historical_reference: true,
      is_approximate: discSeed.historical_reference.is_approximate,
      approximate_context: discSeed.historical_reference.approximate_context,
      total_questions: null,
      correct_answers: null,
      wrong_answers: null,
      percentage: discSeed.historical_reference.percentage,
      notes: discSeed.historical_reference.notes,
    });

    if (histErr) {
      throw new Error(`Erro ao registrar histórico inicial de ${discSeed.code}: ${histErr.message}`);
    }

    for (let mIdx = 0; mIdx < discSeed.modules.length; mIdx++) {
      const modSeed = discSeed.modules[mIdx];
      const { data: insertedMod, error: modErr } = await supabase
        .from("syllabus_modules")
        .insert({
          user_id: user.id,
          discipline_id: insertedDisc.id,
          source_id: sourceIdByKey.get(modSeed.source_key) ?? null,
          title: modSeed.title,
          description: modSeed.description,
          validation_status: modSeed.validation_status,
          sort_order: mIdx + 1,
        })
        .select("id")
        .single();

      if (modErr) {
        throw new Error(`Erro ao criar módulo ${modSeed.title}: ${modErr.message}`);
      }

      for (let tIdx = 0; tIdx < modSeed.topics.length; tIdx++) {
        const topicSeed = modSeed.topics[tIdx];
        const { data: insertedTopic, error: topErr } = await supabase
          .from("syllabus_topics")
          .insert({
            user_id: user.id,
            discipline_id: insertedDisc.id,
            module_id: insertedMod.id,
            parent_topic_id: null,
            source_id: sourceIdByKey.get(modSeed.source_key) ?? null,
            title: topicSeed.title,
            description: topicSeed.description,
            validation_status: topicSeed.validation_status,
            learning_status: "not_started",
            confidence_level: "unknown",
            historical_accuracy: discSeed.historical_reference.percentage,
            recommended_next_action: "Revisar conteúdo e realizar questões diagnósticas no Aero Simulados",
            sort_order: tIdx + 1,
          })
          .select("id")
          .single();

        if (topErr) {
          throw new Error(`Erro ao criar assunto ${topicSeed.title}: ${topErr.message}`);
        }

        if (topicSeed.subtopics && topicSeed.subtopics.length > 0) {
          for (let sIdx = 0; sIdx < topicSeed.subtopics.length; sIdx++) {
            const subTitle = topicSeed.subtopics[sIdx];
            const { error: subErr } = await supabase.from("syllabus_topics").insert({
              user_id: user.id,
              discipline_id: insertedDisc.id,
              module_id: insertedMod.id,
              parent_topic_id: insertedTopic.id,
              source_id: sourceIdByKey.get(modSeed.source_key) ?? null,
              title: subTitle,
              validation_status: topicSeed.validation_status,
              learning_status: "not_started",
              confidence_level: "unknown",
              sort_order: sIdx + 1,
            });
            if (subErr) {
              throw new Error(`Erro ao criar subassunto ${subTitle}: ${subErr.message}`);
            }
          }
        }
      }
    }
  }

  const { error: markErr } = await supabase
    .from("student_profiles")
    .update({ seed_completed: true })
    .eq("id", user.id);

  if (markErr) {
    throw new Error(`Erro ao concluir inicialização: ${markErr.message}`);
  }
}
