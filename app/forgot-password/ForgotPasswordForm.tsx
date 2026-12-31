'use client';

import { useState, type FormEvent } from 'react';
import form from '@/components/form.module.css';
import { send } from '@/lib/send';

export function ForgotPasswordForm() {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function askForLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    setSending(true);
    setMessage('');

    const problem = await send('/api/forgot-password', { email });

    // "If", because we don't tell strangers who has an account.
    setMessage(problem ?? `If ${email} has an account, the link is on its way. Check your spam folder too.`);
    setSending(false);
  }

  return (
    <form className={form.form} method="post" onSubmit={askForLink}>
      <div className={form.field}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="luca@example.com" required maxLength={254} />
      </div>
      <button type="submit" className={form.submit} disabled={sending}>Send me the link</button>
      <p className={form.message} role="status">{message}</p>
    </form>
  );
}
