import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  INITIAL_DISCIPLINES_SEED,
  VERIFIED_ANAC_SOURCES,
} from "@/data/anac-syllabus-seed";
import type { Discipline, SyllabusModule, SyllabusSource, SyllabusTopic } from "@/types/domain";

const inflightInitializations = new Map<string, Promise<void>>();
const inflightSyncs = new Map<string, Promise<{ addedModules: number; addedTopics: number; archivedLegacy: number }>>();

/** Títulos genéricos do seed inicial v1 substituídos pela grade completa ANAC IS 00-003H / Portaria 9.592/SPL */
const LEGACY_V1_MODULE_TITLES = new Set([
  "estrutura da aviação civil e legislação básica",
  "regras do ar e espaço aéreo brasileiro",
  "plano de voo, serviços ats e fraseologia",
  "a terra, coordenadas e fusos horários",
  "cartografia e magnetismo terrestre",
  "triângulo de ventos e computador de voo (e6b)",
  "estrutura e trem de pouso",
  "grupo motopropulsor e sistemas do motor",
  "hélices e instrumentos de bordo",
  "atmosfera, pressão, altimetria e temperatura",
  "ventos, nuvens, massas de ar e frentes",
  "fenômenos severos e códigos meteorológicos",
  "aerodinâmica básica e forças em voo",
  "comandos de voo, hipersustentadores e estabilidade",
  "manobras, estol e peso e balanceamento",
]);

