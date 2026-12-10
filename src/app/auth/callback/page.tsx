"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plane } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const search = new URLSearchParams(window.location.search);
      const code = search.get("code");
      const rawNext = search.get("next") ?? "/";
      const safeNext = rawNext.startsWith("/") ? rawNext : "/";

      if (code) {
        try {
          const supabase = createSupabaseBrowserClient();
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (!error && !cancelled) {
            router.replace(safeNext);
            return;
          }
        } catch {
          // Redireciona para /login em caso de erro na troca do código
        }
      }

      if (!cancelled) {
        router.replace("/login");
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="min-h-screen bg-[#060a13] flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/15 text-cyan-300 animate-pulse">
          <Plane className="h-5 w-5" />
        </div>
        <p className="text-xs text-slate-400">Validando sessão do estudante...</p>
      </div>
    </main>
  );
}
