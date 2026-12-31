import type { ReactNode } from 'react';
import { ExampleChat } from './ExampleChat';
import { MovingShapes } from './MovingShapes';
import { ThemeButton } from './ThemeButton';
import styles from './AccountPage.module.css';

type Props = {
  title: string;
  intro: string;
  children: ReactNode;
  /** A wider card, for long forms. */
  wide?: boolean;
  /** Next to the card, on computers. */
  chat?: ReactNode;
  /** A message in the coloured part, on phones. Without it, phones show the money. */
  phoneBubble?: string;
};

/** The frame of the login and sign-up pages: moving shapes, white card and chat. */
export function AccountPage({ title, intro, children, wide, chat = <ExampleChat />, phoneBubble }: Props) {
  return (
    <div className={styles.page}>
      <MovingShapes />

      <div className={styles.themeButton}>
        <ThemeButton />
      </div>

      <div className={styles.phoneTop} aria-hidden="true">
        <div className={styles.phoneLogo}>EarlyMates</div>
        {phoneBubble
          ? <div className={styles.phoneMessage}>{phoneBubble}</div>
          : <div className={styles.phoneMoney}>+$4.00</div>}
      </div>

      <div className={styles.columns}>
        <main className={wide ? `${styles.card} ${styles.wide}` : styles.card}>
          <div className={styles.logo}>EarlyMates</div>
          <h1>{title}</h1>
          <p className={styles.intro}>{intro}</p>
          {children}
        </main>

        {chat}
      </div>
    </div>
  );
}
