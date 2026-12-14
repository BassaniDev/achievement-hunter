import { describe, expect, it } from 'vitest';
import { bg3 } from '../../data/games/bg3/game';
import { mergeSteamUnlocks } from './SteamSyncProvider';

describe('mergeSteamUnlocks', () => {
  it('marca pelo apiName e preserva o que já estava marcado', () => {
    const current = { 'foehammer': { unlocked: true, source: 'manual' as const } };
    const next = mergeSteamUnlocks(bg3, current, [
      { apiName: 'BG3_Quest01', unlockedAt: '2026-01-01T00:00:00.000Z' },
      { apiName: 'BG3_Quest54' },
      { apiName: 'NAO_EXISTE' },
    ]);
    expect(next['descent-from-avernus']).toEqual({
      unlocked: true,
      unlockedAt: '2026-01-01T00:00:00.000Z',
      source: 'steam',
    });
    expect(next['foehammer'].source).toBe('manual');
    expect(Object.keys(next)).toHaveLength(2);
  });
});