const LEGACY_V1_TOPIC_TITLES = new Set([
  "organização da aviação civil (oaci, anac e decea)",
  "convenção de chicago e liberdades do ar",
  "atribuições anac e decea",
  "documentação obrigatória e licenças (rbac 61)",
  "classificação do espaço aéreo (classes a a g)",
  "espaços a, b, c, d",
  "espaços e, f, g",
  "atz, ctr, tma, cta e fir",
  "regras de voo visual (vfr) e mínimos vmc",
  "direito de passagem, prioridades e luzes",
  "plano de voo vfr (fpl e ntv)",
  "fraseologia padrão e emergências",
  "coordenadas geográficas e círculos terrestres",
  "fusos horários e conversão utc / hora legal",
  "cartas aeronáuticas vfr (wac / carta visual)",
  "magnetismo: norte verdadeiro, magnético e bússola",
  "triângulo de velocidades e correção de deriva",
  "computador de voo (e6b) e planejamento vfr",
  "tipos de estrutura (treliça, monocoque e semimonocoque)",
  "trem de pouso, freios e superfícies",
  "motor a pistão 4 tempos e componentes",
  "sistemas de alimentação, combustível e formação de gelo no carburador",
  "sistema de ignição (magnetos), lubrificação e sistema elétrico",
  "hélices (passo fixo e passo variável)",
  "instrumentos barométricos e giroscópicos",
  "atmosfera padrão (isa) e camadas atmosféricas",
  "pressão atmosférica e altimetria (qnh, qfe e qne)",
  "umidade, ponto de orvalho e estabilidade atmosférica",
  "circulação geral, ventos e brisas",
  "nuvens e nevoeiros",
  "massas de ar e frentes (fria, quente, oclusa e estacionária)",
  "trovoadas, turbulência, windshear e formação de gelo",
  "decodificação de metar, speci, taf e cartas sigwx",
  "princípios físicos e geometria da asa",
  "sustentação, arrasto (induzido e parasita) e voo nivelado",
  "comandos primários, compensadores e hipersustentadores",
  "estabilidade estática e dinâmica (longitudinal, lateral e direcional)",
  "estol, parafuso e fator de carga em curvas",
  "peso e balanceamento (centro de gravidade)",
]);

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Inicializa de forma idempotente e segura contra concorrência o workspace do estudante autenticado:
 * - Usa inserções em lote para inicializar toda a grade curricular ANAC em poucos ciclos HTTP.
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
      const finished = await waitForConcurrentSeed(supabase, user.id);
      if (finished) return;
    }
    await syncOfficialSyllabusForUser(supabase, user.id);
    await supabase
      .from("student_profiles")
      .update({ seed_completed: true })
      .eq("id", user.id);
    return;
  }

  // 1. Fontes oficiais em lote
  const { data: insertedSources, error: srcErr } = await supabase
    .from("syllabus_sources")
    .insert(
      VERIFIED_ANAC_SOURCES.map((src) => ({
        user_id: user.id,
        title: src.title,
        url: src.url,
        version_or_date: src.version_or_date,
        consulted_at: src.consulted_at,
        is_official: src.is_official,
        notes: src.notes,
      }))
    )
    .select("id, title");

  if (srcErr) {
    throw new Error(`Erro ao registrar fontes curriculares: ${srcErr.message}`);
  }

  const sourceIdByKey = new Map<string, string>();
  for (const src of VERIFIED_ANAC_SOURCES) {
    const match = (insertedSources ?? []).find((s) => s.title === src.title);
    if (match) sourceIdByKey.set(src.key, match.id as string);
  }

  // 2. Inserir as 5 disciplinas em lote
  const { data: insertedDiscs, error: discErr } = await supabase
    .from("disciplines")
    .insert(
      INITIAL_DISCIPLINES_SEED.map((d) => ({
        user_id: user.id,
        code: d.code,
        slug: d.slug,
        name: d.name,
        description: d.description,
        manual_priority_weight: d.manual_priority_weight,
        is_initial_highest_priority: d.is_initial_highest_priority,
        books_completed: true,
        sort_order: d.sort_order,
      }))
    )
    .select("id, code");

  if (discErr) {
    if (discErr.code === "23505" || discErr.message.includes("duplicate key")) {
      const finished = await waitForConcurrentSeed(supabase, user.id);
      if (finished) return;
    }
    throw new Error(`Erro ao criar disciplinas: ${discErr.message}`);
  }

  const discIdByCode = new Map<string, string>(
    (insertedDiscs ?? []).map((d) => [d.code as string, d.id as string])
  );

  // 3. Referências históricas iniciais (Seção 18) em lote
  const evalRows = INITIAL_DISCIPLINES_SEED.map((d) => ({
    user_id: user.id,
    discipline_id: discIdByCode.get(d.code) ?? "",
    evaluation_type: "historical_reference",
    source_platform: "Histórico informado pelo estudante",
    occurred_at: null,
    is_date_unknown: true,
    is_historical_reference: true,
    is_approximate: d.historical_reference.is_approximate,
    approximate_context: d.historical_reference.approximate_context,
    total_questions: null,
    correct_answers: null,
    wrong_answers: null,
    percentage: d.historical_reference.percentage,
    notes: d.historical_reference.notes,
  })).filter((r) => r.discipline_id !== "");

  if (evalRows.length > 0) {
    const { error: histErr } = await supabase.from("evaluations").insert(evalRows);
    if (histErr) {
      throw new Error(`Erro ao registrar histórico inicial: ${histErr.message}`);
    }
  }

  // 4. Inserir todos os módulos em lote
  const modPayloads: Array<{
    _key: string;
    user_id: string;
    discipline_id: string;
    source_id: string | null;
    title: string;
    description: string;
    validation_status: string;
    sort_order: number;
  }> = [];

  for (const d of INITIAL_DISCIPLINES_SEED) {
    const discId = discIdByCode.get(d.code);
    if (!discId) continue;
    d.modules.forEach((m, mIdx) => {
      modPayloads.push({
        _key: `${d.code}::${mIdx}`,
        user_id: user.id,
        discipline_id: discId,
        source_id: sourceIdByKey.get(m.source_key) ?? null,
        title: m.title,
        description: m.description,
        validation_status: m.validation_status,
        sort_order: mIdx + 1,
      });
    });
  }

  const { data: insertedMods, error: modErr } = await supabase
    .from("syllabus_modules")
    .insert(
      modPayloads.map((m) => ({
        user_id: m.user_id,
        discipline_id: m.discipline_id,
        source_id: m.source_id,
        title: m.title,
        description: m.description,
        validation_status: m.validation_status,
        sort_order: m.sort_order,
      }))
    )
    .select("id, discipline_id, title");

  if (modErr) {
    throw new Error(`Erro ao criar módulos: ${modErr.message}`);
  }

  const modIdByDiscAndTitle = new Map<string, string>(
    (insertedMods ?? []).map((m) => [
      `${m.discipline_id}::${normalizeTitle(m.title as string)}`,
      m.id as string,
    ])
  );

  // 5. Inserir assuntos raiz em lote
  const rootTopicRows: Array<{
    user_id: string;
    discipline_id: string;
    module_id: string;
    parent_topic_id: null;
    source_id: string | null;
    title: string;
    description: string;
    validation_status: string;
    learning_status: string;
    confidence_level: string;
    historical_accuracy: number;
    recommended_next_action: string;
    sort_order: number;
  }> = [];

  for (const d of INITIAL_DISCIPLINES_SEED) {
    const discId = discIdByCode.get(d.code);
    if (!discId) continue;
    for (const m of d.modules) {
      const modId = modIdByDiscAndTitle.get(`${discId}::${normalizeTitle(m.title)}`);
      if (!modId) continue;
      m.topics.forEach((t, tIdx) => {
        rootTopicRows.push({
          user_id: user.id,
          discipline_id: discId,
          module_id: modId,
          parent_topic_id: null,
          source_id: sourceIdByKey.get(m.source_key) ?? null,
          title: t.title,
          description: t.description,
          validation_status: t.validation_status,
          learning_status: "not_started",
          confidence_level: "unknown",
          historical_accuracy: d.historical_reference.percentage,
          recommended_next_action: "Revisar teoria e resolver questões no Aero Simulados",
          sort_order: tIdx + 1,
        });
      });
    }
  }

  const { data: insertedRoots, error: rootErr } = await supabase
    .from("syllabus_topics")
    .insert(rootTopicRows)
    .select("id, module_id, title");

  if (rootErr) {
    throw new Error(`Erro ao criar assuntos: ${rootErr.message}`);
  }

  const topicIdByModAndTitle = new Map<string, string>(
    (insertedRoots ?? []).map((t) => [
      `${t.module_id}::${normalizeTitle(t.title as string)}`,
      t.id as string,
    ])
  );

  // 6. Inserir subassuntos em lote
  const subRows: Array<{
    user_id: string;
    discipline_id: string;
    module_id: string;
    parent_topic_id: string;
    source_id: string | null;
    title: string;
    validation_status: string;
    learning_status: string;
    confidence_level: string;
    sort_order: number;
  }> = [];

  for (const d of INITIAL_DISCIPLINES_SEED) {
    const discId = discIdByCode.get(d.code);
    if (!discId) continue;
    for (const m of d.modules) {
      const modId = modIdByDiscAndTitle.get(`${discId}::${normalizeTitle(m.title)}`);
      if (!modId) continue;
      for (const t of m.topics) {
        if (!t.subtopics || t.subtopics.length === 0) continue;
        const parentId = topicIdByModAndTitle.get(`${modId}::${normalizeTitle(t.title)}`);
        if (!parentId) continue;
        t.subtopics.forEach((subTitle, sIdx) => {
          subRows.push({
            user_id: user.id,
            discipline_id: discId,
            module_id: modId,
            parent_topic_id: parentId,
            source_id: sourceIdByKey.get(m.source_key) ?? null,
            title: subTitle,
            validation_status: t.validation_status,
            learning_status: "not_started",
            confidence_level: "unknown",
            sort_order: sIdx + 1,
          });
        });
      }
    }
  }

  if (subRows.length > 0) {
    const { error: subErr } = await supabase.from("syllabus_topics").insert(subRows);
    if (subErr) {
      throw new Error(`Erro ao criar subassuntos: ${subErr.message}`);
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

/**
 * Sincroniza de forma idempotente contas já existentes com a grade completa ANAC IS 00-003H / Portaria 9.592/SPL:
 * - Nunca duplica módulos/assuntos já existentes nem apaga progresso ou vínculos de cronograma/sessões.
 * - Soft-arquiva apenas placeholders v1 nunca iniciados, preservando FKs históricas.
 */
export async function syncOfficialSyllabusForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<{ addedModules: number; addedTopics: number; archivedLegacy: number }> {
  const existing = inflightSyncs.get(userId);
  if (existing) return existing;

  const run = runSyncOfficialSyllabus(supabase, userId).finally(() => {
    inflightSyncs.delete(userId);
  });
  inflightSyncs.set(userId, run);
  return run;
}

async function runSyncOfficialSyllabus(
  supabase: SupabaseClient,
  userId: string
): Promise<{ addedModules: number; addedTopics: number; archivedLegacy: number }> {
  const [srcRes, discRes, modRes, topRes] = await Promise.all([
    supabase.from("syllabus_sources").select("*").eq("user_id", userId),
    supabase.from("disciplines").select("*").eq("user_id", userId),
    supabase.from("syllabus_modules").select("*").eq("user_id", userId),
    supabase.from("syllabus_topics").select("*").eq("user_id", userId),
  ]);

  if (srcRes.error) throw new Error(srcRes.error.message);
  if (discRes.error) throw new Error(discRes.error.message);
  if (modRes.error) throw new Error(modRes.error.message);
  if (topRes.error) throw new Error(topRes.error.message);

  const existingSources = (srcRes.data ?? []) as SyllabusSource[];
  const existingDiscs = (discRes.data ?? []) as Discipline[];
  const existingMods = (modRes.data ?? []) as SyllabusModule[];
  const existingTopics = (topRes.data ?? []) as SyllabusTopic[];

  // 1. Inserir fontes faltantes
  const missingSources = VERIFIED_ANAC_SOURCES.filter(
    (s) => !existingSources.some((es) => normalizeTitle(es.title) === normalizeTitle(s.title))
  );
  const allSources = [...existingSources];
  if (missingSources.length > 0) {
    const { data: insertedSrc, error: insSrcErr } = await supabase
      .from("syllabus_sources")
      .insert(
        missingSources.map((src) => ({
          user_id: userId,
          title: src.title,
          url: src.url,
          version_or_date: src.version_or_date,
          consulted_at: src.consulted_at,
          is_official: src.is_official,
          notes: src.notes,
        }))
      )
      .select("*");
    if (insSrcErr) throw new Error(insSrcErr.message);
    allSources.push(...((insertedSrc ?? []) as SyllabusSource[]));
  }

  const sourceIdByKey = new Map<string, string>();
  for (const s of VERIFIED_ANAC_SOURCES) {
    const match = allSources.find((es) => normalizeTitle(es.title) === normalizeTitle(s.title));
    if (match) sourceIdByKey.set(s.key, match.id);
  }

  const discByCode = new Map<string, Discipline>(existingDiscs.map((d) => [d.code, d]));

  // Atualizar descrição/ordem das disciplinas se necessário
  for (const dSeed of INITIAL_DISCIPLINES_SEED) {
    const dRow = discByCode.get(dSeed.code);
    if (dRow && (dRow.description !== dSeed.description || dRow.sort_order !== dSeed.sort_order)) {
      await supabase
        .from("disciplines")
        .update({ description: dSeed.description, sort_order: dSeed.sort_order })
        .eq("id", dRow.id)
        .eq("user_id", userId);
    }
  }

  // 2. Inserir módulos faltantes sem duplicar
  const modPayloads: Array<{
    user_id: string;
    discipline_id: string;
    source_id: string | null;
    title: string;
    description: string;
    validation_status: string;
    sort_order: number;
  }> = [];

  const modMapByDiscAndNorm = new Map<string, SyllabusModule>();
  for (const m of existingMods) {
    modMapByDiscAndNorm.set(`${m.discipline_id}::${normalizeTitle(m.title)}`, m);
  }

  for (const dSeed of INITIAL_DISCIPLINES_SEED) {
    const disc = discByCode.get(dSeed.code);
    if (!disc) continue;
    dSeed.modules.forEach((mSeed, mIdx) => {
      const key = `${disc.id}::${normalizeTitle(mSeed.title)}`;
      if (!modMapByDiscAndNorm.has(key)) {
        modPayloads.push({
          user_id: userId,
          discipline_id: disc.id,
          source_id: sourceIdByKey.get(mSeed.source_key) ?? null,
          title: mSeed.title,
          description: mSeed.description,
          validation_status: mSeed.validation_status,
          sort_order: mIdx + 1,
        });
      }
    });
  }

  if (modPayloads.length > 0) {
    const { data: insertedMods, error: modErr } = await supabase
      .from("syllabus_modules")
      .insert(modPayloads)
      .select("*");
    if (modErr) throw new Error(modErr.message);
    for (const m of (insertedMods ?? []) as SyllabusModule[]) {
      modMapByDiscAndNorm.set(`${m.discipline_id}::${normalizeTitle(m.title)}`, m);
    }
  }

  // Conjunto canônico de títulos para soft-archive de placeholders legados
  const canonicalTopicsByDisc = new Map<string, Set<string>>();
  for (const dSeed of INITIAL_DISCIPLINES_SEED) {
    const set = new Set<string>();
    for (const m of dSeed.modules) {
      for (const t of m.topics) {
        set.add(normalizeTitle(t.title));
        for (const sub of t.subtopics ?? []) {
          set.add(normalizeTitle(sub));
        }
      }
    }
    canonicalTopicsByDisc.set(dSeed.code, set);
  }

  const existingTopicByDiscAndNorm = new Map<string, SyllabusTopic>();
  for (const t of existingTopics) {
    existingTopicByDiscAndNorm.set(`${t.discipline_id}::${normalizeTitle(t.title)}`, t);
  }

  // 3. Inserir assuntos raiz faltantes (verificando por disciplina para evitar duplicata entre módulos)
  const rootPayloads: Array<{
    user_id: string;
    discipline_id: string;
    module_id: string;
    parent_topic_id: null;
    source_id: string | null;
    title: string;
    description: string;
    validation_status: string;
    learning_status: string;
    confidence_level: string;
    historical_accuracy: number;
    recommended_next_action: string;
    sort_order: number;
  }> = [];

  for (const dSeed of INITIAL_DISCIPLINES_SEED) {
    const disc = discByCode.get(dSeed.code);
    if (!disc) continue;
    for (const mSeed of dSeed.modules) {
      const mod = modMapByDiscAndNorm.get(`${disc.id}::${normalizeTitle(mSeed.title)}`);
      if (!mod) continue;
      mSeed.topics.forEach((tSeed, tIdx) => {
        const key = `${disc.id}::${normalizeTitle(tSeed.title)}`;
        if (!existingTopicByDiscAndNorm.has(key)) {
          rootPayloads.push({
            user_id: userId,
            discipline_id: disc.id,
            module_id: mod.id,
            parent_topic_id: null,
            source_id: sourceIdByKey.get(mSeed.source_key) ?? null,
            title: tSeed.title,
            description: tSeed.description,
            validation_status: tSeed.validation_status,
            learning_status: "not_started",
            confidence_level: "unknown",
            historical_accuracy: dSeed.historical_reference.percentage,
            recommended_next_action: "Revisar teoria e resolver questões no Aero Simulados",
            sort_order: tIdx + 1,
          });
        }
      });
    }
  }

  let addedTopics = 0;
  if (rootPayloads.length > 0) {
    const { data: insertedRoots, error: rootErr } = await supabase
      .from("syllabus_topics")
      .insert(rootPayloads)
      .select("*");
    if (rootErr) throw new Error(rootErr.message);
    for (const t of (insertedRoots ?? []) as SyllabusTopic[]) {
      existingTopicByDiscAndNorm.set(`${t.discipline_id}::${normalizeTitle(t.title)}`, t);
      addedTopics += 1;
    }
  }

  // 4. Inserir subassuntos faltantes
  const subPayloads: Array<{
    user_id: string;
    discipline_id: string;
    module_id: string;
    parent_topic_id: string;
    source_id: string | null;
    title: string;
    validation_status: string;
    learning_status: string;
    confidence_level: string;
    sort_order: number;
  }> = [];

  for (const dSeed of INITIAL_DISCIPLINES_SEED) {
    const disc = discByCode.get(dSeed.code);
    if (!disc) continue;
    for (const mSeed of dSeed.modules) {
      const mod = modMapByDiscAndNorm.get(`${disc.id}::${normalizeTitle(mSeed.title)}`);
      if (!mod) continue;
      for (const tSeed of mSeed.topics) {
        if (!tSeed.subtopics || tSeed.subtopics.length === 0) continue;
        const parent = existingTopicByDiscAndNorm.get(`${disc.id}::${normalizeTitle(tSeed.title)}`);
        if (!parent) continue;
        tSeed.subtopics.forEach((subTitle, sIdx) => {
          const subKey = `${disc.id}::${normalizeTitle(subTitle)}`;
          if (!existingTopicByDiscAndNorm.has(subKey)) {
            subPayloads.push({
              user_id: userId,
              discipline_id: disc.id,
              module_id: parent.module_id,
              parent_topic_id: parent.id,
              source_id: sourceIdByKey.get(mSeed.source_key) ?? null,
              title: subTitle,
              validation_status: tSeed.validation_status,
              learning_status: "not_started",
              confidence_level: "unknown",
              sort_order: sIdx + 1,
            });
          }
        });
      }
    }
  }

  if (subPayloads.length > 0) {
    const { error: subErr } = await supabase.from("syllabus_topics").insert(subPayloads);
    if (subErr) throw new Error(subErr.message);
    addedTopics += subPayloads.length;
  }

  // 5. Soft-archive de módulos/tópicos genéricos do seed v1 nunca iniciados (preserva integridade histórica)
  const nowIso = new Date().toISOString();
  const legacyTopicIdsToArchive = existingTopics
    .filter((t) => {
      if (t.archived_at) return false;
      const norm = normalizeTitle(t.title);
      const disc = existingDiscs.find((d) => d.id === t.discipline_id);
      const inCanonical = disc ? canonicalTopicsByDisc.get(disc.code)?.has(norm) : false;
      return (
        !inCanonical &&
        LEGACY_V1_TOPIC_TITLES.has(norm) &&
        t.learning_status === "not_started" &&
        t.accumulated_study_seconds === 0
      );
    })
    .map((t) => t.id);

  if (legacyTopicIdsToArchive.length > 0) {
    await supabase
      .from("syllabus_topics")
      .update({ archived_at: nowIso })
      .in("id", legacyTopicIdsToArchive)
      .eq("user_id", userId);
  }

  const legacyModuleIdsToArchive = existingMods
    .filter((m) => !m.archived_at && LEGACY_V1_MODULE_TITLES.has(normalizeTitle(m.title)))
    .map((m) => m.id);

  if (legacyModuleIdsToArchive.length > 0) {
    await supabase
      .from("syllabus_modules")
      .update({ archived_at: nowIso })
      .in("id", legacyModuleIdsToArchive)
      .eq("user_id", userId);
  }

  return {
    addedModules: modPayloads.length,
    addedTopics,
    archivedLegacy: legacyTopicIdsToArchive.length,
  };
}
