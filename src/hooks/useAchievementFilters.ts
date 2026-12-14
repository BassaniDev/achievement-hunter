import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { AchievementFilters, StatusFilter } from '../lib/filterAchievements';

const STATUSES: StatusFilter[] = ['all', 'pending', 'done'];

/**
 * Filtros guardados na URL (?status=pending&cat=ato1&tags=perdivel&q=...):
 * sobrevivem a um recarregamento e podem ser compartilhados por link.
 */
export function useAchievementFilters() {
  const [params, setParams] = useSearchParams();

  const filters: AchievementFilters = useMemo(() => {
    const status = params.get('status') as StatusFilter | null;
    return {
      status: status && STATUSES.includes(status) ? status : 'all',
      category: params.get('cat') || null,
      tags: (params.get('tags') ?? '').split(',').filter(Boolean),
      query: params.get('q') ?? '',
    };
  }, [params]);

  const update = useCallback(
    (patch: Partial<AchievementFilters>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const set = (key: string, value: string | null | undefined) => {
            if (value) next.set(key, value);
            else next.delete(key);
          };
          if ('status' in patch) set('status', patch.status === 'all' ? null : patch.status);
          if ('category' in patch) set('cat', patch.category);
          if ('tags' in patch) set('tags', patch.tags?.join(','));
          if ('query' in patch) set('q', patch.query);
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const toggleTag = useCallback(
    (tagId: string) => {
      const has = filters.tags.includes(tagId);
      update({ tags: has ? filters.tags.filter((t) => t !== tagId) : [...filters.tags, tagId] });
    },
    [filters.tags, update],
  );

  const clear = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const isActive =
    filters.status !== 'all' || !!filters.category || filters.tags.length > 0 || !!filters.query;

  return { filters, update, toggleTag, clear, isActive };
}
