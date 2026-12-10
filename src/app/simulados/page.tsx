"use client";

import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { SimuladosClient } from "@/components/SimuladosClient";

export default function SimuladosPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <SimuladosClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
