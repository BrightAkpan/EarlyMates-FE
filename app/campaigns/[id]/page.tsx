import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import form from '@/components/form.module.css';
import { PublisherPage } from '@/components/PublisherPage';
import { readFromBackend } from '@/lib/backend';
import type { Campaign } from '@/lib/campaigns';
import { countries } from '@/lib/countries';
import { isPublisher, type Me } from '@/lib/me';
import { CampaignForm } from '../CampaignForm';
import styles from '../campaigns.module.css';
import { toDraft } from '../draft';
import { Summary } from '../Summary';
import { TesterView } from '../TesterView';

export const metadata: Metadata = { title: 'Your campaign' };

/** Goes on with a draft, or shows a published campaign. */
export default async function ChangeCampaign({ params }: { params: Promise<{ id: string }> }) {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');
  if (!isPublisher(me)) redirect('/account-type');

  const campaign = await readFromBackend<Campaign>(`/api/campaigns/${encodeURIComponent((await params).id)}`);
  if (!campaign) redirect('/dashboard'); // deleted, or not theirs

  if (campaign.publishedAt) {
    return (
      <PublisherPage me={me} page="Dashboard" ownTop>
        <header className={styles.top}>
          <h1>Your campaign</h1>
          <Link href="/dashboard" className={styles.close}>Close</Link>
        </header>
        <div className={`${styles.panel} ${styles.topOfPanel}`}>
          <div className={`${form.form} ${styles.form}`}>
            <h2>{campaign.name}</h2>
            <p className={styles.published}>Published</p>
            <Summary campaign={campaign} countries={countries} />
          </div>
          <TesterView draft={toDraft(campaign)} countries={countries} daysChosen />
        </div>
      </PublisherPage>
    );
  }

  return (
    <PublisherPage me={me} page="Dashboard" ownTop>
      <CampaignForm publisher={me.visibleName} campaign={campaign} countries={countries} />
    </PublisherPage>
  );
}
