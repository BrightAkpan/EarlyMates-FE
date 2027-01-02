import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SetupPage } from '@/components/SetupPage';
import { readFromBackend } from '@/lib/backend';
import type { Device } from '@/lib/devices';
import { isTester, type Me } from '@/lib/me';
import { DevicesScreen } from './DevicesScreen';

export const metadata: Metadata = { title: 'Your devices' };

/** After choosing Tester or Both: the devices people can test with. They can skip it, and come back here later. */
export default async function DevicesPage() {
  const me = await readFromBackend<Me>('/api/me');
  if (!me) redirect('/login');
  if (!isTester(me)) redirect('/account-type');

  const devices = await readFromBackend<Device[]>('/api/devices');
  if (!devices) throw new Error('Could not read the devices. Is the SQL file 004 done?');

  return (
    <SetupPage
      title="What can you test with?"
      intro="Add your phones, tablets, watches and computers. Publishers see which device you used for a test."
      leave={devices.length > 0 ? 'Dashboard' : 'Skip for now'}
      leaveTo="/tester"
    >
      <DevicesScreen devices={devices} />
    </SetupPage>
  );
}
