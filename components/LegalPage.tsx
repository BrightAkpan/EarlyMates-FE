import Link from 'next/link';
import type { ReactNode } from 'react';
import { MovingShapes } from './MovingShapes';
import { ThemeButton } from './ThemeButton';
import styles from './LegalPage.module.css';

export type LegalSection = { id: string; title: string; content: ReactNode };

type Props = {
  title: string;
  updated: string;
  /** The most important points in simple words. */
  short: ReactNode;
  sections: LegalSection[];
  /** The other legal page. */
  other: { name: string; href: string };
};

/** The frame of the terms and the privacy policy: a list of the parts, and the text next to it. */
export function LegalPage({ title, updated, short, sections, other }: Props) {
  return (
    <div className={styles.page}>
      <MovingShapes calm />

      <div className={styles.content}>
        <header className={styles.top}>
          <Link href="/" className={styles.logo}>EarlyMates</Link>
          <ThemeButton />
        </header>

        <div className={styles.columns}>
          <nav className={styles.parts} aria-label="Parts of this page">
            <ol>
              {sections.map(({ id, title: name }) => <li key={id}><a href={`#${id}`}>{name}</a></li>)}
            </ol>
          </nav>

          <main className={styles.text}>
            {/* Remove this line when a lawyer has checked the text and no [brackets] are left. */}
            <p className={styles.draft}><strong>Draft.</strong> A lawyer hasn&apos;t checked this text yet. Parts in [brackets] are still missing.</p>

            <h1>{title}</h1>
            <p className={styles.updated}>Last change: {updated}</p>

            <div className={styles.short}>
              <h2>In short</h2>
              {short}
            </div>

            {sections.map(({ id, title: name, content }, index) => (
              <section key={id} id={id}>
                <h2>{index + 1}. {name}</h2>
                {content}
              </section>
            ))}

            <p className={styles.other}>Read also: <Link href={other.href}>{other.name}</Link></p>
          </main>
        </div>
      </div>
    </div>
  );
}

/** Something that is still missing, e.g. the name of the company. Easy to see, so nobody forgets it. */
export const Missing = ({ children }: { children: ReactNode }) => <mark className={styles.missing}>[{children}]</mark>;
