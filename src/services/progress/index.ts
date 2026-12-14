import { LocalStorageProgressRepository } from './LocalStorageProgressRepository';
import type { ProgressRepository } from './ProgressRepository';

export type { ProgressRepository } from './ProgressRepository';

/**
 * Ponto único de escolha do backend de progresso.
 * Para usar um banco de dados, crie um ApiProgressRepository e retorne-o aqui
 * (ex.: quando `import.meta.env.VITE_API_URL` estiver definido).
 */
export function createProgressRepository(): ProgressRepository {
  return new LocalStorageProgressRepository();
}
