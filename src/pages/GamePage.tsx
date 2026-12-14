import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import type { Game, ProgressState } from '../types/game';
import { AchievementList } from '../components/AchievementList/AchievementList';
import { FiltersBar, type CategoryCount } from '../components/FiltersBar/FiltersBar';
import { GameHeader } from '../components/GameHeader/GameHeader';
import { useAchievementFilters } from '../hooks/useAchievementFilters';
import { useLocalPreference } from '../hooks/useLocalPreference';
import { useProgress } from '../hooks/useProgress';
import {
  filterAchievements,
  isUnlocked,
  summarizeProgress,
  type StatusFilter,
} from '../lib/filterAchievements';
import { buildProgressFile, parseProgressFile } from '../lib/progressFile';
import styles from './GamePage.module.css';

type Notice = { kind: 'ok' | 'error'; text: string } | null;

function countByCategory(game: Game, progress: ProgressState): Record<string, CategoryCount> {
  const counts: Record<string, CategoryCount> = {};
  for (const a of game.achievements) {
    const c = (counts[a.category] ??= { done: 0, total: 0 });
    c.total += 1;
    if (isUnlocked(progress, a.id)) c.done += 1;
  }
  return counts;
}

export function GamePage({ game }: { game: Game }) {
  const { progress, loading, setUnlocked, replaceAll, reset } = useProgress(game.id);
  const { filters, update, toggleTag, clear, isActive } = useAchievementFilters();
  const [hideSpoilers, setHideSpoilers] = useLocalPreference('hideSpoilers', false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [notice, setNotice] = useState<Notice>(null);

  const summary = useMemo(() => summarizeProgress(game.achievements, progress), [game, progress]);
  const visible = useMemo(
    () => filterAchievements(game.achievements, filters, progress),
    [game, filters, progress],
  );
  const categoryCounts = useMemo(() => countByCategory(game, progress), [game, progress]);
  const statusCounts: Record<StatusFilter, number> = {
    all: summary.total,
    pending: summary.pending,
    done: summary.done,
  };

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleExport = () => {
    const file = buildProgressFile(game.id, progress);
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `progresso-${game.id}-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice({ kind: 'ok', text: 'Backup exportado.' });
  };

  const handleImport = async (file: File) => {
    try {
      const imported = parseProgressFile(await file.text(), game.id);
      replaceAll(imported);
      const count = Object.values(imported).filter((p) => p.unlocked).length;
      setNotice({ kind: 'ok', text: `Progresso importado: ${count} conquistas concluídas.` });
    } catch (err) {
      setNotice({ kind: 'error', text: (err as Error).message });
    }
  };

  const handleReset = () => {
    if (window.confirm(`Desmarcar todas as conquistas de ${game.name}? Isso não pode ser desfeito.`)) {
      reset();
      setNotice({ kind: 'ok', text: 'Progresso reiniciado.' });
    }
  };

  const themeVars = {
    '--accent': game.theme.accent,
    '--accent-soft': game.theme.accentSoft ?? game.theme.accent,
  } as CSSProperties;

  return (
    <div style={themeVars} className={styles.page}>
      <GameHeader
        game={game}
        summary={summary}
        onExport={handleExport}
        onImport={handleImport}
        onReset={handleReset}
        notice={notice}
      />
      <FiltersBar
        game={game}
        filters={filters}
        onChange={update}
        onToggleTag={toggleTag}
        onClear={clear}
        isActive={isActive}
        statusCounts={statusCounts}
        categoryCounts={categoryCounts}
        resultCount={visible.length}
        hideSpoilers={hideSpoilers}
        onHideSpoilersChange={setHideSpoilers}
        onExpandAll={() => setExpandedIds(new Set(visible.map((a) => a.id)))}
        onCollapseAll={() => setExpandedIds(new Set())}
      />
      <main className={`container ${styles.main}`} aria-busy={loading}>
        {loading ? (
          <p className={styles.loading}>Carregando progresso…</p>
        ) : (
          <AchievementList
            game={game}
            achievements={visible}
            progress={progress}
            expandedIds={expandedIds}
            hideSpoilers={hideSpoilers}
            onToggleExpanded={toggleExpanded}
            onToggleUnlocked={setUnlocked}
            onClearFilters={clear}
          />
        )}
      </main>
      <footer className={`container ${styles.footer}`}>
        Nomes, descrições e ícones oficiais da Steam. Os guias são resumos e podem variar conforme a
        versão do jogo. Achievement Hunter não tem vínculo com a Valve nem com a Larian Studios.
      </footer>
    </div>
  );
}
