import { count, join, money, payEach, systems, systemsWithVersion } from '@/lib/campaigns';
import type { Country } from '@/lib/countries';
import styles from './campaigns.module.css';
import { cents, wholeNumber, type Draft } from './draft';
import { Tick } from './fields';

type Props = {
  draft: Draft;
  countries: Country[];
  /** The days start with an example number. Don't show it before the publisher has seen that field. */
  daysChosen: boolean;
};

/** A small example of the campaign as testers will see it. It changes while the publisher writes. */
export function TesterView({ draft, countries, daysChosen }: Props) {
  const isMultiDay = draft.type === 'MultiDay';
  const name = draft.name.trim();
  const days = daysChosen ? wholeNumber(isMultiDay ? draft.testDays : draft.daysToFinish) : null;

  const tasks = draft.tasks.filter(({ text }) => text.trim()).length;
  const questions = draft.questions.filter(({ text }) => text.trim()).length;
  const work = [
    tasks > 0 && count(tasks, isMultiDay ? 'task' : 'step'),
    questions > 0 && count(questions, 'question'),
  ].filter(Boolean).join(' and ');

  const versions = systemsWithVersion(draft.worksOn, draft.devices)
    .filter((system) => draft.versions[system]?.trim())
    .map((system) => `${system} ${draft.versions[system].trim()} or newer`)
    .join(', ');

  const places = draft.countries.map((code) => countries.find((country) => country.code === code)?.name ?? code);
  const manyPlaces = places.length > 3 ? `${places.slice(0, 3).join(', ')} and ${places.length - 3} more` : places.join(', ');

  const facts = [
    work,
    versions,
    days && (isMultiDay ? `${count(days, 'day')} in a row` : `${count(days, 'day')} to finish`),
    places.length > 0 && `Only for ${manyPlaces}`,
    draft.screenRecording && 'Records your screen, 10 minutes at most',
    draft.needsEmail && 'Shares your email with the publisher',
  ].filter((fact): fact is string => typeof fact === 'string' && fact !== '');

  const worksOn = draft.worksOn.filter((system) => system !== 'Other').map((system) => (system === 'iOS' ? 'iPhone' : systems[system]));

  return (
    <aside className={styles.view} aria-label="What testers see">
      <h2>What testers see</h2>
      <div className={styles.viewCard}>
        <div className={styles.viewTop}>
          <span className={styles.letter} aria-hidden="true">{[...name][0]?.toUpperCase() ?? '?'}</span>
          <div>
            <strong>{name || 'Your product'}</strong>
            <span>{draft.product ?? 'App or website'}{worksOn.length > 0 && ` for ${join(worksOn)}`}</span>
          </div>
        </div>
        <p>{draft.description.trim() || 'Your short description.'}</p>
        <ul>{facts.map((fact) => <li key={fact}><Tick />{fact}</li>)}</ul>
        <div className={styles.pay}>
          {money(payEach(cents(draft.budget), wholeNumber(draft.testers)))}
          <span>{isMultiDay && days ? `for ${count(days, 'day')}` : 'per test'}</span>
        </div>
        <div className={styles.join} aria-hidden="true">Apply</div>
      </div>
    </aside>
  );
}
