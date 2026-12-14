import type { AchievementProgress, ProgressState } from '../../types/game';
import type { ProgressRepository } from './ProgressRepository';

export const STORAGE_PREFIX = 'ach-tracker:v1:progress:';

export function storageKey(gameId: string): string {
  return `${STORAGE_PREFIX}${gameId}`;
}

function isProgressEntry(value: unknown): value is AchievementProgress {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.unlocked === 'boolean' &&
    (v.source === 'manual' || v.source === 'steam') &&
    (v.unlockedAt === undefined || typeof v.unlockedAt === 'string')
  );
}

/** Valida e limpa um objeto desconhecido (localStorage ou arquivo importado). */
export function sanitizeProgress(raw: unknown): ProgressState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: ProgressState = {};
  for (const [id, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (isProgressEntry(entry)) out[id] = entry;
  }
  return out;
}

export class LocalStorageProgressRepository implements ProgressRepository {
  constructor(private readonly storage: Storage = window.localStorage) {}

  async load(gameId: string): Promise<ProgressState> {
    const raw = this.storage.getItem(storageKey(gameId));
    if (!raw) return {};
    try {
      return sanitizeProgress(JSON.parse(raw));
    } catch {
      // JSON corrompido: começa do zero em vez de quebrar a página.
      return {};
    }
  }

  async save(gameId: string, state: ProgressState): Promise<void> {
    this.storage.setItem(storageKey(gameId), JSON.stringify(state));
  }

  async clear(gameId: string): Promise<void> {
    this.storage.removeItem(storageKey(gameId));
  }
}
