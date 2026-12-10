import React from "react";

export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#060a13] text-slate-100 p-4 sm:p-6 lg:p-8"
      aria-busy="true"
      aria-label="Carregando painel"
    >
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-7 w-64 rounded-lg bg-slate-800/80" />
            <div className="h-4 w-48 rounded bg-slate-800/50" />
          </div>
          <div className="h-9 w-36 rounded-lg bg-slate-800/70" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-slate-800/90 bg-[#0c1322] p-4 space-y-3"
            >
              <div className="h-3 w-32 rounded bg-slate-800/80" />
              <div className="h-7 w-24 rounded bg-slate-800/60" />
              <div className="h-3 w-40 rounded bg-slate-800/40" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-80 rounded-xl border border-slate-800/90 bg-[#0c1322] p-5 space-y-3">
            <div className="h-5 w-48 rounded bg-slate-800/80" />
            <div className="h-16 rounded-lg bg-slate-800/40" />
            <div className="h-16 rounded-lg bg-slate-800/40" />
            <div className="h-16 rounded-lg bg-slate-800/40" />
          </div>
          <div className="h-80 rounded-xl border border-slate-800/90 bg-[#0c1322] p-5 space-y-3">
            <div className="h-5 w-40 rounded bg-slate-800/80" />
            <div className="h-12 rounded-lg bg-slate-800/40" />
            <div className="h-12 rounded-lg bg-slate-800/40" />
            <div className="h-12 rounded-lg bg-slate-800/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
