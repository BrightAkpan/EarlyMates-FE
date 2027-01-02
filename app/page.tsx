import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { Kinds, readKind } from '@/components/Kinds';
import { PublicPage } from '@/components/PublicPage';
import { TestList } from '@/components/TestList';
import { VerifyEmailReminder } from '@/components/VerifyEmailReminder';
import { readFromBackend } from '@/lib/backend';
import { countries } from '@/lib/countries';
import { deviceTypes } from '@/lib/devices';
import { isPublisher, type Me } from '@/lib/me';
import type { Test } from '@/lib/tests';
import styles from './home.module.css';

export const metadata: Metadata = {
  description: 'Try new apps and websites before everyone else, tell the maker what you think, and get paid. Joining is free.',
};

const step = 20;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The first page of EarlyMates, also for people without an account: what it is, and the list of tests. */
export default async function Home({ searchParams }: Props) {
  const params = await searchParams;
  const read = (name: string) => (typeof params[name] === 'string' ? params[name].trim() : '');

  const q = read('q').slice(0, 100);
  const device = Object.hasOwn(deviceTypes, read('device')) ? read('device') : '';
  const kind = readKind(params.kind);
  const show = Math.min(Math.max(Number.parseInt(read('show'), 10) || step, step), 200);

  /** The address of this page with something changed. */
  const address = (changes: Record<string, string>) => {
    const filled = Object.entries({ q, device, kind, ...changes }).filter(([, value]) => value);
    return filled.length > 0 ? `/?${new URLSearchParams(filled)}` : '/';
  };

  const [me, found] = await Promise.all([
    readFromBackend<Me>('/api/me'),
    readFromBackend<{ tests: Test[]; hasMore: boolean }>(`/api/tests?${new URLSearchParams({ q, device, kind, show: `${show}` })}`),
  ]);
  const wait = me && !me.emailVerified ? await readFromBackend<{ waitSeconds: number }>('/api/verify-email/send') : null;

  const searching = q !== '' || device !== '';
  const countryNames = Object.fromEntries(countries.map(({ code, name }) => [code, name]));

  return (
    <PublicPage me={me}>
      {me && !me.emailVerified && <div className={styles.verify}><VerifyEmailReminder email={me.email} waitSeconds={wait?.waitSeconds ?? 0} /></div>}

      {/* During a search, the results are more important. */}
      {searching ? <h1 className={styles.hidden}>Tests</h1> : (
        <section className={styles.hello}>
          <div>
            <h1>Try new apps and websites first. Get paid for it.</h1>
            <p>Pick a test, tell the maker what you think, and earn money. Joining is free.</p>
          </div>
          <div className={styles.chat} aria-hidden="true">
            <p className={styles.question}>My app is almost ready. Who can test it?</p>
            <p className={styles.answer}>I can, on a Galaxy S24</p>
            <p className={styles.money}>$4.00<span>for Luca</span></p>
          </div>
        </section>
      )}

      <Form action="/" scroll={false} role="search" className={styles.search} key={`${q}|${device}`}>
        <label className={styles.what}>What do you want to test?<input name="q" type="search" defaultValue={q} maxLength={100} placeholder="Fitness, games, shopping..." /></label>
        <label>
          On which device?
          <select name="device" defaultValue={device}>
            <option value="">Any device</option>
            {Object.entries(deviceTypes).map(([type, { name }]) => <option key={type} value={type}>{name}</option>)}
          </select>
        </label>
        {kind && <input type="hidden" name="kind" value={kind} />}
        <button type="submit">Search</button>
      </Form>

      <section className={styles.tests} aria-labelledby="tests">
        <div className={styles.testsTop}>
          <h2 id="tests">{searching ? 'Tests we found' : 'New tests'}</h2>
          <Kinds chosen={kind} address={(value) => address({ kind: value })} />
        </div>

        {!found && <p className={styles.nothing}>We can&apos;t show the tests right now. Please try again in a moment.</p>}

        {found?.tests.length === 0 && (
          <div className={styles.nothing}>
            <strong>{searching || kind ? 'No tests found' : 'No tests yet'}</strong>
            <p>{searching || kind ? 'Try another word, another device or another kind of test.' : 'The first ones will show here.'}</p>
            {(searching || kind) && <Link href="/" scroll={false}>Show all tests</Link>}
          </div>
        )}

        {found && found.tests.length > 0 && <TestList tests={found.tests} countryNames={countryNames} loggedIn={me !== null} now={new Date().getTime()} />}
        {found?.hasMore && <Link href={address({ show: `${show + step}` })} scroll={false} className={styles.more}>Show more tests</Link>}
      </section>

      <section id="publishers" className={styles.publishers}>
        <div>
          <h2>Is your app or website almost ready?</h2>
          <p>Let real people try it first. You choose the testers and what to pay.</p>
        </div>
        <Link href={!me ? '/sign-up' : isPublisher(me) ? '/campaigns/new' : '/account-type'}>Find testers</Link>
      </section>
    </PublicPage>
  );
}
