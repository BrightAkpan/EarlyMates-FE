'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import form from '@/components/form.module.css';
import { PasswordInput } from '@/components/PasswordInput';
import { send } from '@/lib/send';

export function ResetPasswordForm({ token }: { token: string }) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password');
    setSending(true);
    setMessage('');

    const problem = await send('/api/reset-password', { token, password });
    if (!problem) {
      window.location.assign('/start'); // the backend also logs them in
      return;
    }

    setMessage(problem);
    setSending(false);
  }

  return (
    <form className={form.form} method="post" onSubmit={savePassword}>
      <div className={form.field}>
        <label htmlFor="password">New password</label>
        <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="8+ characters" required minLength={8} maxLength={128} />
      </div>
      <button type="submit" className={form.submit} disabled={sending}>Save new password</button>
      <p className={form.message} role="status">{message}</p>
      <Link href="/forgot-password" className={form.link}>Send me a new link</Link>
    </form>
  );
}
