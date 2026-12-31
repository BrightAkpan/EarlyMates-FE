'use client';

import { useEffect, useState } from 'react';
import form from './form.module.css';

/**
 * For people who are logged in but haven't verified their email yet.
 * After each email they wait before they can ask again. The backend decides how long, see EmailLimits.
 */
export function VerifyEmailReminder({ email, waitSeconds }: { email: string; waitSeconds: number }) {
  const [secondsLeft, setSecondsLeft] = useState(waitSeconds);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  // Counts down with the clock, because browsers slow down timers in tabs that are not open.
  const [canSendAt, setCanSendAt] = useState<number | null>(null);
  const waitFor = (seconds: number) => {
    setSecondsLeft(seconds);
    setCanSendAt(Date.now() + seconds * 1000);
  };

  useEffect(() => waitFor(waitSeconds), [waitSeconds]);

  useEffect(() => {
    if (canSendAt === null) return;

    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((canSendAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [canSendAt]);

  async function sendAgain() {
    setSending(true);
    setMessage('');

    try {
      const response = await fetch('/api/verify-email/send', { method: 'POST' });

      if (response.status === 204 || response.status === 401) {
        window.location.reload(); // verified in another tab, or logged out
        return;
      }

      waitFor((await response.json()).waitSeconds);
      if (response.ok) setMessage('Sent! Check your spam folder too.');
    } catch {
      setMessage('Something went wrong. Please try again.');
    }

    setSending(false);
  }

  return (
    <div className={form.notice}>
      <p>Verify your email: press the button in the email we sent to <strong>{email}</strong>.</p>
      <button type="button" className={form.link} disabled={sending || secondsLeft > 0} onClick={sendAgain}>
        {secondsLeft > 0 ? `Send it again in ${clock(secondsLeft)}` : 'Send it again'}
      </button>
      <p role="status">{message}</p>
    </div>
  );
}

/** 75 seconds is "1:15". */
function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
