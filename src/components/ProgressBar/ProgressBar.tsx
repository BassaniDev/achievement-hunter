import styles from './ProgressBar.module.css';

interface Props {
  /** 0 a 100. */
  value: number;
  size?: 'sm' | 'lg';
  label: string;
}

export function ProgressBar({ value, size = 'sm', label }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`${styles.track} ${styles[size]}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <div
        className={`${styles.fill} ${clamped === 100 ? styles.complete : ''}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
