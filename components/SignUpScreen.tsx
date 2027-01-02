'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import type { Country } from '@/lib/countries';
import { detectCountry } from '@/lib/detectCountry';
import { AccountPage } from './AccountPage';
import form from './form.module.css';
import { GoogleButton } from './GoogleButton';
import { PasswordInput } from './PasswordInput';
import { SignUpChat } from './SignUpChat';

/** What Google told us about the person. */
export type GooglePerson = { email: string; firstName: string | null; lastName: string | null };

type Errors = Record<string, string[]>;

/**
 * The whole sign-up page. With "google" it finishes the account of someone who came from Google:
 * no email or password, because Google already checked who they are.
 */
export function SignUpScreen({ countries, google }: { countries: Country[]; google?: GooglePerson }) {
  const [firstName, setFirstName] = useState(google?.firstName ?? '');
  const [lastName, setLastName] = useState(google?.lastName ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [detectedCountry, setDetectedCountry] = useState('');
  const [chosenCountry, setChosenCountry] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [adultConfirmed, setAdultConfirmed] = useState(false);

  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  // If this finds nothing, we say nothing: the person just chooses the country.
  useEffect(() => {
    detectCountry().then((code) => {
      if (countries.some((country) => country.code === code)) setDetectedCountry(code);
    });
  }, [countries]);

  // Their own choice always wins, even if the answer arrives later.
  const countryCode = chosenCountry || detectedCountry;

  // The same order as VisibleName in the backend.
  const chosenName = displayName.trim() || username.trim();
  const visibleName = chosenName || `${firstName} ${lastName}`.trim();

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setErrors({});
    setMessage('');

    const profile = { firstName, lastName, countryCode, displayName, username, adultConfirmed };

    try {
      const response = await fetch(google ? '/api/sign-up/google' : '/api/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(google ? profile : { ...profile, email, password }),
      });

      // The backend also logs them in.
      if (response.ok) {
        window.location.assign('/account-type');
        return;
      }

      if (google && response.status === 401) {
        setMessage('This took too long. Go back to login and press “Continue with Google” again.');
      } else {
        const found: Errors = (await response.json()).errors ?? {};
        setErrors(found);

        if (google && found.email) setMessage(found.email[0]); // there is no email field to show it under
        else if (Object.keys(found).length > 0) setMessage('Check the fields above.');
        else setMessage('Something went wrong. Please try again.');
      }
    } catch {
      setMessage('Something went wrong. Please try again.');
    }

    setSending(false);
  }

  /** Connects a field to its error, also for screen readers. */
  const errorOf = (name: string) => ({
    'aria-invalid': name in errors,
    'aria-describedby': name in errors ? `${name}-error` : undefined,
  });

  const showError = (name: string) =>
    name in errors && <p id={`${name}-error`} className={form.error}>{errors[name][0]}</p>;

  return (
    <AccountPage
      wide
      title={google ? 'Almost done' : 'Create your account'}
      intro={google ? `Finish your account for ${google.email}.` : 'Test apps and websites, publish your own, or do both.'}
      phoneBubble={visibleName ? `Hi ${visibleName}!` : 'Hi!'}
      chat={<SignUpChat name={visibleName} />}
    >
      {!google && (
        <>
          <GoogleButton />
          <div className={form.or}>or</div>
        </>
      )}

      <form className={form.form} method="post" onSubmit={createAccount}>
        <div className={form.row}>
          <div className={form.field}>
            <label htmlFor="firstName">First name</label>
            <input id="firstName" autoComplete="given-name" required maxLength={100} value={firstName}
              onChange={(event) => setFirstName(event.target.value)} {...errorOf('firstName')} />
            {showError('firstName')}
          </div>
          <div className={form.field}>
            <label htmlFor="lastName">Last name</label>
            <input id="lastName" autoComplete="family-name" required maxLength={100} value={lastName}
              onChange={(event) => setLastName(event.target.value)} {...errorOf('lastName')} />
            {showError('lastName')}
          </div>
        </div>

        {!google && (
          <div className={`${form.row} ${form.wideRow}`}>
            <div className={form.field}>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" placeholder="luca@example.com" required maxLength={254} value={email}
                onChange={(event) => setEmail(event.target.value)} {...errorOf('email')} />
              {showError('email')}
            </div>
            <div className={form.field}>
              <label htmlFor="password">Password</label>
              <PasswordInput id="password" autoComplete="new-password" placeholder="8+ characters" required minLength={8} maxLength={128}
                value={password} onChange={(event) => setPassword(event.target.value)} {...errorOf('password')} />
              {showError('password')}
            </div>
          </div>
        )}

        <div className={form.field}>
          <label htmlFor="countryCode">Country</label>
          <select id="countryCode" autoComplete="country" required value={countryCode}
            onChange={(event) => setChosenCountry(event.target.value)} {...errorOf('countryCode')}>
            <option value="" disabled>Choose your country</option>
            {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select>
          {detectedCountry && !chosenCountry && <small className={form.hint}>Guessed from your location. You can change it.</small>}
          {showError('countryCode')}
        </div>

        <div className={`${form.row} ${form.wideRow}`}>
          <div className={form.field}>
            <label htmlFor="displayName">Display name (optional)</label>
            <input id="displayName" autoComplete="off" maxLength={50} placeholder="Luca R." value={displayName}
              onChange={(event) => setDisplayName(event.target.value)} {...errorOf('displayName')} />
            {showError('displayName')}
          </div>
          <div className={form.field}>
            <label htmlFor="username">Username (optional)</label>
            {/* Not autoComplete="username": browsers would save it as the login, but people log in with their email. */}
            <input id="username" autoComplete="off" maxLength={30} placeholder="luca.tests" value={username}
              onChange={(event) => setUsername(event.target.value)} {...errorOf('username')} />
            {showError('username')}
          </div>
        </div>

        <div className={form.preview}>
          <div className={form.letter} aria-hidden="true">{[...visibleName][0]?.toUpperCase() ?? '?'}</div>
          <p>
            Other people will see <strong>{visibleName || 'your full name'}</strong>
            {!chosenName && <><br /><small>Add a display name or username to hide your full name.</small></>}
          </p>
        </div>

        <div>
          <label className={form.checkbox}>
            <input type="checkbox" required checked={adultConfirmed}
              onChange={(event) => setAdultConfirmed(event.target.checked)} {...errorOf('adultConfirmed')} />
            I am 18 or older
          </label>
          {showError('adultConfirmed')}
        </div>

        <p className={form.agree}>
          By creating an account, you agree to our <Link href="/terms" target="_blank">terms of use</Link>.
          Our <Link href="/privacy" target="_blank">privacy policy</Link> explains how we use your data.
        </p>
        <button type="submit" className={form.submit} disabled={sending}>Create account</button>
        <p className={form.message} role="status">{message}</p>
      </form>

      {!google && (
        <p className={form.otherPage}>
          Already have an account? <Link href="/login" className={form.link}>Log in</Link>
        </p>
      )}
    </AccountPage>
  );
}
