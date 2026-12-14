import type { Game, ProgressState } from '../../types/game';

/**
 * Contrato da futura sincronização com a Steam (ainda sem implementação).
 *
 * A Steam Web API (ISteamUserStats/GetPlayerAchievements) exige chave de API e bloqueia
 * chamadas do navegador por CORS, então a implementação real deve chamar um backend
 * próprio, que guarda a chave e consulta a Steam.
 */
export interface SteamUnlock {
  /** `apiname` da Steam, que corresponde a `Achievement.steamApiName`. */
  apiName: string;
  /** ISO 8601. */
  unlockedAt?: string;
}

export interface SteamSyncProvider {
  fetchUnlocked(steamId: string, appId: number): Promise<SteamUnlock[]>;
}

/**
 * Mescla os desbloqueios vindos da Steam no progresso local.
 * Regra: a Steam só adiciona desbloqueios e nunca desmarca o que o usuário marcou.
 */
export function mergeSteamUnlocks(
  game: Game,
  current: ProgressState,
  unlocks: SteamUnlock[],
): ProgressState {
  const byApiName = new Map(
    game.achievements
      .filter((a) => a.steamApiName)
      .map((a) => [a.steamApiName as string, a.id]),
  );
  const next: ProgressState = { ...current };
  for (const u of unlocks) {
    const id = byApiName.get(u.apiName);
    if (!id || next[id]?.unlocked) continue;
    next[id] = { unlocked: true, unlockedAt: u.unlockedAt, source: 'steam' };
  }
  return next;
}
