-- PP PILOT STUDY - Row Level Security (RLS) e Funções Transacionais (Etapa 2)

-- Habilitar RLS em todas as tabelas privadas
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.syllabus_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disciplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.syllabus_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.syllabus_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.full_mock_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aero_credit_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_adaptations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Políticas de isolamento estrito por auth.uid()
CREATE POLICY "student_profiles_own_all" ON public.student_profiles
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "study_preferences_own_all" ON public.study_preferences
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "syllabus_sources_own_all" ON public.syllabus_sources
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "disciplines_own_all" ON public.disciplines
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "syllabus_modules_own_all" ON public.syllabus_modules
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "syllabus_topics_own_all" ON public.syllabus_topics
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "materials_own_all" ON public.materials
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "schedule_plans_own_all" ON public.schedule_plans
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "schedule_activities_own_all" ON public.schedule_activities
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "study_sessions_own_all" ON public.study_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "session_events_own_all" ON public.session_events
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "full_mock_exams_own_all" ON public.full_mock_exams
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "evaluations_own_all" ON public.evaluations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "aero_credit_movements_own_all" ON public.aero_credit_movements
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reviews_own_all" ON public.reviews
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "review_history_own_all" ON public.review_history
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "weekly_adaptations_own_all" ON public.weekly_adaptations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "goals_own_all" ON public.goals
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "audit_logs_own_all" ON public.audit_logs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Operação atômica para registrar movimentação de créditos do Aero Simulados
CREATE OR REPLACE FUNCTION public.record_aero_credit_movement(
  p_movement_type TEXT,
  p_amount INTEGER,
  p_description TEXT,
  p_occurred_at TIMESTAMPTZ DEFAULT NOW(),
  p_evaluation_id UUID DEFAULT NULL,
  p_full_mock_exam_id UUID DEFAULT NULL
)
RETURNS public.aero_credit_movements
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_current_balance INTEGER := 0;
  v_signed_delta INTEGER;
  v_new_balance INTEGER;
  v_row public.aero_credit_movements;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  IF p_amount = 0 THEN
    RAISE EXCEPTION 'Quantidade não pode ser zero';
  END IF;

  IF p_movement_type = 'credit_use' THEN
    v_signed_delta := -ABS(p_amount);
  ELSIF p_movement_type = 'credit_add' THEN
    v_signed_delta := ABS(p_amount);
  ELSIF p_movement_type = 'adjustment' THEN
    v_signed_delta := p_amount;
  ELSE
    RAISE EXCEPTION 'Tipo de movimentação inválido: %', p_movement_type;
  END IF;

  -- Lock no perfil do usuário para serializar cálculo do saldo
  PERFORM 1 FROM public.student_profiles WHERE id = v_user_id FOR UPDATE;

  SELECT COALESCE(SUM(amount), 0)
    INTO v_current_balance
    FROM public.aero_credit_movements
   WHERE user_id = v_user_id;

  v_new_balance := v_current_balance + v_signed_delta;

  IF v_new_balance < 0 THEN
    RAISE EXCEPTION 'Saldo insuficiente de créditos (saldo atual: %)', v_current_balance;
  END IF;

  INSERT INTO public.aero_credit_movements (
    user_id, movement_type, amount, balance_after, occurred_at, description, evaluation_id, full_mock_exam_id
  )
  VALUES (
    v_user_id, p_movement_type, v_signed_delta, v_new_balance, p_occurred_at, p_description, p_evaluation_id, p_full_mock_exam_id
  )
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

-- Trigger opcional para criar perfil automático quando usuário é criado no Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.student_profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Estudante PP')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.study_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
