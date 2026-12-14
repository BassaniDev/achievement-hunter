import type { ProgressState } from '../types/game';
import { sanitizeProgress } from '../services/progress/LocalStorageProgressRepository';

const FORMAT = 'ach-tracker-progress';

export interface ProgressFile {
  format: typeof FORMAT;
  version: 1;
  gameId: string;
  exportedAt: string;
  progress: ProgressState;
}

export function buildProgressFile(gameId: string, progress: ProgressState): ProgressFile {
  return { format: FORMAT, version: 1, gameId, exportedAt: new Date().toISOString(), progress };
}

/** Lê um backup exportado. Lança um Error com mensagem amigável se o arquivo não servir. */
export function parseProgressFile(text: string, expectedGameId: string): ProgressState {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  const file = data as Partial<ProgressFile>;
  if (!file || file.format !== FORMAT) {
    throw new Error('Este arquivo não é um backup de progresso desta aplicação.');
  }
  if (file.gameId !== expectedGameId) {
    throw new Error(`Este backup é de outro jogo (${String(file.gameId)}).`);
  }
  return sanitizeProgress(file.progress);
}
