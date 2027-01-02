'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import form from '@/components/form.module.css';
import type { AccountType } from '@/lib/me';
import { send } from '@/lib/send';
import styles from './account-type.module.css';

const buttonText: Record<AccountType, string> = {
  Tester: 'Continue as a tester',
  Publisher: 'Continue as a publisher',
  Both: 'Continue with both',
};

export function AccountTypeForm({ current }: { current: AccountType | null }) {
  const [chosen, setChosen] = useState(current);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!chosen) {
      setError('Choose Tester, Publisher or Both first.');
      return;
    }

    setSaving(true);
    setError('');

    const problem = await send('/api/account-type', { accountType: chosen });
    if (problem) {
      setError(problem);
      setSaving(false);
    } else {
      window.location.assign(chosen === 'Publisher' ? '/dashboard' : '/devices'); // testers add their devices next
    }
  }

  const choice = (type: AccountType) => ({
    type,
    checked: chosen === type,
    onChoose: () => {
      setChosen(type);
      setError('');
    },
  });

  return (
    <form onSubmit={save}>
      <div className={styles.choices} role="radiogroup" aria-labelledby="question">
        <Choice {...choice('Tester')} look={styles.tester} wish="I want to earn money by testing apps and websites.">
          <Money label="You earn" amount="+$4.00" example="Example: one approved test" />
          <Fact title="What you do">Try the product and follow the publisher&apos;s steps.</Fact>
          <Fact title="What you get">Money in your wallet. Withdraw it at any time.</Fact>
          <Fact title="What you need">A phone or computer. Some tests need a screen recording.</Fact>
        </Choice>

        <Choice {...choice('Publisher')} look={styles.publisher} wish="I want people to test my app or website.">
          <Money label="You decide what to pay" amount="$4.00" example="Example: one approved test, plus our fee" />
          <Fact title="What you do">List the steps to test, then approve each good test.</Fact>
          <Fact title="What you get">Real people who find problems before launch.</Fact>
          <Fact title="What you need">An app or website. Pay only when you create a campaign.</Fact>
        </Choice>

        <Choice {...choice('Both')} look={styles.both} wish="I want to test, and get my own product tested.">
          <span className={styles.fact}>One account and one wallet. You switch between tester and publisher whenever you want.</span>
          <span className={styles.switch} aria-hidden="true">
            <span>Tester</span>
            <span>Publisher</span>
          </span>
        </Choice>
      </div>

      <div className={chosen ? `${styles.bar} ${styles.follows}` : styles.bar}>
        <p className={error ? form.error : styles.barText} role="status">
          {error || (chosen ? `You chose: ${chosen}` : 'Nothing chosen yet')}
        </p>
        <button type="submit" className={`${form.submit} ${styles.continue}`} disabled={saving}>
          {chosen ? buttonText[chosen] : 'Continue'}
        </button>
      </div>
    </form>
  );
}

type ChoiceProps = {
  type: AccountType;
  /** In the person's own words. */
  wish: string;
  look: string;
  checked: boolean;
  onChoose: () => void;
  children: ReactNode;
};

/** A big card that works like a radio button. */
function Choice({ type, wish, look, checked, onChoose, children }: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${look}`}>
      <input
        type="radio"
        name="accountType"
        value={type}
        checked={checked}
        onChange={onChoose}
        aria-labelledby={`${type}-name`}
        aria-describedby={`${type}-about`}
      />
      <span className={styles.check} aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9" /></svg>
      </span>
      <span className={styles.name} id={`${type}-name`}>{type}</span>
      <span className={styles.about} id={`${type}-about`}>
        <span className={styles.wish}>{wish}</span>
        {children}
      </span>
    </label>
  );
}

function Money({ label, amount, example }: { label: string; amount: string; example: string }) {
  return (
    <span className={styles.money}>
      <span className={styles.moneyLabel}>{label}</span>
      <span className={styles.amount}>{amount}</span>
      <span className={styles.example}>{example}</span>
    </span>
  );
}

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <span className={styles.fact}>
      <strong>{title}</strong>
      <span>{children}</span>
    </span>
  );
}
