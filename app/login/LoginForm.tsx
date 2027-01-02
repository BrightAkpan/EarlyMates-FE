'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import form from '@/components/form.module.css';
import { PasswordInput } from '@/components/PasswordInput';
import { send } from '@/lib/send';
import styles from './login.module.css';

export function LoginForm() {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function logIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSending(true);
    setMessage('');

    const problem = await send('/api/log-in', { email: fields.get('email'), password: fields.get('password') });
    if (!problem) {
      window.location.assign('/start');
      return;
    }

    setMessage(problem);
    setSending(false);
  }

  return (
    // method="post" keeps the password out of the page address if the form is sent before the page is ready.
    <form className={form.form} method="post" onSubmit={logIn}>
      <div className={form.field}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="luca@example.com" required />
      </div>

      <div className={form.field}>
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" placeholder="Your password" required />
        <Link href="/forgot-password" className={`${form.link} ${styles.forgot}`}>Forgot your password?</Link>
      </div>

      <button type="submit" className={form.submit} disabled={sending}>Log in</button>
      <p className={form.message} role="status">{message}</p>
    </form>
  );
}
