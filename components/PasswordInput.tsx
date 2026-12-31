'use client';

import { useState, type InputHTMLAttributes } from 'react';
import form from './form.module.css';

/** A password field with a "Show" button. */
export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={form.passwordBox}>
      <input {...props} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className={form.showPassword}
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
