import type { CampaignType } from '@/lib/campaigns';
import type { StepProps } from './CampaignForm';
import styles from './campaigns.module.css';
import { Tick } from './fields';

const types: { type: CampaignType; look: string; name: string; wish: string; facts: [string, string][] }[] = [
  {
    type: 'OneTime',
    look: styles.oneTime,
    name: 'One-time test',
    wish: 'I want people to try my app or website once and tell me what they find.',
    facts: [
      ['How long', 'Each tester does it once.'],
      ['How many testers', 'You choose.'],
      ['Good for', 'First impressions and finding problems.'],
    ],
  },
  {
    type: 'MultiDay',
    look: styles.multiDay,
    name: 'Multi-day test',
    wish: 'I want people to keep using my app or website for some days.',
    facts: [
      ['How long', 'You choose the days, for example 14.'],
      ['How many testers', 'You choose.'],
      ['Good for', 'Seeing how people really use it, or when an app store asks for a longer test.'],
    ],
  },
];

export function TypeStep({ draft, change }: StepProps) {
  return (
    <div className={styles.types} role="radiogroup" aria-label="Kind of test">
      {types.map(({ type, look, name, wish, facts }) => (
        <label key={type} className={`${styles.type} ${look}`}>
          <input type="radio" name="type" checked={draft.type === type} onChange={() => change({ type })}
            aria-labelledby={`${type}-name`} aria-describedby={`${type}-about`} />
          <span className={styles.typeName}>
            <span id={`${type}-name`}>{name}</span>
            <span className={styles.check} aria-hidden="true"><Tick /></span>
          </span>
          <span id={`${type}-about`} className={styles.typeAbout}>
            <span>{wish}</span>
            {facts.map(([title, text]) => <span key={title}><strong>{title}</strong> <span>{text}</span></span>)}
          </span>
        </label>
      ))}
    </div>
  );
}
