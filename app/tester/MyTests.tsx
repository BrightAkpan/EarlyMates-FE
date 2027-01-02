'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { count, money } from '@/lib/campaigns';
import { send } from '@/lib/send';
import { statusNames, type Application } from '@/lib/tests';
import styles from './tester.module.css';

/** The tests that the tester applied for. They can cancel until the publisher answers. */
export function MyTests({ applications }: { applications: Application[] }) {
  const router = useRouter();
  const [asking, setAsking] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  async function cancel({ id, testName }: Application) {
    const problem = await send(`/api/applications/${id}`, undefined, 'DELETE');
    setAsking(null);
    setMessage(problem ?? `You are not waiting for ${testName} anymore.`);
    router.refresh(); // reads the lists again
  }

  return (
    <section className={styles.mine} aria-labelledby="your-tests">
      <h2 id="your-tests">Your tests</h2>
      <ul>
        {applications.map((application) => {
          const { id, testId, testName, testType, testDays, status, priceCents, device } = application;
          return (
            <li key={id}>
              <span className={styles.letter} aria-hidden="true">{[...testName][0].toUpperCase()}</span>
              <div className={styles.about}>
                <strong><Link href={`/tests/${testId}`}>{testName}</Link></strong>
                <span>{statusNames[status]}</span>
                <small>{money(priceCents)}{testType === 'MultiDay' && ` for ${count(testDays ?? 0, 'day')}`}, on {device}</small>
              </div>

              {status === 'Waiting' && (asking === id ? (
                <div className={styles.actions} role="group" aria-label={`Cancel ${testName}?`}>
                  <button type="button" autoFocus onClick={() => cancel(application)}>Yes, cancel</button>
                  <button type="button" onClick={() => setAsking(null)}>Keep</button>
                </div>
              ) : (
                <div className={styles.actions}>
                  <button type="button" aria-label={`Cancel ${testName}`} onClick={() => setAsking(id)}>Cancel</button>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      <p role="status">{message}</p>
    </section>
  );
}
