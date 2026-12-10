"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plane } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBanner } from "@/components/ui/primitives";

export default function CadastroPage() {
  const router = useRouter();
  const { status, refreshWorkspace } = useWorkspace();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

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
    setInfo(null);

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      setBusy(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const { data, error: signErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}${basePath}/auth/callback/`,
          data: { full_name: fullName.trim() || "Estudante PP" },
        },
      });
      if (signErr) {
        setError(signErr.message);
        setBusy(false);
        return;
      }

      if (data.session) {
        await refreshWorkspace();
        router.replace("/");
      } else {
        setInfo(
          "Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar."
        );
        setBusy(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar conta.");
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
            <h1 className="text-lg font-bold text-white">Criar Conta — PP PILOT STUDY</h1>
            <p className="text-xs text-slate-400">
              Perfil inicial configurado para preparação PP ANAC
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4">
            <StatusBanner kind="error" message={error} />
          </div>
        )}
        {info && (
          <div className="mb-4">
            <StatusBanner kind="success" message={info} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cad-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Nome do estudante
            </label>
            <input
              id="cad-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Seu nome"
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="cad-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              E-mail
            </label>
            <input
              id="cad-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="piloto@exemplo.com"
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="cad-password" className="block text-xs font-medium text-slate-300 mb-1.5">
              Senha (mínimo 6 caracteres)
            </label>
            <input
              id="cad-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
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
            {busy ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Já possui conta?{" "}
          <Link href="/login" className="text-cyan-300 hover:underline font-medium">
            Fazer login
          </Link>
        </p>
      </div>
    </main>
  );
}
