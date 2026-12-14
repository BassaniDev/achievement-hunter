import { Link, useNavigate } from 'react-router-dom';
import type { Game } from '../../types/game';
import styles from './AppHeader.module.css';

interface Props {
  games: Game[];
  currentGameId?: string;
}

export function AppHeader({ games, currentGameId }: Props) {
  const navigate = useNavigate();
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link className={styles.brand} to="/">
          <span className={styles.logo} aria-hidden="true">
            🏆
          </span>
          <span>
            Achievement <strong>Hunter</strong>
          </span>
        </Link>
        <label className={styles.picker}>
          <span className={styles.pickerLabel}>Jogo</span>
          <select
            value={currentGameId}
            onChange={(e) => navigate(`/${e.target.value}`)}
            aria-label="Selecionar jogo"
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
}
