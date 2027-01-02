'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import form from '@/components/form.module.css';
import type { Campaign } from '@/lib/campaigns';
import type { Country } from '@/lib/countries';
import { send, sendAndRead } from '@/lib/send';
import { BudgetStep } from './BudgetStep';
import styles from './campaigns.module.css';
import { problemIn, toDraft, toRequest, type Draft, type Problem } from './draft';
import { Note, ProblemContext, Tick } from './fields';
import { ProductStep } from './ProductStep';
import { Summary } from './Summary';
import { TesterView } from './TesterView';
import { TestStep } from './TestStep';
import { TypeStep } from './TypeStep';

const steps = [
  { name: 'Type', content: TypeStep },
  { name: 'Your product', content: ProductStep },
  { name: 'The test', content: TestStep },
  { name: 'Testers and budget', content: BudgetStep },
  { name: 'Check and publish', content: null },
];
const last = steps.length - 1;

/** What every step gets: the campaign so far, and a way to change some of it. */
export type StepProps = { draft: Draft; change: (some: Partial<Draft>) => void; countries: Country[] };

type Props = {
  /** Empty for a new one. */
  campaign: Campaign | null;
  /** From the server, because browsers can write some names differently. */
  countries: Country[];
  /** The name that everyone sees next to the campaign. */
  publisher: string;
};

/**
 * Creates or changes a campaign in four steps, and then shows everything before publishing. "Next" also saves it, so people don't lose their work.
 * Only the first step doesn't, or opening this page would leave empty campaigns behind.
 */
export function CampaignForm({ campaign, countries, publisher }: Props) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => toDraft(campaign));
  const [step, setStep] = useState(() => (campaign ? firstUnfinished(toDraft(campaign)) : 0));
  const [furthest, setFurthest] = useState(step); // also after going back
  const [problem, setProblem] = useState<Problem | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(campaign); // for the last step
  const [fromSummary, setFromSummary] = useState(false);
  const id = useRef(campaign?.id);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After a step change, start at the top. Screen readers read the name of the new step.
  useEffect(() => {
    if (!moved.current) return;
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  // Goes to the field with the problem. For a group of choices, this is its first choice.
  useEffect(() => {
    if (!problem) return;
    const field = document.getElementById(problem.field);
    const target = field?.matches('fieldset') ? field.querySelector('input') : field;
    target?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'center' });
  }, [problem]);

  function change(some: Partial<Draft>) {
    setDraft((old) => ({ ...old, ...some }));
    setProblem(null);
  }

  function goTo(newStep: number) {
    moved.current = true;
    setProblem(null);
    setError('');
    setStep(newStep);
    setFurthest((old) => Math.max(old, newStep));
  }

  /** Returns true if it worked. */
  async function save(): Promise<boolean> {
    setSaving(true);
    setError('');

    const { answer, problem: message } = await sendAndRead<Campaign>(
      id.current ? `/api/campaigns/${id.current}` : '/api/campaigns', toRequest(draft), id.current ? 'PUT' : 'POST');

    setSaving(false);
    if (message || !answer) {
      setError(message ?? 'Something went wrong. Please try again.');
      return false;
    }

    setSaved(answer);
    if (!id.current) {
      id.current = answer.id;
      window.history.replaceState(null, '', `/campaigns/${answer.id}`); // so refreshing the page opens this campaign
    }
    return true;
  }

  function leave() {
    router.push('/dashboard');
    router.refresh(); // the list there has changed
  }

  async function next(event: FormEvent) {
    event.preventDefault();

    const found = problemIn(step, draft, false);
    if (found) {
      setProblem(found);
      return;
    }

    if (step === last) await publish();
    else if (step === 0 && !id.current) goTo(1);
    else if (await save()) goTo(fromSummary ? firstUnfinished(draft) : step + 1);
  }

  async function publish() {
    setSaving(true);
    setError('');

    const problem = await send(`/api/campaigns/${id.current}/publish`);
    if (problem) {
      setError(problem);
      setSaving(false);
    } else {
      leave();
    }
  }

  function changeFromSummary(newStep: number) {
    setFromSummary(true);
    goTo(newStep);
  }

  /** Empty fields are fine here, but what is filled in must be right. */
  async function saveAndClose() {
    for (let index = 0; index < steps.length; index++) {
      const found = problemIn(index, draft, true);
      if (found) {
        if (index !== step) goTo(index);
        setProblem(found);
        return;
      }
    }

    if (await save()) leave();
  }

  const { name, content: Step } = steps[step];

  function buttonText(): string {
    if (step === last) return 'Publish campaign';
    return fromSummary ? 'Save and check' : `Next: ${steps[step + 1].name.toLowerCase()}`;
  }

  return (
    <ProblemContext value={problem}>
      <header className={styles.top}>
        <h1>{campaign ? 'Your campaign' : 'New campaign'}</h1>
        <button type="button" className={styles.close} disabled={saving} onClick={saveAndClose}>Save and close</button>
      </header>

      <ol className={styles.steps} aria-label="Steps">
        {steps.map(({ name: stepName }, index) => (
          <li key={stepName} aria-current={index === step ? 'step' : undefined} className={index < step ? styles.finished : undefined}>
            <button type="button" disabled={index >= step || saving} onClick={() => goTo(index)}>
              <span aria-hidden="true">{index < step ? <Tick /> : index + 1}</span>
              {stepName}
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.stepName}>Step {step + 1} of {steps.length}: {name}</p>

      <div className={styles.panel}>
        <form className={`${form.form} ${styles.form}`} noValidate onSubmit={next}>
          <h2 ref={title} tabIndex={-1}>{step === 0 ? 'What kind of test do you need?' : step === last ? 'Check your campaign' : name}</h2>
          {Step && <Step draft={draft} change={change} countries={countries} />}
          {step === last && saved && (
            <>
              <Summary campaign={saved} countries={countries} onChange={changeFromSummary} />
              <Note>
                <strong>Who sees what after you publish:</strong> everyone on the internet sees your name ({publisher}), the name and description of your product, the price, what testers need and the {draft.type === 'MultiDay' ? 'tasks' : 'steps'}.
                So don&apos;t write secrets there. Only testers you approve see the link and the test login.
              </Note>
              <Note><strong>No payment for now:</strong> we are still working on payments, so we don&apos;t take any money. Later you will pay the budget plus our fee here.</Note>
              <p className={styles.intro}>You can&apos;t change the campaign after you publish it. Not sure yet? Save it as a draft.</p>
            </>
          )}

          <p className={`${form.error} ${form.message}`} role="alert">{error}</p>
          <div className={styles.buttons}>
            {step > 0 && <button type="button" className={form.link} disabled={saving} onClick={() => goTo(step - 1)}>Back</button>}
            {step === last && <button type="button" className={styles.second} disabled={saving} onClick={saveAndClose}>Save draft</button>}
            <button type="submit" className={form.submit} disabled={saving}>{buttonText()}</button>
          </div>
        </form>

        {step > 0 && <TesterView draft={draft} countries={countries} daysChosen={furthest >= (draft.type === 'MultiDay' ? 2 : 3)} />}
      </div>
    </ProblemContext>
  );
}

/** Opens a draft where the publisher stopped. */
function firstUnfinished(draft: Draft): number {
  const index = steps.findIndex((_, step) => problemIn(step, draft, false));
  return index === -1 ? last : index;
}
