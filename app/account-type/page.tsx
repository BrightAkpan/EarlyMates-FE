import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SetupPage } from '@/components/SetupPage';
import { readFromBackend } from '@/lib/backend';
import type { Me } from '@/lib/me';
import { AccountTypeForm } from './AccountTypeForm';

export const metadata: Metadata = { title: 'Choose your account type - EarlyMates' };

/** Right after creating an account: tester, publisher or both. People can skip it, and come back here to choose or change it. */
export default async function AccountTypePage() {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');

  return (
    <SetupPage
      title="How will you use EarlyMates?"
      intro="Tester, publisher or both? Joining is free, and you can change it later."
      leave={me.accountType ? 'Cancel' : 'Skip for now'}
    >
      <AccountTypeForm current={me.accountType} />
    </SetupPage>
  );
}
