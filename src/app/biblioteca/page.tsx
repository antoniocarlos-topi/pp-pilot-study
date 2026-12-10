"use client";

import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { LibraryClient } from "@/components/LibraryClient";

export default function BibliotecaPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <LibraryClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
