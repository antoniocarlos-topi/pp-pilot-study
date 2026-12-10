-- PP PILOT STUDY - Schema Inicial Versionado (Etapa 2)
-- Requer PostgreSQL 15+ (Supabase)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Função utilitária para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. Perfis de estudantes
CREATE TABLE IF NOT EXISTS public.student_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'Estudante PP',
  goal_description TEXT NOT NULL DEFAULT 'Preparação e aprovação na prova teórica de Piloto Privado (PP) da ANAC',
  exam_date DATE NULL,
  initial_horizon_days INTEGER NOT NULL DEFAULT 90 CHECK (initial_horizon_days > 0),
  timezone TEXT NOT NULL DEFAULT 'America/Fortaleza',
  aero_simulados_url TEXT NULL,
  target_readiness_score NUMERIC(5,2) NOT NULL DEFAULT 80.00 CHECK (target_readiness_score >= 50 AND target_readiness_score <= 100),
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  appearance_theme TEXT NOT NULL DEFAULT 'dark-aviation',
  seed_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_student_profiles_updated_at
  BEFORE UPDATE ON public.student_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Preferências e disponibilidade
CREATE TABLE IF NOT EXISTS public.study_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  daily_total_minutes INTEGER NOT NULL DEFAULT 360 CHECK (daily_total_minutes >= 0 AND daily_total_minutes <= 960),
  sunday_total_minutes INTEGER NOT NULL DEFAULT 180 CHECK (sunday_total_minutes >= 0 AND sunday_total_minutes <= 960),
  sunday_intensity TEXT NOT NULL DEFAULT 'light' CHECK (sunday_intensity IN ('light', 'moderate', 'off')),
  default_start_time TIME NOT NULL DEFAULT '14:00:00',
  active_weekdays INTEGER[] NOT NULL DEFAULT ARRAY[1,2,3,4,5,6,0],
  session_minutes INTEGER NOT NULL DEFAULT 45 CHECK (session_minutes >= 15 AND session_minutes <= 180),
  short_break_minutes INTEGER NOT NULL DEFAULT 10 CHECK (short_break_minutes >= 0 AND short_break_minutes <= 60),
  long_break_minutes INTEGER NOT NULL DEFAULT 15 CHECK (long_break_minutes >= 0 AND long_break_minutes <= 90),
  long_break_every_cycles INTEGER NOT NULL DEFAULT 3 CHECK (long_break_every_cycles >= 1 AND long_break_every_cycles <= 8),
  max_subject_share_percent INTEGER NOT NULL DEFAULT 35 CHECK (max_subject_share_percent >= 20 AND max_subject_share_percent <= 80),
  review_intervals_days INTEGER[] NOT NULL DEFAULT ARRAY[1,3,7,14,30],
  algorithm_weights JSONB NOT NULL DEFAULT '{
    "insufficient_performance": 30,
    "review_urgency": 25,
    "error_recurrence": 15,
    "uncovered_content": 15,
    "manual_priority": 10,
    "days_without_contact": 5
  }'::jsonb,
  readiness_weights JSONB NOT NULL DEFAULT '{
    "balanced_recent": 40,
    "full_exams": 20,
    "mastery_coverage": 15,
    "consistency": 15,
    "review_retention": 10
  }'::jsonb,
  readiness_bands JSONB NOT NULL DEFAULT '[
    {"key": "initial", "label": "Preparação inicial", "min": 0, "max": 39.99},
    {"key": "developing", "label": "Em desenvolvimento", "min": 40, "max": 64.99},
    {"key": "good", "label": "Boa preparação", "min": 65, "max": 81.99},
    {"key": "advanced", "label": "Preparação avançada", "min": 82, "max": 100}
  ]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_study_preferences_updated_at
  BEFORE UPDATE ON public.study_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Fontes do conteúdo programático
CREATE TABLE IF NOT EXISTS public.syllabus_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NULL,
  version_or_date TEXT NULL,
  consulted_at DATE NOT NULL DEFAULT CURRENT_DATE,
  is_official BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_syllabus_sources_user ON public.syllabus_sources(user_id);

-- 4. Disciplinas (5 oficiais do PP)
CREATE TABLE IF NOT EXISTS public.disciplines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL CHECK (code IN ('REG', 'TV', 'CTA', 'MET', 'NAV')),
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NULL,
  manual_priority_weight NUMERIC(5,2) NOT NULL DEFAULT 1.00 CHECK (manual_priority_weight >= 0.10 AND manual_priority_weight <= 5.00),
  is_initial_highest_priority BOOLEAN NOT NULL DEFAULT FALSE,
  books_completed BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  archived_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, code),
  UNIQUE (user_id, slug)
);

