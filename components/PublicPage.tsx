import Link from 'next/link';
import type { ReactNode } from 'react';
import { dashboardOf, type Me } from '@/lib/me';
import { MovingShapes } from './MovingShapes';
import { ThemeButton } from './ThemeButton';
import styles from './PublicPage.module.css';

/** The frame of the pages that everyone can open, with or without an account. */
export function PublicPage({ me, children }: { me: Me | null; children: ReactNode }) {
  return (
    <div className={styles.page}>
      <MovingShapes calm />

      <div className={styles.content}>
        <header className={styles.top}>
          <Link href="/" className={styles.logo}>EarlyMates</Link>
          <nav className={styles.links} aria-label="Menu">
            {!me && <Link href="/#publishers" className={styles.wideOnly}>For publishers</Link>}
            {!me && <Link href="/login">Log in</Link>}
            {!me && <Link href="/sign-up" className={styles.main}>Sign up</Link>}
            {me && <Link href={dashboardOf(me)} className={styles.main}>Dashboard</Link>}
            <ThemeButton />
          </nav>
        </header>

        <main>{children}</main>

        <footer className={styles.bottom}>
          <span>EarlyMates</span>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </footer>
      </div>
    </div>
  );
}
