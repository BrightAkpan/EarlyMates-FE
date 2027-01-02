import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PublisherPage } from '@/components/PublisherPage';
import { Tabs } from '@/components/Tabs';
import { VerifyEmailReminder } from '@/components/VerifyEmailReminder';
import { readFromBackend } from '@/lib/backend';
import type { Campaign } from '@/lib/campaigns';
import { isPublisher, type Me } from '@/lib/me';
import { Campaigns } from './Campaigns';

export const metadata: Metadata = { title: 'Dashboard' };

/** The first page of a publisher. */
export default async function Dashboard() {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');
  if (!isPublisher(me)) redirect(me.accountType ? '/' : '/account-type');

  const campaigns = await readFromBackend<Campaign[]>('/api/campaigns');
  if (!campaigns) throw new Error('Could not read the campaigns. Is the SQL file 009 done?');

  const wait = me.emailVerified ? null : await readFromBackend<{ waitSeconds: number }>('/api/verify-email/send');

  return (
    <PublisherPage me={me} page="Dashboard">
      {!me.emailVerified && <VerifyEmailReminder email={me.email} waitSeconds={wait?.waitSeconds ?? 0} />}
      <Tabs label="Dashboard" tabs={[{ name: 'Campaigns', content: <Campaigns campaigns={campaigns} /> }]} />
    </PublisherPage>
  );
}
