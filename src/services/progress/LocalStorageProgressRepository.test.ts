import { describe, expect, it } from 'vitest';
import {
  LocalStorageProgressRepository,
  sanitizeProgress,
  storageKey,
} from './LocalStorageProgressRepository';

describe('LocalStorageProgressRepository', () => {
  const repo = new LocalStorageProgressRepository(window.localStorage);

  it('usa uma chave versionada por jogo', () => {
    expect(storageKey('bg3')).toBe('ach-tracker:v1:progress:bg3');
  });

  it('salva e carrega', async () => {
    const state = { a: { unlocked: true, unlockedAt: '2026-01-01T00:00:00.000Z', source: 'manual' as const } };
    await repo.save('bg3', state);
    expect(await repo.load('bg3')).toEqual(state);
    expect(await repo.load('outro-jogo')).toEqual({});
  });

  it('retorna vazio quando o JSON está corrompido', async () => {
    window.localStorage.setItem(storageKey('bg3'), '{não é json');
    expect(await repo.load('bg3')).toEqual({});
  });

  it('limpa o progresso', async () => {
    await repo.save('bg3', { a: { unlocked: true, source: 'manual' } });
    await repo.clear('bg3');
    expect(window.localStorage.getItem(storageKey('bg3'))).toBeNull();
  });
});

describe('sanitizeProgress', () => {
  it('descarta entradas inválidas', () => {
    expect(
      sanitizeProgress({
        ok: { unlocked: true, source: 'steam' },
        semSource: { unlocked: true },
        tipoErrado: { unlocked: 'sim', source: 'manual' },
        nulo: null,
      }),
    ).toEqual({ ok: { unlocked: true, source: 'steam' } });
    expect(sanitizeProgress([1, 2])).toEqual({});
    expect(sanitizeProgress('x')).toEqual({});
  });
});
