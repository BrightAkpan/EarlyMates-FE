'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { money } from '@/lib/campaigns';
import { ago, kindOf, placesOf, timeOf, type Test } from '@/lib/tests';
import { TestDetail } from './TestDetail';
import styles from './TestList.module.css';

type Props = {
  tests: Test[];
  countryNames: Record<string, string>;
  loggedIn: boolean;
  /** The time on the server, so the server and the browser write the same "2 hours ago". */
  now: number;
};

/** Like a list of jobs. On a wide screen the chosen test opens next to the list, otherwise on its own page. */
export function TestList({ tests, countryNames, loggedIn, now }: Props) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const chosen = tests.find(({ id }) => id === chosenId) ?? tests[0]; // a new search can take the chosen one away
  const side = useRef<HTMLDivElement>(null);
  const byKeyboard = useRef(false);

  useEffect(() => {
    side.current?.scrollTo(0, 0);
    if (byKeyboard.current) document.getElementById('test-name')?.focus({ preventScroll: true });
    byKeyboard.current = false;
  }, [chosenId]);

  function open(event: MouseEvent, id: string) {
    const newTab = event.ctrlKey || event.metaKey || event.shiftKey;
    if (newTab || side.current?.offsetParent === null) return; // the normal link
    event.preventDefault();
    byKeyboard.current = event.detail === 0;
    setChosenId(id);
  }

  return (
    <div className={styles.both}>
      <ul className={styles.list}>
        {tests.map((test) => (
          <li key={test.id}>
            <Link href={`/tests/${test.id}`} className={test === chosen ? `${styles.test} ${styles.chosen}` : styles.test}
              onClick={(event) => open(event, test.id)}>
              <span className={styles.letter} aria-hidden="true">{[...test.name][0].toUpperCase()}</span>
              <span className={styles.about}>
                <strong>{test.name}</strong>
                <span className={styles.small}>{kindOf(test)}, by {test.publisher}</span>
                <span className={styles.description}>{test.description}</span>
                <span className={styles.small}>{timeOf(test)}. {placesOf(test)}. {ago(Date.parse(test.publishedAt), now)}</span>
              </span>
              <span className={styles.pay}>{money(test.payEachCents)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.side} ref={side} role="region" aria-label="The chosen test">
        <TestDetail test={chosen} countryNames={countryNames} loggedIn={loggedIn} heading="h3" />
      </div>
    </div>
  );
}
