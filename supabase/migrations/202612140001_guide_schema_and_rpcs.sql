-- PP PILOT STUDY - Migration 007: Guia Ampliado PPA/ANAC (Plano Semanal, Aulas, Banco de Questões com Gabarito no Servidor e Simulados Diários)

-- 1. Preferência de modo de cronograma (Guia Semanal PPA vs Adaptativo)
ALTER TABLE public.study_preferences
  ADD COLUMN IF NOT EXISTS schedule_mode TEXT NOT NULL DEFAULT 'guided_weekly'
  CHECK (schedule_mode IN ('guided_weekly', 'adaptive'));

-- 2. Plano Semanal Obrigatório (Segunda a Domingo)
CREATE TABLE IF NOT EXISTS public.daily_study_plan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  weekday INTEGER NOT NULL UNIQUE CHECK (weekday >= 0 AND weekday <= 6),
  weekday_label TEXT NOT NULL,
  subject_code TEXT NULL CHECK (subject_code IS NULL OR subject_code IN ('REG', 'MET', 'NAV', 'TV', 'CTA')),
  focus_title TEXT NOT NULL,
  exam_mode TEXT NOT NULL CHECK (exam_mode IN ('subject', 'mixed', 'recovery')),
  requires_mock_exam BOOLEAN NOT NULL DEFAULT TRUE,
  recommended_question_count INTEGER NOT NULL DEFAULT 10 CHECK (recommended_question_count > 0),
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.daily_study_plan ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "daily_study_plan_read_auth" ON public.daily_study_plan;
CREATE POLICY "daily_study_plan_read_auth" ON public.daily_study_plan
  FOR SELECT TO authenticated USING (true);

INSERT INTO public.daily_study_plan (
  weekday, weekday_label, subject_code, focus_title, exam_mode, requires_mock_exam, recommended_question_count, description
) VALUES
  (1, 'Segunda-feira', 'REG', 'REG — Regulamentos de Tráfego Aéreo', 'subject', TRUE, 10, 'Estudar REG (legislação, regras do ar VFR, espaço aéreo, ATS e fraseologia) e terminar com simulado de REG.'),
  (2, 'Terça-feira', 'MET', 'MET — Meteorologia Aeronáutica', 'subject', TRUE, 10, 'Estudar MET (atmosfera, pressão, ventos, nuvens, frentes, fenômenos severos e METAR/TAF) e terminar com simulado de MET.'),
  (3, 'Quarta-feira', 'NAV', 'NAV — Navegação Aérea', 'subject', TRUE, 10, 'Estudar NAV (coordenadas, cartas, magnetismo, triângulo do vento, CR-3/E6-B, fusos e planejamento VFR) e terminar com simulado de NAV.'),
  (4, 'Quinta-feira', 'TV', 'TV — Teoria de Voo', 'subject', TRUE, 10, 'Estudar TV (aerodinâmica, sustentação/arrasto, estol, fator de carga, estabilidade, desempenho e CG) e terminar com simulado de TV.'),
  (5, 'Sexta-feira', 'CTA', 'CTA — Conhecimentos Técnicos de Aeronaves', 'subject', TRUE, 10, 'Estudar CTA (estruturas, grupo motopropulsor, sistemas, hélices e instrumentos) e terminar com simulado de CTA.'),
  (6, 'Sábado', NULL, 'Revisão Geral + Simulado Misto (5 Matérias)', 'mixed', TRUE, 20, 'Revisar os erros da semana e terminar com simulado misto abrangendo REG, MET, NAV, TV e CTA.'),
  (0, 'Domingo', NULL, 'Revisão Leve / Recuperação + Simulado Curto', 'recovery', TRUE, 10, 'Revisão curta dos assuntos com maior taxa de erro e simulado curto focado em recuperação ou misto.')
ON CONFLICT (weekday) DO UPDATE SET
  weekday_label = EXCLUDED.weekday_label,
  subject_code = EXCLUDED.subject_code,
  focus_title = EXCLUDED.focus_title,
  exam_mode = EXCLUDED.exam_mode,
  requires_mock_exam = EXCLUDED.requires_mock_exam,
  recommended_question_count = EXCLUDED.recommended_question_count,
  description = EXCLUDED.description;

