import Link from 'next/link';
import styles from './Kinds.module.css';

const kinds = { '': 'All', OneTime: 'One-time', MultiDay: 'Multi-day', App: 'Apps', Website: 'Websites' };

/** The kind from the address of the page. Empty for "All", or for something we don't know. */
export const readKind = (text: unknown) => (typeof text === 'string' && Object.hasOwn(kinds, text) ? text : '');

/** Round buttons to show only one kind of test. */
export function Kinds({ chosen, address }: { chosen: string; address: (kind: string) => string }) {
  return (
    <nav className={styles.kinds} aria-label="Kind of test">
      {Object.entries(kinds).map(([kind, name]) => (
        <Link key={kind} href={address(kind)} scroll={false} aria-current={kind === chosen ? 'true' : undefined}>{name}</Link>
      ))}
    </nav>
  );
}
