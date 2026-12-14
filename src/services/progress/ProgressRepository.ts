import type { ProgressState } from '../../types/game';

/**
 * Contrato de persistência do progresso.
 * Hoje: LocalStorageProgressRepository. Depois: um ApiProgressRepository que fala com
 * um backend (banco de dados), sem mudar nenhum componente.
 * Os métodos são assíncronos de propósito, para encaixar uma implementação remota.
 */
export interface ProgressRepository {
  load(gameId: string): Promise<ProgressState>;
  save(gameId: string, state: ProgressState): Promise<void>;
  clear(gameId: string): Promise<void>;
}
