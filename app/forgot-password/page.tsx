import type { Metadata } from 'next';
import Link from 'next/link';
import { AccountPage } from '@/components/AccountPage';
import form from '@/components/form.module.css';
import { ForgotPasswordForm } from './ForgotPasswordForm';

export const metadata: Metadata = { title: 'Forgot your password?' };

export default function ForgotPasswordPage() {
  return (
    <AccountPage title="Forgot your password?" intro="Write your email, and we’ll send you a link to choose a new one.">
      <ForgotPasswordForm />
      <p className={form.otherPage}>
        <Link href="/login" className={form.link}>Back to login</Link>
      </p>
    </AccountPage>
  );
}
