"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getSupabaseEnvStatus } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { subscribeWorkspaceRefresh } from "@/lib/workspace-sync";
import { fetchWorkspaceSnapshot, type WorkspaceSnapshot } from "@/services/workspace-data";

export type WorkspaceStatus =
  | "loading"
  | "ready"
  | "unauthenticated"
  | "unconfigured"
  | "error";

interface WorkspaceContextValue {
  status: WorkspaceStatus;
  snapshot: WorkspaceSnapshot | null;
  error: string | null;
  refreshWorkspace: (options?: { silent?: boolean }) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<WorkspaceStatus>("loading");
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);
  const inflightRef = useRef<Promise<void> | null>(null);
  const pendingRefreshRef = useRef(false);

  const loadWorkspace = useCallback(async (options?: { silent?: boolean }) => {
    if (inflightRef.current) {
      pendingRefreshRef.current = true;
      return inflightRef.current;
    }

    const run = (async () => {
      await Promise.resolve();
      const env = getSupabaseEnvStatus();
      if (!env.configured) {
        activeUserIdRef.current = null;
        setSnapshot(null);
        setError(null);
        setStatus("unconfigured");
        return;
      }

      if (!options?.silent && !activeUserIdRef.current) {
        setStatus("loading");
      }
      try {
        do {
          pendingRefreshRef.current = false;
          const supabase = createSupabaseBrowserClient();
          const data = await fetchWorkspaceSnapshot(supabase);
          if (!data) {
            activeUserIdRef.current = null;
            setSnapshot(null);
            setError(null);
            setStatus("unauthenticated");
            break;
          }
          activeUserIdRef.current = data.userId;
          setSnapshot(data);
          setError(null);
          setStatus("ready");
        } while (pendingRefreshRef.current);
      } catch (e) {
        const msg =
          e instanceof Error ? e.message : "Erro ao carregar dados do estudante.";
        setError(msg);
        if (!activeUserIdRef.current) {
          setStatus("error");
        }
      }
    })().finally(() => {
      inflightRef.current = null;
    });

    inflightRef.current = run;
    return run;
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void loadWorkspace({ silent: true });
    }, 0);

    const unsubscribeSync = subscribeWorkspaceRefresh(() => {
      void loadWorkspace({ silent: true });
    });

    const env = getSupabaseEnvStatus();
    if (!env.configured) {
      return () => {
        clearTimeout(initialTimer);
        unsubscribeSync();
      };
    }

    const supabase = createSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") {
        return;
      }
      if (event === "SIGNED_OUT" || !session?.user) {
        activeUserIdRef.current = null;
        setSnapshot(null);
        setError(null);
        setStatus("unauthenticated");
        return;
      }
      if (
        event === "SIGNED_IN" ||
        event === "USER_UPDATED" ||
        session.user.id !== activeUserIdRef.current
      ) {
        void loadWorkspace({ silent: session.user.id === activeUserIdRef.current });
      }
    });

    return () => {
      clearTimeout(initialTimer);
      unsubscribeSync();
      subscription.unsubscribe();
    };
  }, [loadWorkspace]);

  return (
    <WorkspaceContext.Provider
      value={{
        status,
        snapshot,
        error,
        refreshWorkspace: loadWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace deve ser usado dentro de WorkspaceProvider.");
  }
  return ctx;
}
