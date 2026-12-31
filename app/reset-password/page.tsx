import type { Metadata } from 'next';
import { AccountPage } from '@/components/AccountPage';
import { ResetPasswordForm } from './ResetPasswordForm';

export const metadata: Metadata = { title: 'Choose a new password', referrer: 'no-referrer' };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

/** The button in the "choose a new password" email opens this page. */
export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;

  return (
    <AccountPage title="Choose a new password" intro="This also logs you out on your other devices.">
      <ResetPasswordForm token={String(token ?? '')} />
    </AccountPage>
  );
}