CREATE INDEX idx_disciplines_user ON public.disciplines(user_id);

CREATE TRIGGER trg_disciplines_updated_at
  BEFORE UPDATE ON public.disciplines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Módulos
CREATE TABLE IF NOT EXISTS public.syllabus_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  discipline_id UUID NOT NULL REFERENCES public.disciplines(id) ON DELETE CASCADE,
  source_id UUID NULL REFERENCES public.syllabus_sources(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NULL,
  validation_status TEXT NOT NULL DEFAULT 'pending_validation' CHECK (validation_status IN ('confirmed_official', 'complementary', 'pending_validation')),
  sort_order INTEGER NOT NULL DEFAULT 1,
  archived_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_syllabus_modules_user_disc ON public.syllabus_modules(user_id, discipline_id);

CREATE TRIGGER trg_syllabus_modules_updated_at
  BEFORE UPDATE ON public.syllabus_modules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Assuntos e Subassuntos
CREATE TABLE IF NOT EXISTS public.syllabus_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  discipline_id UUID NOT NULL REFERENCES public.disciplines(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES public.syllabus_modules(id) ON DELETE CASCADE,
  parent_topic_id UUID NULL REFERENCES public.syllabus_topics(id) ON DELETE CASCADE,
  source_id UUID NULL REFERENCES public.syllabus_sources(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NULL,
  validation_status TEXT NOT NULL DEFAULT 'pending_validation' CHECK (validation_status IN ('confirmed_official', 'complementary', 'pending_validation')),
  learning_status TEXT NOT NULL DEFAULT 'not_started' CHECK (learning_status IN ('not_started', 'planned', 'studying', 'studied', 'reviewing', 'needs_reinforcement', 'mastered')),
  estimated_mastery NUMERIC(5,2) NULL CHECK (estimated_mastery IS NULL OR (estimated_mastery >= 0 AND estimated_mastery <= 100)),
  confidence_level TEXT NOT NULL DEFAULT 'unknown' CHECK (confidence_level IN ('unknown', 'low', 'moderate', 'high')),
  accumulated_study_seconds INTEGER NOT NULL DEFAULT 0 CHECK (accumulated_study_seconds >= 0),
  first_studied_at TIMESTAMPTZ NULL,
  last_studied_at TIMESTAMPTZ NULL,
  last_reviewed_at TIMESTAMPTZ NULL,
  next_review_at DATE NULL,
  total_errors INTEGER NOT NULL DEFAULT 0 CHECK (total_errors >= 0),
  recent_accuracy NUMERIC(5,2) NULL CHECK (recent_accuracy IS NULL OR (recent_accuracy >= 0 AND recent_accuracy <= 100)),
  historical_accuracy NUMERIC(5,2) NULL CHECK (historical_accuracy IS NULL OR (historical_accuracy >= 0 AND historical_accuracy <= 100)),
  recommended_next_action TEXT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  archived_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_syllabus_topics_user_disc ON public.syllabus_topics(user_id, discipline_id);
CREATE INDEX idx_syllabus_topics_module ON public.syllabus_topics(module_id);
CREATE INDEX idx_syllabus_topics_next_review ON public.syllabus_topics(user_id, next_review_at);

CREATE TRIGGER trg_syllabus_topics_updated_at
  BEFORE UPDATE ON public.syllabus_topics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Biblioteca de Materiais
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  discipline_id UUID NULL REFERENCES public.disciplines(id) ON DELETE SET NULL,
  module_id UUID NULL REFERENCES public.syllabus_modules(id) ON DELETE SET NULL,
  topic_id UUID NULL REFERENCES public.syllabus_topics(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  material_type TEXT NOT NULL CHECK (material_type IN ('book', 'pdf', 'video_link', 'website', 'personal_note', 'complementary')),
  author_or_origin TEXT NULL,
  url TEXT NULL,
  file_name TEXT NULL,
  file_size_bytes INTEGER NULL CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  file_mime_type TEXT NULL,
  notes TEXT NULL,
  archived_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_materials_user_disc ON public.materials(user_id, discipline_id);

CREATE TRIGGER trg_materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Planos e versões de cronograma
CREATE TABLE IF NOT EXISTS public.schedule_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  plan_date_start DATE NOT NULL,
  plan_date_end DATE NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  algorithm_version TEXT NOT NULL DEFAULT '1.0.0',
  weights_snapshot JSONB NOT NULL,
  priorities_snapshot JSONB NOT NULL,
  generation_summary TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (plan_date_end >= plan_date_start)
);

CREATE INDEX idx_schedule_plans_user_dates ON public.schedule_plans(user_id, plan_date_start, plan_date_end);

-- 9. Atividades do cronograma
CREATE TABLE IF NOT EXISTS public.schedule_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  plan_id UUID NULL REFERENCES public.schedule_plans(id) ON DELETE SET NULL,
  discipline_id UUID NULL REFERENCES public.disciplines(id) ON DELETE SET NULL,
  module_id UUID NULL REFERENCES public.syllabus_modules(id) ON DELETE SET NULL,
  topic_id UUID NULL REFERENCES public.syllabus_topics(id) ON DELETE SET NULL,
  material_id UUID NULL REFERENCES public.materials(id) ON DELETE SET NULL,
  activity_date DATE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  planned_minutes INTEGER NOT NULL CHECK (planned_minutes > 0),
  activity_type TEXT NOT NULL CHECK (activity_type IN ('theory_study', 'reading', 'video_lesson', 'notes_summary', 'aero_questions', 'aero_mock_exam', 'review', 'break')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped', 'rescheduled', 'cancelled')),
  title TEXT NOT NULL,
  objective_instruction TEXT NULL,
  priority_reason TEXT NULL,
  is_intentional_overlap BOOLEAN NOT NULL DEFAULT FALSE,
  original_activity_id UUID NULL REFERENCES public.schedule_activities(id) ON DELETE SET NULL,
  change_notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

CREATE INDEX idx_schedule_activities_user_date ON public.schedule_activities(user_id, activity_date, start_time);
CREATE INDEX idx_schedule_activities_status ON public.schedule_activities(user_id, status);

CREATE TRIGGER trg_schedule_activities_updated_at
  BEFORE UPDATE ON public.schedule_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Sessões de estudo / temporizador e eventos de pausa/retomada
CREATE TABLE IF NOT EXISTS public.study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  activity_id UUID NULL REFERENCES public.schedule_activities(id) ON DELETE SET NULL,
  discipline_id UUID NULL REFERENCES public.disciplines(id) ON DELETE SET NULL,
  topic_id UUID NULL REFERENCES public.syllabus_topics(id) ON DELETE SET NULL,
  session_type TEXT NOT NULL CHECK (session_type IN ('theory_study', 'reading', 'video_lesson', 'notes_summary', 'aero_questions', 'aero_mock_exam', 'review', 'break')),
  is_break BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'paused', 'completed', 'cancelled')),
  started_at TIMESTAMPTZ NOT NULL,
  last_resumed_at TIMESTAMPTZ NULL,
  ended_at TIMESTAMPTZ NULL,
  accumulated_effective_seconds INTEGER NOT NULL DEFAULT 0 CHECK (accumulated_effective_seconds >= 0),
  accumulated_pause_seconds INTEGER NOT NULL DEFAULT 0 CHECK (accumulated_pause_seconds >= 0),
  planned_seconds INTEGER NOT NULL DEFAULT 2700 CHECK (planned_seconds > 0),
  manual_adjustment_seconds INTEGER NOT NULL DEFAULT 0,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_study_sessions_user_status ON public.study_sessions(user_id, status);
CREATE INDEX idx_study_sessions_user_started ON public.study_sessions(user_id, started_at DESC);

CREATE TRIGGER trg_study_sessions_updated_at
  BEFORE UPDATE ON public.study_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.session_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.study_sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('start', 'pause', 'resume', 'complete', 'reset', 'cancel', 'manual_adjust')),
  event_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  delta_seconds INTEGER NOT NULL DEFAULT 0,
  reason TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_session_events_session ON public.session_events(session_id, event_at);

-- 11. Simulados completos e avaliações externas (Aero Simulados + referências históricas)
CREATE TABLE IF NOT EXISTS public.full_mock_exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  source_platform TEXT NOT NULL DEFAULT 'Aero Simulados',
  exam_title TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  total_correct INTEGER NOT NULL CHECK (total_correct >= 0 AND total_correct <= total_questions),
  total_wrong INTEGER NOT NULL CHECK (total_wrong >= 0 AND total_correct + total_wrong = total_questions),
  percentage NUMERIC(5,2) NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
  duration_minutes INTEGER NULL CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  notes TEXT NULL,
  difficulties TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_full_mock_exams_user_date ON public.full_mock_exams(user_id, occurred_at DESC);

CREATE TABLE IF NOT EXISTS public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  full_mock_exam_id UUID NULL REFERENCES public.full_mock_exams(id) ON DELETE CASCADE,
  discipline_id UUID NOT NULL REFERENCES public.disciplines(id) ON DELETE CASCADE,
  module_id UUID NULL REFERENCES public.syllabus_modules(id) ON DELETE SET NULL,
  topic_id UUID NULL REFERENCES public.syllabus_topics(id) ON DELETE SET NULL,
  evaluation_type TEXT NOT NULL CHECK (evaluation_type IN ('aero_discipline_test', 'aero_topic_questions', 'aero_full_exam_section', 'historical_reference')),
  source_platform TEXT NOT NULL DEFAULT 'Aero Simulados',
  occurred_at TIMESTAMPTZ NULL,
  is_date_unknown BOOLEAN NOT NULL DEFAULT FALSE,
  is_historical_reference BOOLEAN NOT NULL DEFAULT FALSE,
  is_approximate BOOLEAN NOT NULL DEFAULT FALSE,
  approximate_context TEXT NULL,
  total_questions INTEGER NULL CHECK (total_questions IS NULL OR total_questions > 0),
  correct_answers INTEGER NULL CHECK (correct_answers IS NULL OR correct_answers >= 0),
  wrong_answers INTEGER NULL CHECK (wrong_answers IS NULL OR wrong_answers >= 0),
  percentage NUMERIC(5,2) NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
  duration_minutes INTEGER NULL CHECK (duration_minutes IS NULL OR duration_minutes > 0),
  notes TEXT NULL,
  difficulties TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (is_historical_reference = TRUE)
    OR (
      total_questions IS NOT NULL
      AND total_questions > 0
      AND correct_answers IS NOT NULL
      AND wrong_answers IS NOT NULL
      AND correct_answers + wrong_answers = total_questions
    )
  )
);

