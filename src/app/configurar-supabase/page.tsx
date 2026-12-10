import React from "react";
import Link from "next/link";
import { Database, KeyRound, ShieldCheck } from "lucide-react";
import { getSupabaseEnvStatus } from "@/lib/env";

export default function ConfigurarSupabasePage() {
  const env = getSupabaseEnvStatus();

  return (
    <main className="min-h-screen bg-[#060a13] text-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl rounded-2xl border border-amber-500/40 bg-[#0c1322] p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">
              Configuração do Supabase Necessária
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              O PP PILOT STUDY utiliza autenticação real (Supabase Auth) e persistência em PostgreSQL com Row Level Security (RLS). Nenhuma autenticação ou persistência é simulada.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#070b14] p-4 space-y-2 text-xs text-slate-300">
          <p className="font-semibold text-amber-300">Status atual das variáveis:</p>
          {env.configured ? (
            <p className="text-emerald-300">
              Variáveis configuradas!{" "}
              <Link href="/login" className="underline font-semibold">
                Acesse /login para entrar.
              </Link>
            </p>
          ) : (
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              {env.errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3 text-sm text-slate-300">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-cyan-300" />
            Passos para conectar seu projeto Supabase
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-slate-300">
            <li>
              Crie ou ative um projeto no{" "}
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 underline"
              >
                Supabase Dashboard
              </a>
              .
            </li>
            <li>
              Execute em ordem as migrations SQL localizadas em{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-200 break-all">
                supabase/migrations/202612080001_initial_schema.sql
              </code>
              ,{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-200 break-all">
                supabase/migrations/202612080002_rls_and_seed.sql
              </code>{" "}
              e{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-200 break-all">
                supabase/migrations/202612080003_storage_and_polish.sql
              </code>{" "}
              e{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-200 break-all">
                supabase/migrations/202612090001_perf_indexes.sql
              </code>{" "}
              no SQL Editor (ou via Supabase CLI).
            </li>
            <li>
              Copie <code className="rounded bg-slate-800 px-1.5 py-0.5">.env.example</code> para{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5">.env.local</code> e preencha{" "}
              <code className="text-cyan-200">NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
              <code className="text-cyan-200">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Nunca exponha{" "}
              <code>service_role</code> no cliente.
            </li>
            <li>Reinicie o servidor Next.js e recarregue esta página.</li>
          </ol>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            Todas as tabelas possuem políticas RLS estritas garantindo isolamento por usuário autenticado.
          </span>
        </div>
      </div>
    </main>
  );
}
