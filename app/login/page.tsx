import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountPage } from '@/components/AccountPage';
import form from '@/components/form.module.css';
import { GoogleButton } from '@/components/GoogleButton';
import { LoginForm } from './LoginForm';
import styles from './login.module.css';

export const metadata: Metadata = { title: 'Log in' };

// The backend sends people back here with /login?error=... when Google login fails.
const problems: Record<string, string> = {
  google: 'Google login didn’t work. Please try again.',
  'google-not-ready': 'Google login is not set up yet.',
  'email-used': 'This email already has an account with a password. Log in with your password instead.',
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string | string[] }> }) {
  const { error } = await searchParams;
  const problem = typeof error === 'string' && Object.hasOwn(problems, error) ? problems[error] : null;

  return (
    <AccountPage title="Welcome back" intro="Log in to see your tests and your wallet.">
      {problem && <p className={styles.problem} role="alert">{problem}</p>}

      <GoogleButton />
      <div className={form.or}>or</div>
      <LoginForm />

      <p className={form.otherPage}>
        New here? <Link href="/sign-up" className={form.link}>Create an account</Link>
      </p>
    </AccountPage>
  );
}
