import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { PublicPage } from '@/components/PublicPage';
import { TestDetail } from '@/components/TestDetail';
import { VerifyEmailReminder } from '@/components/VerifyEmailReminder';
import { readFromBackend } from '@/lib/backend';
import { money } from '@/lib/campaigns';
import { countries } from '@/lib/countries';
import type { Me } from '@/lib/me';
import type { Test } from '@/lib/tests';
import styles from '../../home.module.css';
import apply from './apply.module.css';
import { ApplyPanel, type ApplyInfo } from './ApplyPanel';

type Props = { params: Promise<{ id: string }> };

const readTest = cache((id: string) => readFromBackend<Test>(`/api/tests/${encodeURIComponent(id)}`));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = await readTest((await params).id);
  return test ? { title: `Test ${test.name} for ${money(test.payEachCents)}`, description: test.description } : { title: 'Test' };
}

/** One test, for phones, for links that people share, and to apply. */
export default async function TestPage({ params }: Props) {
  const [me, test] = await Promise.all([readFromBackend<Me>('/api/me'), readTest((await params).id)]);
  if (!test) notFound();

  const countryNames = Object.fromEntries(countries.map(({ code, name }) => [code, name]));

  const info = me && !test.mine ? await readFromBackend<ApplyInfo>(`/api/tests/${test.id}/apply`) : null;
  if (me && info) {
    const wait = info.reason === 'Email' ? await readFromBackend<{ waitSeconds: number }>('/api/verify-email/send') : null;

    return (
      <PublicPage me={me}>
        <div className={apply.both}>
          <Link href="/" className={styles.back}>All tests</Link>
          <div className={apply.columns}>
            <TestDetail test={test} countryNames={countryNames} loggedIn heading="h1" withoutButton />
            <ApplyPanel test={test} info={info} reminder={<VerifyEmailReminder email={me.email} waitSeconds={wait?.waitSeconds ?? 0} />} />
          </div>
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage me={me}>
      <div className={styles.one}>
        <Link href="/" className={styles.back}>All tests</Link>
        <TestDetail test={test} countryNames={countryNames} loggedIn={me !== null} heading="h1" />
      </div>
    </PublicPage>
  );
}
