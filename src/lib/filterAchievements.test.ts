import { describe, expect, it } from 'vitest';
import type { Achievement, ProgressState } from '../types/game';
import {
  emptyFilters,
  filterAchievements,
  normalizeText,
  summarizeProgress,
} from './filterAchievements';

const make = (over: Partial<Achievement>): Achievement => ({
  id: 'x',
  name: 'Nome',
  nameEn: 'Name',
  description: 'Descrição',
  category: 'ato1',
  tags: [],
  difficulty: 'facil',
  missable: false,
  steps: ['passo'],
  ...over,
});

const list: Achievement[] = [
  make({ id: 'a', name: 'Descida de Avernus', nameEn: 'Descent From Avernus', category: 'ato1' }),
  make({ id: 'b', name: 'Ponta de lança', nameEn: 'Foehammer', description: 'Complete o jogo no modo honra.', category: 'dificuldade', tags: ['modo-honra'] }),
  make({ id: 'c', name: 'Controle de Pragas', nameEn: 'Pest Control', category: 'ato1', tags: ['perdivel'], missable: true }),
];
const progress: ProgressState = { a: { unlocked: true, source: 'manual' } };

const ids = (r: Achievement[]) => r.map((a) => a.id);

describe('normalizeText', () => {
  it('remove acentos e maiúsculas', () => {
    expect(normalizeText('  Ponta de LANÇA é ')).toBe('ponta de lanca e');
  });
});

describe('filterAchievements', () => {
  it('sem filtros retorna tudo', () => {
    expect(ids(filterAchievements(list, emptyFilters, progress))).toEqual(['a', 'b', 'c']);
  });

  it('filtra por status', () => {
    expect(ids(filterAchievements(list, { ...emptyFilters, status: 'pending' }, progress))).toEqual(['b', 'c']);
    expect(ids(filterAchievements(list, { ...emptyFilters, status: 'done' }, progress))).toEqual(['a']);
  });

  it('filtra por categoria', () => {
    expect(ids(filterAchievements(list, { ...emptyFilters, category: 'ato1' }, progress))).toEqual(['a', 'c']);
  });

  it('exige todas as tags selecionadas', () => {
    expect(ids(filterAchievements(list, { ...emptyFilters, tags: ['perdivel'] }, progress))).toEqual(['c']);
    expect(ids(filterAchievements(list, { ...emptyFilters, tags: ['perdivel', 'modo-honra'] }, progress))).toEqual([]);
  });

  it('busca em nome PT, nome EN e descrição, sem acento', () => {
    expect(ids(filterAchievements(list, { ...emptyFilters, query: 'avernus' }, progress))).toEqual(['a']);
    expect(ids(filterAchievements(list, { ...emptyFilters, query: 'foehammer' }, progress))).toEqual(['b']);
    expect(ids(filterAchievements(list, { ...emptyFilters, query: 'lanca' }, progress))).toEqual(['b']);
    expect(ids(filterAchievements(list, { ...emptyFilters, query: 'HONRA' }, progress))).toEqual(['b']);
  });

  it('combina filtros', () => {
    const r = filterAchievements(list, { status: 'pending', category: 'ato1', tags: [], query: 'pragas' }, progress);
    expect(ids(r)).toEqual(['c']);
  });
});

describe('summarizeProgress', () => {
  it('calcula totais e porcentagem arredondada para baixo', () => {
    expect(summarizeProgress(list, progress)).toEqual({
      total: 3,
      done: 1,
      pending: 2,
      percent: 33,
      missablePending: 1,
    });
  });

  it('lida com lista vazia', () => {
    expect(summarizeProgress([], {}).percent).toBe(0);
  });
});
