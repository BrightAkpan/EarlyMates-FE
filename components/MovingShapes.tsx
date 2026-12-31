import styles from './MovingShapes.module.css';

/**
 * Decoration behind the page. Put it first inside a parent with "position: relative".
 * Use "calm" when there is text directly on the background: it leaves out the shapes that make text hard to read.
 */
export function MovingShapes({ calm = false }: { calm?: boolean }) {
  return (
    <div className={styles.shapes} aria-hidden="true">
      <svg className={styles.bigCircle} viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" /></svg>
      <svg className={styles.bigSquare} viewBox="0 0 100 100"><rect width="100" height="100" rx="24" /></svg>
      <svg className={styles.quarter} viewBox="0 0 100 100"><path d="M0 100V0a100 100 0 0 1 100 100z" /></svg>
      {!calm && <svg className={styles.ring} viewBox="0 0 100 100"><circle cx="50" cy="50" r="39" /></svg>}
      {!calm && <svg className={styles.triangle} viewBox="0 0 100 100"><path d="M50 14 92 86H8z" /></svg>}
      <svg className={styles.half} viewBox="0 0 100 100"><path d="M0 75a50 50 0 0 1 100 0z" /></svg>
      <svg className={styles.pill} viewBox="0 0 100 100"><rect y="32" width="100" height="36" rx="18" /></svg>
      {!calm && <svg className={styles.moneyDot} viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" /></svg>}
      <svg className={styles.pinkSquare} viewBox="0 0 100 100"><rect width="100" height="100" rx="24" /></svg>
    </div>
  );
}
