import { describe, expect, it } from 'vitest';
import { games } from '.';

describe.each(games.map((g) => [g.id, g] as const))('dados do jogo %s', (_id, game) => {
  const categoryIds = new Set(game.categories.map((c) => c.id));
  const tagIds = new Set(game.tags.map((t) => t.id));

  it('tem ids únicos', () => {
    const ids = game.achievements.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    const apiNames = game.achievements.map((a) => a.steamApiName).filter(Boolean);
    expect(new Set(apiNames).size).toBe(apiNames.length);
  });

  it('só usa categorias e tags declaradas', () => {
    for (const a of game.achievements) {
      expect(categoryIds, `${a.id}: categoria ${a.category}`).toContain(a.category);
      for (const t of a.tags) expect(tagIds, `${a.id}: tag ${t}`).toContain(t);
    }
  });

  it('toda conquista tem nome, descrição e passo a passo', () => {
    for (const a of game.achievements) {
      expect(a.name.trim(), a.id).not.toBe('');
      expect(a.nameEn.trim(), a.id).not.toBe('');
      expect(a.description.trim(), a.id).not.toBe('');
      expect(a.steps.length, a.id).toBeGreaterThan(0);
    }
  });

  it('perdível <=> tag "perdivel" (quando o jogo define essa tag)', () => {
    if (!tagIds.has('perdivel')) return;
    for (const a of game.achievements) {
      expect(a.tags.includes('perdivel'), a.id).toBe(a.missable);
    }
  });
});

describe('Baldur\'s Gate 3', () => {
  it('tem as 54 conquistas da Steam', () => {
    expect(games.find((g) => g.id === 'bg3')?.achievements).toHaveLength(54);
  });
});