-- 3. Catálogo de Aulas Estruturadas (Padrão Seção 8)
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  subject_code TEXT NOT NULL CHECK (subject_code IN ('REG', 'MET', 'NAV', 'TV', 'CTA')),
  module_title TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  official_reference TEXT NOT NULL,
  is_complementary BOOLEAN NOT NULL DEFAULT FALSE,
  is_calculation BOOLEAN NOT NULL DEFAULT FALSE,
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  estimated_minutes INTEGER NOT NULL DEFAULT 30 CHECK (estimated_minutes > 0),
  order_index INTEGER NOT NULL DEFAULT 1,
  summary TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  definitions JSONB NOT NULL DEFAULT '[]'::jsonb,
  diagram_key TEXT NULL,
  solved_examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_takeaways JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lessons_subject_order ON public.lessons(subject_code, order_index);

ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lessons_read_auth" ON public.lessons;
CREATE POLICY "lessons_read_auth" ON public.lessons
  FOR SELECT TO authenticated USING (true);

-- 4. Banco de Questões (SEM gabarito visível para o cliente)
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_code TEXT NOT NULL CHECK (subject_code IN ('REG', 'MET', 'NAV', 'TV', 'CTA')),
  lesson_id UUID NULL REFERENCES public.lessons(id) ON DELETE SET NULL,
  topic_slug TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  statement TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  source TEXT NOT NULL DEFAULT 'Banco Didático PPA / IS 00-003H',
  is_calculation BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_subject_diff ON public.questions(subject_code, difficulty) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_questions_topic_slug ON public.questions(topic_slug) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_questions_lesson ON public.questions(lesson_id) WHERE lesson_id IS NOT NULL;

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "questions_read_active_auth" ON public.questions;
CREATE POLICY "questions_read_active_auth" ON public.questions
  FOR SELECT TO authenticated USING (is_active = TRUE);

-- 5. Gabarito e Explicações Protegidas no Servidor (SEM política SELECT para clientes!)
CREATE TABLE IF NOT EXISTS public.question_answer_keys (
  question_id UUID PRIMARY KEY REFERENCES public.questions(id) ON DELETE CASCADE,
  correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT NOT NULL,
  option_explanations JSONB NOT NULL DEFAULT '{}'::jsonb,
  step_by_step_solution JSONB NULL
);

ALTER TABLE public.question_answer_keys ENABLE ROW LEVEL SECURITY;
-- Nenhuma policy SELECT é criada propositalmente: somente funções SECURITY DEFINER acessam o gabarito.

-- 6. Simulados Diários e por Assunto (por usuário)
CREATE TABLE IF NOT EXISTS public.mock_exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  exam_date DATE NOT NULL DEFAULT CURRENT_DATE,
  subject_code TEXT NULL CHECK (subject_code IS NULL OR subject_code IN ('REG', 'MET', 'NAV', 'TV', 'CTA')),
  exam_type TEXT NOT NULL CHECK (exam_type IN ('daily_subject', 'saturday_mixed', 'sunday_recovery', 'topic_practice', 'custom')),
  difficulty_filter TEXT NOT NULL DEFAULT 'all' CHECK (difficulty_filter IN ('all', 'easy', 'medium', 'hard')),
  topic_slug TEXT NULL,
  question_count INTEGER NOT NULL CHECK (question_count > 0),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  wrong_count INTEGER NOT NULL DEFAULT 0 CHECK (wrong_count >= 0),
  score NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mock_exams_user_date ON public.mock_exams(user_id, exam_date DESC, created_at DESC);

ALTER TABLE public.mock_exams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mock_exams_own_all" ON public.mock_exams;
CREATE POLICY "mock_exams_own_all" ON public.mock_exams
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7. Questões sorteadas em cada Simulado
CREATE TABLE IF NOT EXISTS public.mock_exam_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  mock_exam_id UUID NOT NULL REFERENCES public.mock_exams(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL CHECK (order_index >= 1),
  is_review_repeat BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (mock_exam_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_mock_exam_questions_exam ON public.mock_exam_questions(mock_exam_id, order_index);

ALTER TABLE public.mock_exam_questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mock_exam_questions_own_all" ON public.mock_exam_questions;
CREATE POLICY "mock_exam_questions_own_all" ON public.mock_exam_questions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 8. Tentativas individuais de questões
CREATE TABLE IF NOT EXISTS public.question_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  mock_exam_id UUID NULL REFERENCES public.mock_exams(id) ON DELETE CASCADE,
  lesson_id UUID NULL REFERENCES public.lessons(id) ON DELETE SET NULL,
  subject_code TEXT NOT NULL CHECK (subject_code IN ('REG', 'MET', 'NAV', 'TV', 'CTA')),
  topic_slug TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  selected_option TEXT NOT NULL CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN NOT NULL,
  elapsed_seconds INTEGER NOT NULL DEFAULT 0 CHECK (elapsed_seconds >= 0),
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_question_attempts_user_date ON public.question_attempts(user_id, attempted_at DESC);
CREATE INDEX IF NOT EXISTS idx_question_attempts_user_topic ON public.question_attempts(user_id, subject_code, topic_slug);
CREATE INDEX IF NOT EXISTS idx_question_attempts_exam ON public.question_attempts(mock_exam_id) WHERE mock_exam_id IS NOT NULL;

ALTER TABLE public.question_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "question_attempts_own_all" ON public.question_attempts;
CREATE POLICY "question_attempts_own_all" ON public.question_attempts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 9. Progresso granular por assunto (study_progress)
CREATE TABLE IF NOT EXISTS public.study_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  subject_code TEXT NOT NULL CHECK (subject_code IN ('REG', 'MET', 'NAV', 'TV', 'CTA')),
  topic_slug TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'studying', 'studied', 'needs_review', 'mastered')),
  mastery_level NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (mastery_level >= 0 AND mastery_level <= 100),
  attempts_count INTEGER NOT NULL DEFAULT 0 CHECK (attempts_count >= 0),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
  wrong_count INTEGER NOT NULL DEFAULT 0 CHECK (wrong_count >= 0),
  last_studied_at TIMESTAMPTZ NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, subject_code, topic_slug)
);

