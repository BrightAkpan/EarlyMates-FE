import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import form from '@/components/form.module.css';
import { Kinds, readKind } from '@/components/Kinds';
import { TesterPage } from '@/components/TesterPage';
import { VerifyEmailReminder } from '@/components/VerifyEmailReminder';
import { readFromBackend } from '@/lib/backend';
import { money } from '@/lib/campaigns';
import type { Device } from '@/lib/devices';
import { isTester, type Me } from '@/lib/me';
import { kindOf, placesOf, timeOf, type Application, type Test } from '@/lib/tests';
import { MyTests } from './MyTests';
import styles from './tester.module.css';

export const metadata: Metadata = { title: 'Dashboard' };

type Props = { searchParams: Promise<{ kind?: string | string[] }> };

/** The first page of a tester: the tests they applied for, and new ones that work on their devices. */
export default async function TesterDashboard({ searchParams }: Props) {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');
  if (me.accountType === 'Publisher') redirect('/dashboard');

  const wait = me.emailVerified ? null : await readFromBackend<{ waitSeconds: number }>('/api/verify-email/send');
  const reminder = !me.emailVerified && <VerifyEmailReminder email={me.email} waitSeconds={wait?.waitSeconds ?? 0} />;

  // They skipped the account type.
  if (!isTester(me)) {
    return (
      <TesterPage me={me} page="Dashboard">
        {reminder}
        <section className={styles.ask}>
          <h2>What do you want to do on EarlyMates?</h2>
          <p>Test apps and websites and get paid, find testers for your own, or both.</p>
          <Link href="/account-type" className={form.submit}>Choose your account type</Link>
        </section>
      </TesterPage>
    );
  }

  const kind = readKind((await searchParams).kind);
  const [applications, devices, found] = await Promise.all([
    readFromBackend<Application[]>('/api/applications'),
    readFromBackend<Device[]>('/api/devices'),
    readFromBackend<{ tests: Test[]; hasMore: boolean }>(`/api/tests/for-me?${new URLSearchParams({ kind })}`),
  ]);
  if (!applications || !devices || !found) throw new Error('Could not read the tests. Is the SQL file 011 done?');

  return (
    <TesterPage me={me} page="Dashboard">
      {reminder}
      {applications.length > 0 && <MyTests applications={applications} />}

      {devices.length === 0 ? (
        <section className={styles.ask}>
          <h2>Which devices do you have?</h2>
          <p>Add your phone, tablet, watch or computer. Then you see the tests that work on them.</p>
          <Link href="/devices" className={form.submit}>Add a device</Link>
        </section>
      ) : (
        <section aria-labelledby="for-you">
          <div className={styles.top}>
            <div>
              <h2 id="for-you">Tests for you</h2>
              <p>They work on your devices.</p>
            </div>
            <Kinds chosen={kind} address={(value) => (value ? `/tester?kind=${value}` : '/tester')} />
          </div>

          {found.tests.length === 0 ? (
            <div className={styles.ask}>
              <h3>{kind ? 'No tests of this kind' : 'No new tests for your devices'}</h3>
              <p>{kind ? 'Try another kind, or look at all the tests.' : 'Add another device, or look at all the tests.'}</p>
              <Link href="/" className={form.submit}>See all tests</Link>
            </div>
          ) : (
            <ul className={styles.cards}>
              {found.tests.map((test) => (
                <li key={test.id}>
                  <div className={styles.name}>
                    <span className={styles.letter} aria-hidden="true">{[...test.name][0].toUpperCase()}</span>
                    <div><h3>{test.name}</h3><span>{kindOf(test)}</span></div>
                  </div>
                  <p>{test.description}</p>
                  <ul className={styles.facts}>
                    {[timeOf(test), placesOf(test)].map((fact) => (
                      <li key={fact}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7" /></svg>{fact}</li>
                    ))}
                  </ul>
                  <div className={styles.end}>
                    <span className={styles.pay}>{money(test.payEachCents)}</span>
                    <Link href={`/tests/${test.id}`} aria-label={`See test: ${test.name}`}>See test</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {found.hasMore && <Link href="/" className={styles.more}>See all tests</Link>}
        </section>
      )}
    </TesterPage>
  );
}
