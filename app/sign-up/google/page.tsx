import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SignUpScreen, type GooglePerson } from '@/components/SignUpScreen';
import { readFromBackend } from '@/lib/backend';
import { countries } from '@/lib/countries';

export const metadata: Metadata = { title: 'Finish your account' };

/** New people come here after Google, because Google doesn't tell us their country or age. */
export default async function FinishGoogleSignUpPage() {
  const google = await readFromBackend<GooglePerson>('/api/sign-up/google');
  if (!google) redirect('/login');

  return <SignUpScreen countries={countries} google={google} />;
}