CREATE INDEX IF NOT EXISTS idx_study_progress_user_subj ON public.study_progress(user_id, subject_code);

ALTER TABLE public.study_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "study_progress_own_all" ON public.study_progress;
CREATE POLICY "study_progress_own_all" ON public.study_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER trg_study_progress_updated_at
  BEFORE UPDATE ON public.study_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Função auxiliar para atualizar study_progress de forma segura no servidor
CREATE OR REPLACE FUNCTION public._upsert_topic_study_progress(
  p_user_id UUID,
  p_subject_code TEXT,
  p_topic_slug TEXT,
  p_topic_title TEXT,
  p_is_correct BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.study_progress;
  v_attempts INTEGER;
  v_correct INTEGER;
  v_wrong INTEGER;
  v_mastery NUMERIC(5,2);
  v_status TEXT;
BEGIN
  SELECT * INTO v_existing
    FROM public.study_progress
   WHERE user_id = p_user_id
     AND subject_code = p_subject_code
     AND topic_slug = p_topic_slug
   FOR UPDATE;

  IF NOT FOUND THEN
    v_attempts := 1;
    v_correct := CASE WHEN p_is_correct THEN 1 ELSE 0 END;
    v_wrong := CASE WHEN p_is_correct THEN 0 ELSE 1 END;
  ELSE
    v_attempts := v_existing.attempts_count + 1;
    v_correct := v_existing.correct_count + CASE WHEN p_is_correct THEN 1 ELSE 0 END;
    v_wrong := v_existing.wrong_count + CASE WHEN p_is_correct THEN 0 ELSE 1 END;
  END IF;

  v_mastery := ROUND((v_correct::NUMERIC / GREATEST(1, v_attempts)) * 100, 2);

  IF NOT p_is_correct OR v_mastery < 70 THEN
    v_status := 'needs_review';
  ELSIF v_attempts >= 3 AND v_mastery >= 85 THEN
    v_status := 'mastered';
  ELSE
    v_status := 'studied';
  END IF;

  INSERT INTO public.study_progress (
    user_id, subject_code, topic_slug, topic_title, status, mastery_level,
    attempts_count, correct_count, wrong_count, last_studied_at
  )
  VALUES (
    p_user_id, p_subject_code, p_topic_slug, p_topic_title, v_status, v_mastery,
    v_attempts, v_correct, v_wrong, NOW()
  )
  ON CONFLICT (user_id, subject_code, topic_slug) DO UPDATE SET
    topic_title = EXCLUDED.topic_title,
    status = EXCLUDED.status,
    mastery_level = EXCLUDED.mastery_level,
    attempts_count = EXCLUDED.attempts_count,
    correct_count = EXCLUDED.correct_count,
    wrong_count = EXCLUDED.wrong_count,
    last_studied_at = NOW();
END;
$$;

REVOKE ALL ON FUNCTION public._upsert_topic_study_progress(UUID, TEXT, TEXT, TEXT, BOOLEAN) FROM PUBLIC, anon, authenticated;

-- 11. RPC: Marcar aula como estudada (atualiza study_progress sem depender de questão)
CREATE OR REPLACE FUNCTION public.mark_lesson_studied(
  p_lesson_id UUID
)
RETURNS public.study_progress
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_lesson public.lessons;
  v_row public.study_progress;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  SELECT * INTO v_lesson FROM public.lessons WHERE id = p_lesson_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Aula não encontrada';
  END IF;

  INSERT INTO public.study_progress (
    user_id, subject_code, topic_slug, topic_title, status, mastery_level, last_studied_at
  )
  VALUES (
    v_user_id, v_lesson.subject_code, v_lesson.slug, v_lesson.topic_title, 'studied', 50, NOW()
  )
  ON CONFLICT (user_id, subject_code, topic_slug) DO UPDATE SET
    status = CASE
      WHEN public.study_progress.status = 'not_started' THEN 'studied'
      ELSE public.study_progress.status
    END,
    last_studied_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

-- 12. RPC: Responder questão avulsa (exercício ao final da aula) com validação no servidor
CREATE OR REPLACE FUNCTION public.submit_question_attempt(
  p_question_id UUID,
  p_selected_option TEXT,
  p_elapsed_seconds INTEGER DEFAULT 0,
  p_lesson_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_q public.questions;
  v_key public.question_answer_keys;
  v_opt TEXT := UPPER(TRIM(p_selected_option));
  v_is_correct BOOLEAN;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  IF v_opt NOT IN ('A', 'B', 'C', 'D') THEN
    RAISE EXCEPTION 'Alternativa inválida';
  END IF;

  SELECT * INTO v_q FROM public.questions WHERE id = p_question_id AND is_active = TRUE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Questão não encontrada';
  END IF;

  SELECT * INTO v_key FROM public.question_answer_keys WHERE question_id = p_question_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Gabarito da questão não localizado';
  END IF;

  v_is_correct := (v_opt = v_key.correct_option);

  INSERT INTO public.question_attempts (
    user_id, question_id, mock_exam_id, lesson_id, subject_code, topic_slug, topic_title,
    selected_option, is_correct, elapsed_seconds
  )
  VALUES (
    v_user_id, v_q.id, NULL, COALESCE(p_lesson_id, v_q.lesson_id), v_q.subject_code,
    v_q.topic_slug, v_q.topic_title, v_opt, v_is_correct, GREATEST(0, COALESCE(p_elapsed_seconds, 0))
  );

  PERFORM public._upsert_topic_study_progress(
    v_user_id, v_q.subject_code, v_q.topic_slug, v_q.topic_title, v_is_correct
  );

  RETURN jsonb_build_object(
    'question_id', v_q.id,
    'selected_option', v_opt,
    'is_correct', v_is_correct,
    'correct_option', v_key.correct_option,
    'explanation', v_key.explanation,
    'option_explanations', v_key.option_explanations,
    'step_by_step_solution', v_key.step_by_step_solution,
    'subject_code', v_q.subject_code,
    'topic_slug', v_q.topic_slug,
    'topic_title', v_q.topic_title
  );
END;
$$;

-- 13. RPC: Gerar simulado diário / misto / recuperação / personalizado (inclui questões antigas para revisão!)
CREATE OR REPLACE FUNCTION public.start_mock_exam(
  p_subject_code TEXT DEFAULT NULL,
  p_exam_type TEXT DEFAULT 'daily_subject',
  p_question_count INTEGER DEFAULT 10,
  p_difficulty TEXT DEFAULT 'all',
  p_topic_slug TEXT DEFAULT NULL,
  p_exam_date DATE DEFAULT CURRENT_DATE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_count INTEGER := GREATEST(1, LEAST(COALESCE(p_question_count, 10), 60));
  v_diff TEXT := COALESCE(NULLIF(LOWER(TRIM(p_difficulty)), ''), 'all');
  v_subj TEXT := NULLIF(UPPER(TRIM(COALESCE(p_subject_code, ''))), '');
  v_topic TEXT := NULLIF(TRIM(COALESCE(p_topic_slug, '')), '');
  v_exam public.mock_exams;
  v_review_target INTEGER;
  v_selected_ids UUID[] := ARRAY[]::UUID[];
  v_rec RECORD;
  v_idx INTEGER := 0;
  v_questions_json JSONB;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  IF p_exam_type NOT IN ('daily_subject', 'saturday_mixed', 'sunday_recovery', 'topic_practice', 'custom') THEN
    RAISE EXCEPTION 'Tipo de simulado inválido';
  END IF;

  IF v_diff NOT IN ('all', 'easy', 'medium', 'hard') THEN
    v_diff := 'all';
  END IF;

  -- Cria registro inicial do simulado
  INSERT INTO public.mock_exams (
    user_id, exam_date, subject_code, exam_type, difficulty_filter, topic_slug, question_count, status
  )
  VALUES (
    v_user_id, COALESCE(p_exam_date, CURRENT_DATE), v_subj, p_exam_type, v_diff, v_topic, v_count, 'in_progress'
  )
  RETURNING * INTO v_exam;

  -- Reserva até 30% das questões para questões antigas (especialmente erradas ou com menor domínio)
  v_review_target := GREATEST(0, FLOOR(v_count * 0.30)::INTEGER);

  IF v_review_target > 0 THEN
    FOR v_rec IN
      SELECT q.id
      FROM public.questions q
      INNER JOIN (
        SELECT qa.question_id,
               BOOL_OR(NOT qa.is_correct) AS had_error,
               MAX(qa.attempted_at) AS last_seen
        FROM public.question_attempts qa
        WHERE qa.user_id = v_user_id
        GROUP BY qa.question_id
      ) hist ON hist.question_id = q.id
      WHERE q.is_active = TRUE
        AND (v_subj IS NULL OR q.subject_code = v_subj)
        AND (v_topic IS NULL OR q.topic_slug = v_topic)
        AND (v_diff = 'all' OR q.difficulty = v_diff)
      ORDER BY
        CASE WHEN p_exam_type = 'sunday_recovery' AND hist.had_error THEN 0
             WHEN hist.had_error THEN 1
             ELSE 2 END,
        hist.last_seen ASC,
        RANDOM()
      LIMIT v_review_target
    LOOP
      v_idx := v_idx + 1;
      v_selected_ids := array_append(v_selected_ids, v_rec.id);
      INSERT INTO public.mock_exam_questions (user_id, mock_exam_id, question_id, order_index, is_review_repeat)
      VALUES (v_user_id, v_exam.id, v_rec.id, v_idx, TRUE);
    END LOOP;
  END IF;

  -- Para domingo de recuperação, prioriza assuntos com maior taxa de erro do aluno
  IF p_exam_type = 'sunday_recovery' AND v_idx < v_count THEN
    FOR v_rec IN
      SELECT q.id
      FROM public.questions q
      LEFT JOIN public.study_progress sp
        ON sp.user_id = v_user_id
       AND sp.subject_code = q.subject_code
       AND sp.topic_slug = q.topic_slug
      WHERE q.is_active = TRUE
        AND NOT (q.id = ANY(v_selected_ids))
        AND (v_subj IS NULL OR q.subject_code = v_subj)
        AND (v_topic IS NULL OR q.topic_slug = v_topic)
        AND (v_diff = 'all' OR q.difficulty = v_diff)
      ORDER BY
        COALESCE(sp.wrong_count, 0) DESC,
        COALESCE(sp.mastery_level, 50) ASC,
        RANDOM()
      LIMIT (v_count - v_idx)
    LOOP
      v_idx := v_idx + 1;
      v_selected_ids := array_append(v_selected_ids, v_rec.id);
      INSERT INTO public.mock_exam_questions (user_id, mock_exam_id, question_id, order_index, is_review_repeat)
      VALUES (v_user_id, v_exam.id, v_rec.id, v_idx, FALSE);
    END LOOP;
  END IF;

  -- Preenche com questões no filtro exato (priorizando questões ainda não respondidas recentemente)
  IF v_idx < v_count THEN
    FOR v_rec IN
      SELECT q.id
      FROM public.questions q
      LEFT JOIN (
        SELECT question_id, MAX(attempted_at) AS last_seen
        FROM public.question_attempts
        WHERE user_id = v_user_id
        GROUP BY question_id
      ) qa ON qa.question_id = q.id
      WHERE q.is_active = TRUE
        AND NOT (q.id = ANY(v_selected_ids))
        AND (v_subj IS NULL OR q.subject_code = v_subj)
        AND (v_topic IS NULL OR q.topic_slug = v_topic)
        AND (v_diff = 'all' OR q.difficulty = v_diff)
      ORDER BY (qa.last_seen IS NOT NULL) ASC, qa.last_seen ASC NULLS FIRST, RANDOM()
      LIMIT (v_count - v_idx)
    LOOP
      v_idx := v_idx + 1;
      v_selected_ids := array_append(v_selected_ids, v_rec.id);
      INSERT INTO public.mock_exam_questions (user_id, mock_exam_id, question_id, order_index, is_review_repeat)
      VALUES (v_user_id, v_exam.id, v_rec.id, v_idx, FALSE);
    END LOOP;
  END IF;

  -- Fallback se o filtro de dificuldade teve menos questões que o solicitado
  IF v_idx < v_count AND v_diff <> 'all' THEN
    FOR v_rec IN
      SELECT q.id
      FROM public.questions q
      WHERE q.is_active = TRUE
        AND NOT (q.id = ANY(v_selected_ids))
        AND (v_subj IS NULL OR q.subject_code = v_subj)
        AND (v_topic IS NULL OR q.topic_slug = v_topic)
      ORDER BY RANDOM()
      LIMIT (v_count - v_idx)
    LOOP
      v_idx := v_idx + 1;
      v_selected_ids := array_append(v_selected_ids, v_rec.id);
      INSERT INTO public.mock_exam_questions (user_id, mock_exam_id, question_id, order_index, is_review_repeat)
      VALUES (v_user_id, v_exam.id, v_rec.id, v_idx, FALSE);
    END LOOP;
  END IF;

  IF v_idx = 0 THEN
    DELETE FROM public.mock_exams WHERE id = v_exam.id;
    RAISE EXCEPTION 'Nenhuma questão encontrada para os filtros selecionados.';
  END IF;

  IF v_idx <> v_exam.question_count THEN
    UPDATE public.mock_exams SET question_count = v_idx WHERE id = v_exam.id RETURNING * INTO v_exam;
  END IF;

  SELECT jsonb_agg(
    jsonb_build_object(
      'question_id', q.id,
      'order_index', meq.order_index,
      'is_review_repeat', meq.is_review_repeat,
      'subject_code', q.subject_code,
      'lesson_id', q.lesson_id,
      'topic_slug', q.topic_slug,
      'topic_title', q.topic_title,
      'statement', q.statement,
      'option_a', q.option_a,
      'option_b', q.option_b,
      'option_c', q.option_c,
      'option_d', q.option_d,
      'difficulty', q.difficulty,
      'source', q.source,
      'is_calculation', q.is_calculation
    )
    ORDER BY meq.order_index
  )
  INTO v_questions_json
  FROM public.mock_exam_questions meq
  JOIN public.questions q ON q.id = meq.question_id
  WHERE meq.mock_exam_id = v_exam.id;

  RETURN jsonb_build_object(
    'exam', to_jsonb(v_exam),
    'questions', COALESCE(v_questions_json, '[]'::jsonb)
  );
END;
$$;

-- 14. RPC: Finalizar e corrigir simulado no servidor + atualizar study_progress, evaluations e revisões automáticas
CREATE OR REPLACE FUNCTION public.submit_mock_exam(
  p_mock_exam_id UUID,
  p_answers JSONB,
  p_duration_seconds INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_exam public.mock_exams;
  v_total INTEGER := 0;
  v_correct INTEGER := 0;
  v_wrong INTEGER := 0;
  v_score NUMERIC(5,2) := 0;
  v_rec RECORD;
  v_ans RECORD;
  v_sel TEXT;
  v_elapsed INTEGER;
  v_is_correct BOOLEAN;
  v_subj_stat RECORD;
  v_disc_id UUID;
  v_eval_type TEXT;
  v_err_topic RECORD;
  v_match_topic_id UUID;
  v_review_date DATE;
  v_flagged_topics TEXT[] := ARRAY[]::TEXT[];
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  SELECT * INTO v_exam
    FROM public.mock_exams
   WHERE id = p_mock_exam_id
     AND user_id = v_user_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Simulado não encontrado';
  END IF;

  IF v_exam.status = 'completed' THEN
    RETURN public.get_mock_exam_review(p_mock_exam_id);
  END IF;

  -- Mapeia respostas enviadas pelo cliente
  CREATE TEMP TABLE IF NOT EXISTS _tmp_submitted_answers (
    question_id UUID PRIMARY KEY,
    selected_option TEXT,
    elapsed_seconds INTEGER
  ) ON COMMIT DROP;
  TRUNCATE _tmp_submitted_answers;

  FOR v_ans IN
    SELECT
      (elem->>'question_id')::UUID AS question_id,
      UPPER(TRIM(COALESCE(elem->>'selected_option', ''))) AS selected_option,
      GREATEST(0, COALESCE((elem->>'elapsed_seconds')::INTEGER, 0)) AS elapsed_seconds
    FROM jsonb_array_elements(COALESCE(p_answers, '[]'::jsonb)) AS elem
  LOOP
    IF v_ans.selected_option IN ('A', 'B', 'C', 'D') THEN
      INSERT INTO _tmp_submitted_answers (question_id, selected_option, elapsed_seconds)
      VALUES (v_ans.question_id, v_ans.selected_option, v_ans.elapsed_seconds)
      ON CONFLICT (question_id) DO UPDATE SET
        selected_option = EXCLUDED.selected_option,
        elapsed_seconds = EXCLUDED.elapsed_seconds;
    END IF;
  END LOOP;

  FOR v_rec IN
    SELECT meq.order_index, meq.is_review_repeat,
           q.id AS question_id, q.subject_code, q.lesson_id, q.topic_slug, q.topic_title,
           k.correct_option
    FROM public.mock_exam_questions meq
    JOIN public.questions q ON q.id = meq.question_id
    JOIN public.question_answer_keys k ON k.question_id = q.id
    WHERE meq.mock_exam_id = p_mock_exam_id
    ORDER BY meq.order_index
  LOOP
    v_total := v_total + 1;
    SELECT selected_option, elapsed_seconds
      INTO v_sel, v_elapsed
      FROM _tmp_submitted_answers
     WHERE question_id = v_rec.question_id;

    IF v_sel IS NULL THEN
      v_is_correct := FALSE;
      v_wrong := v_wrong + 1;
    ELSE
      v_is_correct := (v_sel = v_rec.correct_option);
      IF v_is_correct THEN
        v_correct := v_correct + 1;
      ELSE
        v_wrong := v_wrong + 1;
      END IF;

      INSERT INTO public.question_attempts (
        user_id, question_id, mock_exam_id, lesson_id, subject_code, topic_slug, topic_title,
        selected_option, is_correct, elapsed_seconds
      )
      VALUES (
        v_user_id, v_rec.question_id, p_mock_exam_id, v_rec.lesson_id, v_rec.subject_code,
        v_rec.topic_slug, v_rec.topic_title, v_sel, v_is_correct, COALESCE(v_elapsed, 0)
      );

      PERFORM public._upsert_topic_study_progress(
        v_user_id, v_rec.subject_code, v_rec.topic_slug, v_rec.topic_title, v_is_correct
      );
    END IF;
  END LOOP;

  v_score := CASE WHEN v_total > 0 THEN ROUND((v_correct::NUMERIC / v_total) * 100, 2) ELSE 0 END;

  UPDATE public.mock_exams
     SET correct_count = v_correct,
         wrong_count = v_wrong,
         score = v_score,
         duration_seconds = GREATEST(0, COALESCE(p_duration_seconds, 0)),
         status = 'completed',
         completed_at = NOW()
   WHERE id = p_mock_exam_id;

  -- Registra avaliação resumida por matéria em `evaluations` para alimentar Índice de Prontidão e Cronograma
  v_eval_type := CASE
    WHEN v_exam.exam_type = 'topic_practice' THEN 'aero_topic_questions'
    ELSE 'aero_discipline_test'
  END;

  FOR v_subj_stat IN
    SELECT q.subject_code,
           COUNT(*)::INTEGER AS total_q,
           SUM(CASE WHEN COALESCE(qa.is_correct, FALSE) THEN 1 ELSE 0 END)::INTEGER AS ok_q,
           SUM(CASE WHEN NOT COALESCE(qa.is_correct, FALSE) THEN 1 ELSE 0 END)::INTEGER AS err_q
    FROM public.mock_exam_questions meq
    JOIN public.questions q ON q.id = meq.question_id
    LEFT JOIN LATERAL (
      SELECT is_correct
        FROM public.question_attempts
       WHERE mock_exam_id = p_mock_exam_id
         AND question_id = q.id
         AND user_id = v_user_id
       ORDER BY attempted_at DESC
       LIMIT 1
    ) qa ON TRUE
    WHERE meq.mock_exam_id = p_mock_exam_id
    GROUP BY q.subject_code
  LOOP
    SELECT id INTO v_disc_id
      FROM public.disciplines
     WHERE user_id = v_user_id AND code = v_subj_stat.subject_code
     LIMIT 1;

    IF v_disc_id IS NOT NULL AND v_subj_stat.total_q > 0 THEN
      INSERT INTO public.evaluations (
        user_id, discipline_id, evaluation_type, source_platform, occurred_at,
        is_date_unknown, is_historical_reference, is_approximate,
        total_questions, correct_answers, wrong_answers, percentage,
        duration_minutes, notes
      )
      VALUES (
        v_user_id, v_disc_id, v_eval_type, 'Simulado Diário PPA', NOW(),
        FALSE, FALSE, FALSE,
        v_subj_stat.total_q, v_subj_stat.ok_q, v_subj_stat.err_q,
        ROUND((v_subj_stat.ok_q::NUMERIC / v_subj_stat.total_q) * 100, 2),
        GREATEST(1, ROUND(GREATEST(1, COALESCE(p_duration_seconds, 60)) / 60.0)::INTEGER),
        'Registrado automaticamente pelo Simulado Diário PPA (' || v_exam.exam_type || ').'
      );
    END IF;
  END LOOP;

  -- Gera revisão automática para tópicos com erros neste simulado
  v_review_date := COALESCE(v_exam.exam_date, CURRENT_DATE) + 1;
  FOR v_err_topic IN
    SELECT DISTINCT qa.subject_code, qa.topic_title
    FROM public.question_attempts qa
    WHERE qa.mock_exam_id = p_mock_exam_id
      AND qa.user_id = v_user_id
      AND qa.is_correct = FALSE
  LOOP
    v_flagged_topics := array_append(v_flagged_topics, v_err_topic.subject_code || ': ' || v_err_topic.topic_title);

    SELECT d.id, st.id
      INTO v_disc_id, v_match_topic_id
      FROM public.disciplines d
      JOIN public.syllabus_topics st ON st.discipline_id = d.id AND st.user_id = v_user_id
     WHERE d.user_id = v_user_id
       AND d.code = v_err_topic.subject_code
       AND st.archived_at IS NULL
       AND st.parent_topic_id IS NULL
       AND (
         LOWER(st.title) = LOWER(v_err_topic.topic_title)
         OR LOWER(st.title) LIKE '%' || LOWER(SPLIT_PART(v_err_topic.topic_title, ' ', 1)) || '%'
       )
     ORDER BY (LOWER(st.title) = LOWER(v_err_topic.topic_title)) DESC, st.sort_order ASC
     LIMIT 1;

    IF v_disc_id IS NOT NULL AND v_match_topic_id IS NOT NULL THEN
      UPDATE public.syllabus_topics
         SET learning_status = 'needs_reinforcement',
             total_errors = total_errors + 1,
             recommended_next_action = 'Reforçar teoria e refazer questões de ' || v_err_topic.topic_title
       WHERE id = v_match_topic_id AND user_id = v_user_id;

      IF NOT EXISTS (
        SELECT 1 FROM public.reviews r
         WHERE r.user_id = v_user_id
           AND r.topic_id = v_match_topic_id
           AND r.status IN ('pending', 'rescheduled')
      ) THEN
        INSERT INTO public.reviews (
          user_id, discipline_id, topic_id, scheduled_for, interval_days, step_index, status, reason
        )
        VALUES (
          v_user_id, v_disc_id, v_match_topic_id, v_review_date, 1, 0, 'pending',
          'Revisão automática: erro registrado em Simulado Diário (' || v_err_topic.topic_title || ')'
        );
      END IF;
    END IF;
  END LOOP;

  RETURN public.get_mock_exam_review(p_mock_exam_id) || jsonb_build_object(
    'flagged_review_topics', to_jsonb(v_flagged_topics)
  );
END;
$$;

-- 15. RPC: Consultar gabarito completo de simulado JÁ CONCLUÍDO (recusa se in_progress!)
CREATE OR REPLACE FUNCTION public.get_mock_exam_review(
  p_mock_exam_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_exam public.mock_exams;
  v_items JSONB;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  SELECT * INTO v_exam
    FROM public.mock_exams
   WHERE id = p_mock_exam_id
     AND user_id = v_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Simulado não encontrado';
  END IF;

  IF v_exam.status <> 'completed' THEN
    RAISE EXCEPTION 'O gabarito só é liberado após a conclusão do simulado.';
  END IF;

  SELECT jsonb_agg(
    jsonb_build_object(
      'question_id', q.id,
      'order_index', meq.order_index,
      'is_review_repeat', meq.is_review_repeat,
      'subject_code', q.subject_code,
      'lesson_id', q.lesson_id,
      'topic_slug', q.topic_slug,
      'topic_title', q.topic_title,
      'statement', q.statement,
      'option_a', q.option_a,
      'option_b', q.option_b,
      'option_c', q.option_c,
      'option_d', q.option_d,
      'difficulty', q.difficulty,
      'source', q.source,
      'is_calculation', q.is_calculation,
      'selected_option', qa.selected_option,
      'is_correct', COALESCE(qa.is_correct, FALSE),
      'elapsed_seconds', COALESCE(qa.elapsed_seconds, 0),
      'correct_option', k.correct_option,
      'explanation', k.explanation,
      'option_explanations', k.option_explanations,
      'step_by_step_solution', k.step_by_step_solution
    )
    ORDER BY meq.order_index
  )
  INTO v_items
  FROM public.mock_exam_questions meq
  JOIN public.questions q ON q.id = meq.question_id
  JOIN public.question_answer_keys k ON k.question_id = q.id
  LEFT JOIN LATERAL (
    SELECT selected_option, is_correct, elapsed_seconds
      FROM public.question_attempts
     WHERE mock_exam_id = p_mock_exam_id
       AND question_id = q.id
       AND user_id = v_user_id
     ORDER BY attempted_at DESC
     LIMIT 1
  ) qa ON TRUE
  WHERE meq.mock_exam_id = p_mock_exam_id;

  RETURN jsonb_build_object(
    'exam', to_jsonb(v_exam),
    'items', COALESCE(v_items, '[]'::jsonb)
  );
END;
$$;
