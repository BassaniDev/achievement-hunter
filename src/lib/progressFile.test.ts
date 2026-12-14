import { describe, expect, it } from 'vitest';
import { buildProgressFile, parseProgressFile } from './progressFile';

describe('progressFile', () => {
  const progress = { a: { unlocked: true, source: 'manual' as const } };

  it('exporta e importa de volta', () => {
    const text = JSON.stringify(buildProgressFile('bg3', progress));
    expect(parseProgressFile(text, 'bg3')).toEqual(progress);
  });

  it('rejeita JSON inválido, formato desconhecido e outro jogo', () => {
    expect(() => parseProgressFile('{', 'bg3')).toThrow(/JSON válido/);
    expect(() => parseProgressFile('{"a":1}', 'bg3')).toThrow(/não é um backup/);
    const other = JSON.stringify(buildProgressFile('outro', progress));
    expect(() => parseProgressFile(other, 'bg3')).toThrow(/outro jogo/);
  });
});
