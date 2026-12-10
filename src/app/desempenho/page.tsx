"use client";

import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { PerformanceClient } from "@/components/PerformanceClient";

export default function DesempenhoPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <PerformanceClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
