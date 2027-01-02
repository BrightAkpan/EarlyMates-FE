import Link from 'next/link';
import form from './form.module.css';
import { count, money } from '@/lib/campaigns';
import { factsOf, kindOf, statusNames, type Test } from '@/lib/tests';
import styles from './TestDetail.module.css';

type Props = {
  test: Test;
  countryNames: Record<string, string>;
  loggedIn: boolean;
  /** The name of the test is h1 on its own page, and h3 in the list. */
  heading: 'h1' | 'h3';
  /** The button to apply is somewhere else on the page. */
  withoutButton?: boolean;
};

/** Everything a tester can know about a test before the publisher approves them. */
export function TestDetail({ test, countryNames, loggedIn, heading: Heading, withoutButton }: Props) {
  const isMultiDay = test.type === 'MultiDay';

  return (
    <article className={styles.detail}>
      <div className={styles.name}>
        <span className={styles.letter} aria-hidden="true">{[...test.name][0].toUpperCase()}</span>
        <div>
          <Heading id="test-name" tabIndex={-1}>{test.name}</Heading>
          <span>{kindOf(test)}</span>
        </div>
      </div>

      <div className={styles.pay}>{money(test.payEachCents)}<span>{isMultiDay ? `for ${count(test.testDays ?? 0, 'day')}` : 'per test'}</span></div>
      <p className={styles.about}>{test.description}</p>

      <ul className={styles.facts}>
        {factsOf(test, countryNames).map((fact) => (
          <li key={fact}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7" /></svg>{fact}</li>
        ))}
      </ul>

      <div className={styles.work}>
        <strong>What you will do</strong>
        <ol className={isMultiDay ? styles.days : undefined}>
          {test.tasks.map(({ day, text }, index) => <li key={index}>{day && <b>Day {day}: </b>}{text}</li>)}
        </ol>
      </div>

      <div className={styles.publisher}>
        <span className={styles.person} aria-hidden="true">{[...test.publisher][0]?.toUpperCase()}</span>
        <div><strong>{test.publisher}</strong><span>{count(test.publisherCampaigns, 'campaign')}</span></div>
      </div>

      {withoutButton ? null : test.mine ? (
        <Link href={`/campaigns/${test.id}`} className={form.submit}>Open your campaign</Link>
      ) : loggedIn ? (
        <>
          {test.myStatus && <p className={styles.status}>You applied: {statusNames[test.myStatus].toLowerCase()}</p>}
          <Link href={test.myStatus ? '/tester' : `/tests/${test.id}`} className={form.submit}>{test.myStatus ? 'See your tests' : 'Apply'}</Link>
        </>
      ) : (
        <>
          <Link href="/sign-up" className={form.submit}>Sign up to apply</Link>
          <p className={styles.under}>Joining is free. Already a member? <Link href="/login" className={form.link}>Log in</Link></p>
        </>
      )}
    </article>
  );
}
