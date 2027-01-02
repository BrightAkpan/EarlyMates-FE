'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import form from '@/components/form.module.css';
import { money } from '@/lib/campaigns';
import { send } from '@/lib/send';
import type { Test } from '@/lib/tests';
import styles from './apply.module.css';

/** The answer of GET /api/tests/{id}/apply. */
export type ApplyInfo = {
  /** Why the person can't apply. Empty if they can. */
  reason: 'Mine' | 'AccountType' | 'Email' | 'Applied' | 'Country' | 'Full' | 'NoDevice' | 'NoDeviceFits' | null;
  problem: string | null;
  devices: { id: string; name: string; problem: string | null }[];
};

type Props = {
  test: Test;
  info: ApplyInfo;
  /** To verify the email, from the server. */
  reminder: ReactNode;
};

/** Where a tester applies for a test, or sees why that isn't possible. */
export function ApplyPanel({ test, info, reminder }: Props) {
  const router = useRouter();
  const [device, setDevice] = useState(info.devices.find(({ problem }) => !problem)?.id ?? '');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function apply(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    const problem = await send(`/api/tests/${test.id}/apply`, { deviceId: device, shareEmail: agree });
    setError(problem ?? '');
    setSending(false);
    router.refresh(); // now it says that they applied, or the new reason why they can't
  }

  if (test.myStatus) {
    return (
      <section className={styles.panel} aria-live="polite">
        <h2>{{ Waiting: 'You applied', Approved: 'You are approved', Declined: 'Not chosen this time' }[test.myStatus]}</h2>
        <p>
          {{
            Waiting: `Now ${test.publisher} chooses the testers. You can cancel until then.`,
            Approved: 'The publisher chose you for this test.',
            Declined: 'The publisher chose other testers. There are more tests for you.',
          }[test.myStatus]}
        </p>
        <Link href="/tester" className={form.submit}>{test.myStatus === 'Declined' ? 'Find another test' : 'See your tests'}</Link>
      </section>
    );
  }

  if (info.reason) {
    return (
      <section className={styles.panel}>
        <h2>Apply for this test</h2>
        {info.reason === 'Email' ? reminder : <p>{info.problem}</p>}
        {info.reason === 'AccountType' && <Link href="/account-type" className={form.submit}>Choose your account type</Link>}
        {(info.reason === 'NoDevice' || info.reason === 'NoDeviceFits') && <Link href="/devices" className={form.submit}>Add a device</Link>}
        {(info.reason === 'Country' || info.reason === 'Full') && <Link href="/" className={form.submit}>Find another test</Link>}
      </section>
    );
  }

  return (
    <form className={styles.panel} onSubmit={apply}>
      <h2>Apply for this test</h2>

      <fieldset className={styles.devices}>
        <legend>Which device will you use?</legend>
        {info.devices.map(({ id, name, problem }) => (
          <label key={id}>
            <input type="radio" name="device" required value={id} checked={device === id} disabled={problem !== null} onChange={() => setDevice(id)} />
            <span>{name}{problem && <small>{problem} <Link href="/devices" className={form.link}>My devices</Link></small>}</span>
          </label>
        ))}
      </fieldset>

      {test.needsEmail && (
        <label className={styles.agree}>
          <input type="checkbox" required checked={agree} onChange={(event) => setAgree(event.target.checked)} />
          <span>I agree that {test.publisher} sees my email, to let me into this test.</span>
        </label>
      )}

      <button type="submit" className={form.submit} disabled={sending || !device}>Apply</button>
      <p className={form.error} role="alert">{error}</p>

      <p>{test.publisher} chooses the testers. After you are approved, you see the link and can start. You get at least <strong>{money(test.payEachCents)}</strong>, even if the price goes down before that.</p>
      <p className={styles.soft}>{test.publisher} will see your name, your country, this device, your scores and the kinds of tests you did before.</p>
    </form>
  );
}
