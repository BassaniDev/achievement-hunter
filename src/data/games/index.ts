import type { Game } from '../../types/game';
import { bg3 } from './bg3/game';

/**
 * Registro de jogos. Para adicionar um jogo:
 * 1. crie `src/data/games/<id>/game.ts` + `achievements.json`;
 * 2. importe e inclua o jogo neste array.
 */
export const games: Game[] = [bg3];

export const defaultGameId = games[0].id;

export function getGame(id: string | undefined): Game | undefined {
  return games.find((g) => g.id === id);
}
