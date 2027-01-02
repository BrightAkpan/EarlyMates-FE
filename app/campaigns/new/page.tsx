import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import form from '@/components/form.module.css';
import { PublisherPage } from '@/components/PublisherPage';
import { VerifyEmailReminder } from '@/components/VerifyEmailReminder';
import { readFromBackend } from '@/lib/backend';
import { countries } from '@/lib/countries';
import { isPublisher, type Me } from '@/lib/me';
import { CampaignForm } from '../CampaignForm';
import styles from '../campaigns.module.css';

export const metadata: Metadata = { title: 'New campaign' };

/** The four steps to create a campaign. Only for publishers who verified their email. */
export default async function NewCampaign() {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');
  if (!isPublisher(me)) redirect('/account-type');

  if (!me.emailVerified) {
    const wait = await readFromBackend<{ waitSeconds: number }>('/api/verify-email/send');

    return (
      <PublisherPage me={me} page="Dashboard" title="New campaign">
        <div className={styles.verify}>
          <h2>First, verify your email</h2>
          <p>Then you can create your campaign. After you press the button in the email, come back here.</p>
          <VerifyEmailReminder email={me.email} waitSeconds={wait?.waitSeconds ?? 0} />
          <Link href="/dashboard" className={form.link}>Back to dashboard</Link>
        </div>
      </PublisherPage>
    );
  }

  return (
    <PublisherPage me={me} page="Dashboard" ownTop>
      <CampaignForm publisher={me.visibleName} campaign={null} countries={countries} />
    </PublisherPage>
  );
}
