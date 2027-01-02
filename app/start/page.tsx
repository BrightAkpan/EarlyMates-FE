import { redirect } from 'next/navigation';
import { readFromBackend } from '@/lib/backend';
import { dashboardOf, type Me } from '@/lib/me';

/** Where people go after they log in: to their dashboard. Without an account type, to the list of tests. */
export default async function Start() {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');
  redirect(me.accountType ? dashboardOf(me) : '/');
}
