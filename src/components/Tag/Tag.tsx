import type { TagTone } from '../../types/game';
import styles from './Tag.module.css';

interface Props {
  label: string;
  tone?: TagTone;
  title?: string;
}

export function Tag({ label, tone = 'neutral', title }: Props) {
  return (
    <span className={`${styles.tag} ${styles[tone]}`} title={title}>
      {label}
    </span>
  );
}
