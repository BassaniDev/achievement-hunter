import { useRef } from 'react';
import type { Game } from '../../types/game';
import type { ProgressSummary } from '../../lib/filterAchievements';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import styles from './GameHeader.module.css';

interface Props {
  game: Game;
  summary: ProgressSummary;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  notice?: { kind: 'ok' | 'error'; text: string } | null;
}

export function GameHeader({ game, summary, onExport, onImport, onReset, notice }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <section
      className={styles.hero}
      style={game.background ? { backgroundImage: `url(${game.background})` } : undefined}
    >
      <div className={styles.overlay} />
      <div className={`container ${styles.inner}`}>
        {game.cover && (
          <img className={styles.cover} src={game.cover} alt={`Capa de ${game.name}`} />
        )}
        <div className={styles.info}>
          <p className={styles.kicker}>Guia de conquistas · 100%</p>
          <h1 className={styles.title}>{game.name}</h1>

          <div className={styles.progressRow}>
            <p className={styles.progressText}>
              <strong>
                {summary.done}/{summary.total}
              </strong>{' '}
              concluídas — <strong className={styles.percent}>{summary.percent}%</strong>
            </p>
            {summary.done === summary.total && summary.total > 0 && (
              <span className={styles.platinum}>🏆 100% conquistado!</span>
            )}
          </div>
          <ProgressBar value={summary.percent} size="lg" label="Progresso geral" />

          <ul className={styles.stats}>
            <li>
              <span>{summary.pending}</span> faltando
            </li>
            <li className={summary.missablePending > 0 ? styles.alert : undefined}>
              <span>{summary.missablePending}</span> perdíveis pendentes
            </li>
            <li>
              <a
                href={`https://steamcommunity.com/stats/${game.steamAppId}/achievements`}
                target="_blank"
                rel="noreferrer"
              >
                Ver na Steam ↗
              </a>
            </li>
          </ul>

          <div className={styles.actions}>
            <button type="button" onClick={onExport}>
              Exportar progresso
            </button>
            <button type="button" onClick={() => fileInput.current?.click()}>
              Importar
            </button>
            <button type="button" className={styles.danger} onClick={onReset}>
              Reiniciar
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file);
                e.target.value = '';
              }}
            />
          </div>
          {notice && (
            <p
              className={`${styles.notice} ${notice.kind === 'error' ? styles.noticeError : ''}`}
              role="status"
            >
              {notice.text}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
