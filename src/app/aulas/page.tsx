"use client";

import React, { Suspense } from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { AulasClient } from "@/components/AulasClient";

export default function AulasPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => (
        <Suspense
          fallback={
            <div className="p-6 text-xs text-slate-400">Carregando aulas e fórmulas...</div>
          }
        >
          <AulasClient snapshot={snapshot} />
        </Suspense>
      )}
    </AuthenticatedShell>
  );
}
