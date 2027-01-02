'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import form from '@/components/form.module.css';
import { count, money, type Campaign } from '@/lib/campaigns';
import { send } from '@/lib/send';
import styles from './dashboard.module.css';

/** The publisher's campaigns. Without any, it explains what a campaign is. */
export function Campaigns({ campaigns }: { campaigns: Campaign[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  async function remove(campaign: Campaign) {
    const problem = await send(`/api/campaigns/${campaign.id}`, undefined, 'DELETE');
    setDeleting(null);
    setMessage(problem ?? `${nameOf(campaign)} is deleted.`);
    router.refresh(); // reads the list again
  }

  if (campaigns.length === 0) return <NoCampaigns />;

  return (
    <div className={styles.mine}>
      <div className={styles.mineTop}>
        <h2>Your campaigns</h2>
        <Link href="/campaigns/new" className={styles.new}>New campaign</Link>
      </div>

      <ul className={styles.list}>
        {campaigns.map((campaign) => (
          <li key={campaign.id} className={styles.campaign}>
            <span className={styles.letter} aria-hidden="true">{campaign.name ? [...campaign.name][0].toUpperCase() : '?'}</span>
            <div className={styles.about}>
              <strong>{nameOf(campaign)}</strong>
              <span>{detailsOf(campaign)}</span>
            </div>
            <span className={campaign.publishedAt ? `${styles.status} ${styles.published}` : styles.status}>{campaign.publishedAt ? 'Published' : 'Draft'}</span>

            {campaign.publishedAt ? (
              <div className={styles.actions}>
                <Link href={`/campaigns/${campaign.id}`} className={form.link} aria-label={`Open ${nameOf(campaign)}`}>Open</Link>
              </div>
            ) : deleting === campaign.id ? (
              <div className={styles.actions} role="group" aria-label={`Delete ${nameOf(campaign)}?`}>
                <button type="button" className={`${form.link} ${styles.danger}`} autoFocus onClick={() => remove(campaign)}>Yes, delete</button>
                <button type="button" className={form.link} onClick={() => setDeleting(null)}>Keep</button>
              </div>
            ) : (
              <div className={styles.actions}>
                <Link href={`/campaigns/${campaign.id}`} className={form.link} aria-label={`Continue with ${nameOf(campaign)}`}>Continue</Link>
                <button type="button" className={form.link} aria-label={`Delete ${nameOf(campaign)}`} onClick={() => setDeleting(campaign.id)}>Delete</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <p className={styles.message} role="status">{message}</p>
    </div>
  );
}

const nameOf = ({ name }: Campaign) => name ?? 'Campaign without a name';

/** "One-time test, $200.00 for 50 testers" */
function detailsOf({ type, testDays, budgetCents, testers }: Campaign): string {
  const kind = type === 'OneTime' ? 'One-time test' : testDays ? `${testDays}-day test` : 'Multi-day test';
  const budget = budgetCents && testers ? `${money(budgetCents)} for ${count(testers, 'tester')}` : 'not finished yet';
  return `${kind}, ${budget}`;
}

function NoCampaigns() {
  return (
    <div className={styles.empty}>
      <div className={styles.text}>
        <h2>Find testers for your app or website</h2>
        <p>A campaign tells testers what to try and how much you pay for each good test.</p>
        <ol>
          <li>Write the steps to test</li>
          <li>Choose your budget and number of testers</li>
          <li>Check the tests and approve the good ones</li>
        </ol>
        <Link href="/campaigns/new" className={styles.new}>New campaign</Link>
      </div>

      <div className={styles.chat} aria-hidden="true">
        <p className={styles.question}>My app is almost ready. Who can test it?</p>
        <p className={styles.answer}>I can, on a Galaxy S24</p>
        <p className={styles.answer}>Me too!</p>
        <p className={styles.imIn}>I&apos;m in</p>
      </div>
    </div>
  );
}
