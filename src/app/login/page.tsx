"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plane } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBanner } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const { status, refreshWorkspace } = useWorkspace();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unconfigured") {
      router.replace("/configurar-supabase");
    } else if (status === "ready") {
      router.replace("/");
    }
  }, [router, status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message);
        setBusy(false);
        return;
      }
      await refreshWorkspace();
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao autenticar.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#060a13] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0c1322] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/40 text-cyan-300">
            <Plane className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">PP PILOT STUDY</h1>
            <p className="text-xs text-slate-400">
              Acesso do estudante — Piloto Privado ANAC
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4">
            <StatusBanner kind="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              E-mail
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="piloto@exemplo.com"
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">
              Senha
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {busy ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="text-cyan-300 hover:underline font-medium">
            Criar conta do estudante
          </Link>
        </p>
        <p className="mt-4 text-center text-[11px] text-slate-500">
          Ferramenta pessoal de organização de estudos. Não oficial e não afiliada à ANAC ou ao Aero Simulados.
        </p>
      </div>
    </main>
  );
}
