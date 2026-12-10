type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * Registra assinantes interessados em recarregar o snapshot após mutações no cliente.
 */
export function subscribeWorkspaceRefresh(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Notifica o WorkspaceProvider para buscar os dados atualizados do Supabase.
 */
export function notifyWorkspaceRefresh(): void {
  listeners.forEach((listener) => {
    listener();
  });
}
