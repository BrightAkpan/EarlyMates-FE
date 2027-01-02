import type { ReactNode } from 'react';
import form from '@/components/form.module.css';
import { count, join, money, payEach, systems, type Campaign } from '@/lib/campaigns';
import type { Country } from '@/lib/countries';
import { deviceTypes } from '@/lib/devices';
import styles from './campaigns.module.css';

type Props = {
  campaign: Campaign;
  countries: Country[];
  /** Goes to a step to change something. Empty for a published campaign. */
  onChange?: (step: number) => void;
};

/** Everything the publisher filled in, to check before publishing and to read afterwards. */
export function Summary({ campaign, countries, onChange }: Props) {
  const isMultiDay = campaign.type === 'MultiDay';
  const { budgetCents, testers } = campaign;
  const each = payEach(budgetCents, testers);
  const left = (budgetCents ?? 0) - each * (testers ?? 0);
  const placeNames = campaign.countries.map((code) => countries.find((country) => country.code === code)?.name ?? code);

  const part = (step: number, title: string, rows: [string, ReactNode][]) => (
    <section className={styles.part}>
      <div>
        <h3>{title}</h3>
        {onChange && <button type="button" className={form.link} aria-label={`Change: ${title}`} onClick={() => onChange(step)}>Change</button>}
      </div>
      <dl>
        {rows.filter(([, value]) => value).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  );

  return (
    <>
      {part(0, 'Type', [
        ['Kind of test', isMultiDay ? 'Multi-day test' : 'One-time test'],
      ])}

      {part(1, 'Your product', [
        ['Name', campaign.name],
        ['What is it', campaign.product],
        ['Works on', campaign.worksOn.map((system) => systems[system]).join(', ')],
        ['Link', campaign.link && <a href={campaign.link} target="_blank" rel="noopener noreferrer">{campaign.link}</a>],
        ['Description', campaign.description],
        ['Test username', campaign.testUsername],
        ['Test password', campaign.testPassword],
      ])}

      {part(2, 'The test', [
        ['How long', isMultiDay && campaign.testDays && `${count(campaign.testDays, 'day')} in a row`],
        [isMultiDay ? 'Tasks' : 'Steps', isMultiDay
          ? <ul>{campaign.tasks.map(({ day, text }, index) => <li key={index}><strong>Day {day}:</strong> {text}</li>)}</ul>
          : <ol>{campaign.tasks.map(({ text }, index) => <li key={index}>{text}</li>)}</ol>],
        ['Questions', campaign.questions.length > 0 && <ol>{campaign.questions.map((text, index) => <li key={index}>{text}</li>)}</ol>],
        ['Screen recording', campaign.screenRecording ? 'Yes, 10 minutes at most' : 'No'],
      ])}

      {part(3, 'Testers and budget', [
        ['Devices', join(campaign.devices.map((type) => deviceTypes[type].name))],
        ['Lowest version', campaign.lowestVersions.map(({ system, version }) => `${system} ${version}`).join(', ')],
        ['Countries', placeNames.join(', ') || 'All countries'],
        ['Days to finish', !isMultiDay && campaign.daysToFinish],
        ['Testers’ email', campaign.needsEmail ? 'Testers share it with you' : 'Not needed'],
        ['Testers', testers?.toLocaleString('en-US')],
        ['Each tester gets', money(each)],
      ])}

      <div className={styles.total}>
        <div>
          <strong>Your budget</strong>
          <span>plus our fee (to be decided)</span>
          {left > 0 && <span>{count(left, 'cent')} left, which you get back</span>}
        </div>
        <span className={styles.amount}>{money(budgetCents ?? 0)}</span>
      </div>
    </>
  );
}