CREATE INDEX idx_evaluations_user_disc ON public.evaluations(user_id, discipline_id, occurred_at DESC);
CREATE INDEX idx_evaluations_full_exam ON public.evaluations(full_mock_exam_id);

CREATE TRIGGER trg_evaluations_updated_at
  BEFORE UPDATE ON public.evaluations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 12. Controle manual de créditos do Aero Simulados
CREATE TABLE IF NOT EXISTS public.aero_credit_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('credit_add', 'credit_use', 'adjustment')),
  amount INTEGER NOT NULL CHECK (amount <> 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  description TEXT NOT NULL,
  evaluation_id UUID NULL REFERENCES public.evaluations(id) ON DELETE SET NULL,
  full_mock_exam_id UUID NULL REFERENCES public.full_mock_exams(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_aero_credit_movements_user ON public.aero_credit_movements(user_id, occurred_at DESC, created_at DESC);

-- 13. Revisões espaçadas e histórico
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  discipline_id UUID NOT NULL REFERENCES public.disciplines(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES public.syllabus_topics(id) ON DELETE CASCADE,
  scheduled_for DATE NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 1 CHECK (interval_days >= 1),
  step_index INTEGER NOT NULL DEFAULT 0 CHECK (step_index >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rescheduled', 'cancelled')),
  reason TEXT NOT NULL,
  completed_at TIMESTAMPTZ NULL,
  accuracy_percentage NUMERIC(5,2) NULL CHECK (accuracy_percentage IS NULL OR (accuracy_percentage >= 0 AND accuracy_percentage <= 100)),
  questions_count INTEGER NULL CHECK (questions_count IS NULL OR questions_count >= 0),
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_user_date_status ON public.reviews(user_id, scheduled_for, status);

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.review_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES public.syllabus_topics(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('scheduled', 'completed', 'rescheduled', 'cancelled', 'interval_adjusted')),
  previous_date DATE NULL,
  new_date DATE NULL,
  previous_interval_days INTEGER NULL,
  new_interval_days INTEGER NULL,
  accuracy_percentage NUMERIC(5,2) NULL,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_review_history_review ON public.review_history(review_id, created_at DESC);

-- 14. Adaptação semanal, metas e auditoria
CREATE TABLE IF NOT EXISTS public.weekly_adaptations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  most_improved_discipline_id UUID NULL REFERENCES public.disciplines(id) ON DELETE SET NULL,
  lowest_discipline_id UUID NULL REFERENCES public.disciplines(id) ON DELETE SET NULL,
  planned_minutes INTEGER NOT NULL DEFAULT 0,
  completed_minutes INTEGER NOT NULL DEFAULT 0,
  adherence_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  analysis_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, week_start)
);

CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('readiness_score', 'discipline_accuracy', 'weekly_hours', 'exam_date')),
  discipline_id UUID NULL REFERENCES public.disciplines(id) ON DELETE SET NULL,
  target_value NUMERIC(7,2) NOT NULL,
  target_date DATE NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'achieved', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_goals_updated_at
  BEFORE UPDATE ON public.goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,
  entity_id UUID NULL,
  action TEXT NOT NULL,
  old_data JSONB NULL,
  new_data JSONB NULL,
  reason TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_created ON public.audit_logs(user_id, created_at DESC);
