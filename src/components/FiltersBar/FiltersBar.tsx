import type { Game } from '../../types/game';
import type { AchievementFilters, StatusFilter } from '../../lib/filterAchievements';
import styles from './FiltersBar.module.css';

export interface CategoryCount {
  done: number;
  total: number;
}

interface Props {
  game: Game;
  filters: AchievementFilters;
  onChange: (patch: Partial<AchievementFilters>) => void;
  onToggleTag: (tagId: string) => void;
  onClear: () => void;
  isActive: boolean;
  statusCounts: Record<StatusFilter, number>;
  categoryCounts: Record<string, CategoryCount>;
  resultCount: number;
  hideSpoilers: boolean;
  onHideSpoilersChange: (value: boolean) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Faltantes' },
  { id: 'done', label: 'Concluídas' },
];

export function FiltersBar({
  game,
  filters,
  onChange,
  onToggleTag,
  onClear,
  isActive,
  statusCounts,
  categoryCounts,
  resultCount,
  hideSpoilers,
  onHideSpoilersChange,
  onExpandAll,
  onCollapseAll,
}: Props) {
  return (
    <div className={styles.bar}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.topRow}>
          <div className={styles.search}>
            <span className={styles.searchIcon} aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              placeholder="Buscar conquista (nome em PT ou EN, descrição)…"
              value={filters.query}
              onChange={(e) => onChange({ query: e.target.value })}
              aria-label="Buscar conquista"
            />
          </div>

          <div className={styles.segmented} role="radiogroup" aria-label="Filtrar por status">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={filters.status === opt.id}
                className={filters.status === opt.id ? styles.segActive : undefined}
                onClick={() => onChange({ status: opt.id })}
              >
                {opt.label} <span className={styles.count}>{statusCounts[opt.id]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.chipsRow} role="group" aria-label="Filtrar por ato ou categoria">
          <span className={styles.rowLabel}>Ato / Categoria</span>
          <button
            type="button"
            className={`${styles.chip} ${!filters.category ? styles.chipActive : ''}`}
            aria-pressed={!filters.category}
            onClick={() => onChange({ category: null })}
          >
            Todas
          </button>
          {game.categories.map((c) => {
            const count = categoryCounts[c.id] ?? { done: 0, total: 0 };
            const active = filters.category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                title={c.description}
                className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                aria-pressed={active}
                onClick={() => onChange({ category: active ? null : c.id })}
              >
                {c.label}{' '}
                <span className={styles.count}>
                  {count.done}/{count.total}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.chipsRow} role="group" aria-label="Filtrar por alerta">
          <span className={styles.rowLabel}>Alertas</span>
          {game.tags.map((t) => {
            const active = filters.tags.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                title={t.description}
                className={`${styles.chip} ${styles[`tone_${t.tone}`]} ${active ? styles.chipActive : ''}`}
                aria-pressed={active}
                onClick={() => onToggleTag(t.id)}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className={styles.metaRow}>
          <p className={styles.results} aria-live="polite">
            {resultCount} {resultCount === 1 ? 'conquista' : 'conquistas'}
            {isActive && (
              <button type="button" className={styles.link} onClick={onClear}>
                Limpar filtros
              </button>
            )}
          </p>
          <div className={styles.tools}>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={hideSpoilers}
                onChange={(e) => onHideSpoilersChange(e.target.checked)}
              />
              Esconder spoilers
            </label>
            <button type="button" className={styles.link} onClick={onExpandAll}>
              Expandir guias
            </button>
            <button type="button" className={styles.link} onClick={onCollapseAll}>
              Recolher guias
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
