import form from '@/components/form.module.css';
import { count, money, payEach, systemsWithVersion } from '@/lib/campaigns';
import { deviceTypes, type DeviceType } from '@/lib/devices';
import type { StepProps } from './CampaignForm';
import styles from './campaigns.module.css';
import { cents, versionField, wholeNumber } from './draft';
import { Checkbox, Choices, Field } from './fields';

const devices = Object.fromEntries(
  Object.entries(deviceTypes).map(([type, { name }]) => [type, name])) as Record<DeviceType, string>;

const examples: Record<string, string> = { Android: '13', iOS: '18', 'Wear OS': '5', watchOS: '11', Windows: '11', macOS: '15' };

export function BudgetStep({ draft, change, countries }: StepProps) {
  const isMultiDay = draft.type === 'MultiDay';
  const versions = systemsWithVersion(draft.worksOn, draft.devices);

  const budget = cents(draft.budget);
  const testers = wholeNumber(draft.testers);
  const each = payEach(budget, testers);
  const left = each > 0 ? budget! - each * testers! : 0;

  return (
    <>
      <Choices id="devices" label="Which devices?" names={devices} chosen={draft.devices} onChange={(chosen) => change({ devices: chosen })} />

      {versions.length > 0 && (
        <div>
          <div className={`${form.row} ${form.wideRow}`}>
            {versions.map((system) => (
              <Field key={system} id={versionField(system)} label={`Lowest ${system} version`} inputMode="decimal" maxLength={7}
                placeholder={examples[system]} value={draft.versions[system] ?? ''}
                onChange={(version) => change({ versions: { ...draft.versions, [system]: version } })} />
            ))}
          </div>
          <small className={`${form.hint} ${styles.below}`}>Leave it empty if every version is fine.</small>
        </div>
      )}

      <div className={`${form.row} ${form.wideRow}`}>
        <div className={form.field}>
          <label htmlFor="countries">Countries</label>
          <select id="countries" value="" onChange={(event) => change({ countries: [...draft.countries, event.target.value] })}>
            <option value="" disabled={draft.countries.length > 0}>{draft.countries.length ? 'Add another country' : 'All countries'}</option>
            {countries.filter(({ code }) => !draft.countries.includes(code)).map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select>
          {draft.countries.length > 0 && (
            <ul className={styles.countries}>
              {draft.countries.map((code) => {
                const name = countries.find((country) => country.code === code)?.name ?? code;
                return (
                  <li key={code}>
                    {name}
                    <button type="button" aria-label={`Remove ${name}`} onClick={() => change({ countries: draft.countries.filter((other) => other !== code) })}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {!isMultiDay && (
          <Field id="daysToFinish" label="Days to finish" required inputMode="numeric" maxLength={2} hint="They start when you approve them."
            value={draft.daysToFinish} onChange={(daysToFinish) => change({ daysToFinish })} />
        )}
      </div>

      <div className={`${form.row} ${form.wideRow}`}>
        <Field id="budget" label="Your budget" required inputMode="decimal" maxLength={10} before="$" placeholder="200"
          value={draft.budget} onChange={(value) => change({ budget: value })} />
        <Field id="testers" label="Number of testers" required inputMode="numeric" maxLength={5} placeholder={isMultiDay ? '15' : '50'}
          hint={isMultiDay ? 'Add a few more than you need, in case someone leaves.' : undefined}
          value={draft.testers} onChange={(value) => change({ testers: value })} />
      </div>

      <div className={styles.total}>
        <div>
          <strong>Each tester gets</strong>
          <span>{each > 0 ? `${money(budget!)} for ${count(testers!, 'tester')}` : 'Fill in the budget and the testers'}</span>
          {left > 0 && <span>{count(left, 'cent')} left, which you get back</span>}
        </div>
        <output htmlFor="budget testers">{money(each)}</output>
      </div>

      <Checkbox label="I need the testers’ email to let them in"
        hint="For example, for a closed test in an app store. Testers agree to share it when they apply."
        checked={draft.needsEmail} onChange={(needsEmail) => change({ needsEmail })} />

      <p className={styles.intro}>
        Nobody sees your campaign yet. In the next step you check everything.{' '}
        {isMultiDay
          ? 'A tester who leaves early gets nothing. Another tester can take the place and starts from day 1.'
          : 'A tester is paid when you approve the test.'}
      </p>
    </>
  );
}
