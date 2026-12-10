import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnvStatus } from "@/lib/env";

export async function createSupabaseServerClient() {
  const env = getSupabaseEnvStatus();
  if (!env.configured || !env.url || !env.anonKey) {
    throw new Error(env.errors.join(" "));
  }

  const cookieStore = await cookies();

  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Chamado a partir de Server Component onde set de cookies é ignorado
        }
      },
    },
  });
}
