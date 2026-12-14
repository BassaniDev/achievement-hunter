import { memo, useId } from 'react';
import type { Achievement, Difficulty, TagDef, TagTone } from '../../types/game';
import { Tag } from '../Tag/Tag';
import styles from './AchievementCard.module.css';

const DIFFICULTY: Record<Difficulty, { label: string; tone: TagTone }> = {
  facil: { label: 'Fácil', tone: 'neutral' },
  media: { label: 'Média', tone: 'info' },
  dificil: { label: 'Difícil', tone: 'warning' },
};

interface Props {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
  categoryLabel?: string;
  tagDefs: Map<string, TagDef>;
  expanded: boolean;
  hideSpoilers: boolean;
  onToggleExpanded: (id: string) => void;
  onToggleUnlocked: (id: string, unlocked: boolean) => void;
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });

function AchievementCardBase({
  achievement: a,
  unlocked,
  unlockedAt,
  categoryLabel,
  tagDefs,
  expanded,
  hideSpoilers,
  onToggleExpanded,
  onToggleUnlocked,
}: Props) {
  const panelId = useId();
  const checkboxId = useId();
  const spoiler = hideSpoilers && a.hidden && !unlocked;
  const difficulty = DIFFICULTY[a.difficulty];
  const icon = unlocked ? a.icon : (a.iconLocked ?? a.icon);

  return (
    <article
      className={`${styles.card} ${unlocked ? styles.done : ''} ${a.missable && !unlocked ? styles.missable : ''}`}
      aria-labelledby={`${checkboxId}-title`}
    >
      <div className={styles.main}>
        <div className={styles.iconWrap}>
          {icon ? (
            <img className={styles.icon} src={icon} alt="" loading="lazy" width={64} height={64} />
          ) : (
            <div className={styles.iconFallback} aria-hidden="true">
              ★
            </div>
          )}
          {unlocked && (
            <span className={styles.checkBadge} aria-hidden="true">
              ✓
            </span>
          )}
        </div>

        <div className={styles.body}>
          <h3 className={styles.title} id={`${checkboxId}-title`}>
            {a.name} <span className={styles.titleEn}>({a.nameEn})</span>
          </h3>
          <p className={`${styles.description} ${spoiler ? styles.blurred : ''}`}>
            {spoiler ? 'Conquista oculta: desative "Esconder spoilers" para ver.' : a.description}
          </p>
          <div className={styles.tags}>
            {categoryLabel && <Tag label={categoryLabel} tone="neutral" />}
            <Tag label={difficulty.label} tone={difficulty.tone} title="Dificuldade" />
            {a.tags.map((id) => {
              const def = tagDefs.get(id);
              return def ? (
                <Tag key={id} label={def.label} tone={def.tone} title={def.description} />
              ) : null;
            })}
            {a.hidden && <Tag label="Oculta" tone="neutral" title="Conquista oculta na Steam" />}
          </div>
        </div>

        <label className={styles.check} htmlFor={checkboxId}>
          <input
            id={checkboxId}
            type="checkbox"
            checked={unlocked}
            onChange={(e) => onToggleUnlocked(a.id, e.target.checked)}
          />
          <span className={styles.checkBox} aria-hidden="true" />
          <span className={styles.checkText}>
            {unlocked ? 'Concluída' : 'Pendente'}
            <span className="sr-only">: {a.name}</span>
          </span>
          {unlocked && unlockedAt && (
            <span className={styles.date}>{dateFormat.format(new Date(unlockedAt))}</span>
          )}
        </label>
      </div>

      <button
        type="button"
        className={styles.accordionToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => onToggleExpanded(a.id)}
      >
        <span>Como desbloquear</span>
        <span className={styles.chevron} aria-hidden="true">
          ▾
        </span>
      </button>
      <div
        id={panelId}
        className={`${styles.panel} ${expanded ? styles.panelOpen : ''}`}
        role="region"
        aria-label={`Passo a passo: ${a.name}`}
        hidden={!expanded}
      >
        <div className={`${styles.panelInner} ${spoiler ? styles.blurred : ''}`}>
          <ol className={styles.steps}>
            {a.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          {a.tips && (
            <p className={styles.tip}>
              <strong>Dica:</strong> {a.tips}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export const AchievementCard = memo(AchievementCardBase);
