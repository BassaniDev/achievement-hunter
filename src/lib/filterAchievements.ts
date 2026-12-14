import type { Achievement, ProgressState } from '../types/game';

export type StatusFilter = 'all' | 'pending' | 'done';

export interface AchievementFilters {
  status: StatusFilter;
  /** Id da categoria, ou null para todas. */
  category: string | null;
  /** Tags selecionadas: a conquista precisa ter todas. */
  tags: string[];
  query: string;
}

export const emptyFilters: AchievementFilters = {
  status: 'all',
  category: null,
  tags: [],
  query: '',
};

/** Minúsculas e sem acentos, para a busca ignorar "é"/"e" e maiúsculas. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function isUnlocked(progress: ProgressState, id: string): boolean {
  return progress[id]?.unlocked === true;
}

function matchesQuery(a: Achievement, terms: string[]): boolean {
  if (terms.length === 0) return true;
  const haystack = normalizeText(`${a.name} ${a.nameEn} ${a.description}`);
  return terms.every((t) => haystack.includes(t));
}

export function filterAchievements(
  achievements: Achievement[],
  filters: AchievementFilters,
  progress: ProgressState,
): Achievement[] {
  const terms = normalizeText(filters.query).split(/\s+/).filter(Boolean);
  return achievements.filter((a) => {
    const unlocked = isUnlocked(progress, a.id);
    if (filters.status === 'pending' && unlocked) return false;
    if (filters.status === 'done' && !unlocked) return false;
    if (filters.category && a.category !== filters.category) return false;
    if (filters.tags.some((t) => !a.tags.includes(t))) return false;
    return matchesQuery(a, terms);
  });
}

export interface ProgressSummary {
  total: number;
  done: number;
  pending: number;
  /** Arredondado para baixo: só mostra 100% quando tudo estiver concluído. */
  percent: number;
  missablePending: number;
}

export function summarizeProgress(
  achievements: Achievement[],
  progress: ProgressState,
): ProgressSummary {
  const total = achievements.length;
  const done = achievements.filter((a) => isUnlocked(progress, a.id)).length;
  const missablePending = achievements.filter(
    (a) => a.missable && !isUnlocked(progress, a.id),
  ).length;
  return {
    total,
    done,
    pending: total - done,
    percent: total === 0 ? 0 : Math.floor((done / total) * 100),
    missablePending,
  };
}
