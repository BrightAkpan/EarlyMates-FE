import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Me } from '@/lib/me';
import { ModeSwitch } from './ModeSwitch';
import { ThemeButton } from './ThemeButton';
import styles from './SidePage.module.css';

/** One page in the menu, with a small picture. */
export type MenuItem = { name: string; href: string; icon: ReactNode };

export type SidePageProps = {
  me: Me;
  /** The name of the open page in the menu. */
  page: string;
  /** Empty for "Hi" and the person's name. */
  title?: string;
  /** For a page with a title of its own. On a phone, the menu then makes room for the task. */
  ownTop?: boolean;
  children: ReactNode;
};

/**
 * The frame of the tester and publisher pages. On a computer the menu is on the left, on a phone it is at the bottom.
 * Testers are white and publishers are dark blue, like in the chat on the login page.
 */
export function SidePage({ me, page, title, ownTop, children, mode, menu }: SidePageProps & { mode: 'Tester' | 'Publisher'; menu: MenuItem[] }) {
  const letter = [...me.visibleName][0]?.toUpperCase();

  return (
    <div className={[styles.page, ownTop && styles.task, mode === 'Tester' && styles.tester].filter(Boolean).join(' ')}>
      <div className={styles.side}>
        <Link href="/" className={styles.logo}>EarlyMates</Link>
        {me.accountType === 'Both' && <div className={styles.mode}><ModeSwitch mode={mode} /></div>}

        <nav className={styles.menu} aria-label="Menu">
          {menu.map(({ name, href, icon }) => (
            <Link key={name} href={href} aria-current={name === page ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
              {name}
            </Link>
          ))}
        </nav>

        {/* On a phone only the letter shows, and pressing it opens the rest. */}
        <details className={styles.person}>
          <summary aria-label={`Your account, ${me.visibleName}`}><span className={styles.letter} aria-hidden="true">{letter}</span></summary>
          <Person name={me.visibleName} />
        </details>
        <div className={styles.personAlways}>
          <span className={styles.letter} aria-hidden="true">{letter}</span>
          <Person name={me.visibleName} />
        </div>
      </div>

      <main className={styles.content}>
        {!ownTop && (
          <header className={styles.top}>
            <h1>{title ?? `Hi, ${me.visibleName}`}</h1>
            <div className={styles.theme}><ThemeButton /></div>
          </header>
        )}
        {children}
      </main>
    </div>
  );
}

function Person({ name }: { name: string }) {
  return (
    <div className={styles.about}>
      <strong>{name}</strong>
      <form method="post" action="/api/log-out"><button type="submit">Log out</button></form>
    </div>
  );
}
