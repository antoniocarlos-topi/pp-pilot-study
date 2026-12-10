import { z } from "zod";

const supabaseEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url("NEXT_PUBLIC_SUPABASE_URL deve ser uma URL válida"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20, "NEXT_PUBLIC_SUPABASE_ANON_KEY inválida"),
});

export interface EnvValidationResult {
  configured: boolean;
  url: string | null;
  anonKey: string | null;
  errors: string[];
}

/**
 * Valida variáveis públicas do Supabase sem expor ou aceitar service_role no front-end.
 */
export function getSupabaseEnvStatus(): EnvValidationResult {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !rawKey) {
    return {
      configured: false,
      url: null,
      anonKey: null,
      errors: [
        "Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY não configuradas.",
      ],
    };
  }

  const parsed = supabaseEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: rawUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: rawKey,
  });

  if (!parsed.success) {
    return {
      configured: false,
      url: null,
      anonKey: null,
      errors: parsed.error.issues.map((i) => i.message),
    };
  }

  return {
    configured: true,
    url: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    errors: [],
  };
}
