import Link from 'next/link';
import styles from './ModeSwitch.module.css';

const pages = { Tester: '/tester', Publisher: '/dashboard' };

/** For people with "Both": goes from the tester pages to the publisher pages and back. */
export function ModeSwitch({ mode }: { mode: keyof typeof pages }) {
  return (
    <span className={styles.switch} role="group" aria-label="Use EarlyMates as">
      {(['Tester', 'Publisher'] as const).map((name) => (
        <Link key={name} href={pages[name]} aria-current={name === mode ? 'true' : undefined}>{name}</Link>
      ))}
    </span>
  );
}
