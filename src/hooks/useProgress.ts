import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ProgressRepositoryContext } from '../context/ProgressContext';
import type { ProgressState } from '../types/game';

export interface UseProgress {
  progress: ProgressState;
  loading: boolean;
  setUnlocked: (achievementId: string, unlocked: boolean) => void;
  replaceAll: (state: ProgressState) => void;
  reset: () => void;
}

export function useProgress(gameId: string): UseProgress {
  const repo = useContext(ProgressRepositoryContext);
  if (!repo) throw new Error('useProgress precisa estar dentro de <ProgressProvider>.');

  const [progress, setProgress] = useState<ProgressState>({});
  const [loadedGameId, setLoadedGameId] = useState<string | null>(null);
  // Cópia síncrona do estado mais recente, para cliques rápidos não perderem mudanças.
  const latest = useRef<ProgressState>({});

  useEffect(() => {
    let cancelled = false;
    repo.load(gameId).then((state) => {
      if (cancelled) return;
      latest.current = state;
      setProgress(state);
      setLoadedGameId(gameId);
    });
    return () => {
      cancelled = true;
    };
  }, [repo, gameId]);

  const loading = loadedGameId !== gameId;

  // Atualiza e persiste. Ignora mudanças antes do carregamento terminar,
  // para nunca sobrescrever o progresso salvo com um estado vazio.
  const commit = useCallback(
    (updater: (prev: ProgressState) => ProgressState) => {
      if (loading) return;
      const next = updater(latest.current);
      latest.current = next;
      setProgress(next);
      void repo.save(gameId, next);
    },
    [repo, gameId, loading],
  );

  const setUnlocked = useCallback(
    (achievementId: string, unlocked: boolean) =>
      commit((prev) => {
        const next = { ...prev };
        if (unlocked) {
          next[achievementId] = {
            unlocked: true,
            unlockedAt: new Date().toISOString(),
            source: 'manual',
          };
        } else {
          delete next[achievementId];
        }
        return next;
      }),
    [commit],
  );

  const replaceAll = useCallback((state: ProgressState) => commit(() => state), [commit]);

  const reset = useCallback(() => commit(() => ({})), [commit]);

  return { progress, loading, setUnlocked, replaceAll, reset };
}
