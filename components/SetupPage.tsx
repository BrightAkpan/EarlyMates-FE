import Link from 'next/link';
import type { ReactNode } from 'react';
import { MovingShapes } from './MovingShapes';
import { ThemeButton } from './ThemeButton';
import styles from './SetupPage.module.css';

type Props = {
  title: string;
  intro: string;
  /** The link at the top that goes to the home page, e.g. "Skip for now". */
  leave: string;
  /** Where that link goes, if not to the home page. */
  leaveTo?: string;
  children: ReactNode;
};

/** The frame of the steps after creating an account: account type and devices. The title has the id "question". */
export function SetupPage({ title, intro, leave, leaveTo = '/', children }: Props) {
  return (
    <div className={styles.page}>
      <MovingShapes calm />

      <main className={styles.content}>
        <header className={styles.top}>
          <div className={styles.logo}>EarlyMates</div>
          <div className={styles.topRight}>
            <Link href={leaveTo} className={styles.skip}>{leave}</Link>
            <ThemeButton />
          </div>
        </header>

        <h1 id="question">{title}</h1>
        <p className={styles.intro}>{intro}</p>

        {children}
      </main>
    </div>
  );
}
