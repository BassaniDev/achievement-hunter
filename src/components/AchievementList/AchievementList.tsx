import type { Achievement, Game, ProgressState } from '../../types/game';
import { AchievementCard } from '../AchievementCard/AchievementCard';
import styles from './AchievementList.module.css';

interface Props {
  game: Game;
  achievements: Achievement[];
  progress: ProgressState;
  expandedIds: Set<string>;
  hideSpoilers: boolean;
  onToggleExpanded: (id: string) => void;
  onToggleUnlocked: (id: string, unlocked: boolean) => void;
  onClearFilters: () => void;
}

export function AchievementList({
  game,
  achievements,
  progress,
  expandedIds,
  hideSpoilers,
  onToggleExpanded,
  onToggleUnlocked,
  onClearFilters,
}: Props) {
  const tagDefs = new Map(game.tags.map((t) => [t.id, t]));
  const categoryLabels = new Map(game.categories.map((c) => [c.id, c.label]));

  if (achievements.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Nenhuma conquista encontrada</p>
        <p>Tente outra busca ou limpe os filtros.</p>
        <button type="button" onClick={onClearFilters}>
          Limpar filtros
        </button>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {achievements.map((a) => (
        <li key={a.id}>
          <AchievementCard
            achievement={a}
            unlocked={progress[a.id]?.unlocked === true}
            unlockedAt={progress[a.id]?.unlockedAt}
            categoryLabel={categoryLabels.get(a.category)}
            tagDefs={tagDefs}
            expanded={expandedIds.has(a.id)}
            hideSpoilers={hideSpoilers}
            onToggleExpanded={onToggleExpanded}
            onToggleUnlocked={onToggleUnlocked}
          />
        </li>
      ))}
    </ul>
  );
}
