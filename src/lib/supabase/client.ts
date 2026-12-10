import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnvStatus } from "@/lib/env";

export function createSupabaseBrowserClient() {
  const env = getSupabaseEnvStatus();
  if (!env.configured || !env.url || !env.anonKey) {
    throw new Error(env.errors.join(" "));
  }
  return createBrowserClient(env.url, env.anonKey);
}
