import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AccountPage } from '@/components/AccountPage';
import form from '@/components/form.module.css';
import { VerifyEmailReminder } from '@/components/VerifyEmailReminder';
import { readFromBackend } from '@/lib/backend';
import { isTester, type Me } from '@/lib/me';

/** A simple page until there is a real home page: it shows that login works, and lets people log out. */
export default async function Home() {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');

  const wait = me.emailVerified ? null : await readFromBackend<{ waitSeconds: number }>('/api/verify-email/send');

  return (
    <AccountPage title={`Hi, ${me.visibleName}`} intro="You are logged in. The home page comes later.">
      {!me.emailVerified && <VerifyEmailReminder email={me.email} waitSeconds={wait?.waitSeconds ?? 0} />}

      <p className={form.message}>
        Account type: <strong>{me.accountType ?? 'not chosen yet'}</strong>{' '}
        <Link href="/account-type" className={form.link}>{me.accountType ? 'Change' : 'Choose'}</Link>
        {isTester(me) && <> <Link href="/devices" className={form.link}>My devices</Link></>}
      </p>

      <form className={form.form} method="post" action="/api/log-out">
        <button type="submit" className={form.submit}>Log out</button>
      </form>
    </AccountPage>
  );
}
