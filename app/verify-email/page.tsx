import type { Metadata } from 'next';
import { AccountPage } from '@/components/AccountPage';
import { VerifyButton } from './VerifyButton';

export const metadata: Metadata = { title: 'Verify your email', referrer: 'no-referrer' };

type Props = { searchParams: Promise<{ token?: string | string[] }> };

/** The button in the "verify your email" email opens this page. */
export default async function VerifyEmailPage({ searchParams }: Props) {
  const { token } = await searchParams;

  return (
    <AccountPage title="Verify your email" intro="One click and you’re done.">
      <VerifyButton token={String(token ?? '')} />
    </AccountPage>
  );
}
