'use client';

import Link from 'next/link';
import { useState } from 'react';
import form from '@/components/form.module.css';
import { send } from '@/lib/send';

/**
 * A button, instead of verifying as soon as the page opens. Some email programs open every link by themselves,
 * and could verify an account that a stranger made with someone else's email.
 */
export function VerifyButton({ token }: { token: string }) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function verify() {
    setSending(true);
    const problem = await send('/api/verify-email', { token });
    setSending(false);
    setDone(!problem);
    setMessage(problem ?? 'Your email is verified. Thank you!');
  }

  return (
    <div className={form.form}>
      {!done && <button type="button" className={form.submit} disabled={sending} onClick={verify}>Verify my email</button>}
      <p className={form.message} role="status">{message}</p>
      {message && <Link href="/start" className={form.link}>Go to EarlyMates</Link>}
    </div>
  );
}
