import type { Metadata } from 'next';
import { SignUpScreen } from '@/components/SignUpScreen';
import { countries } from '@/lib/countries';

export const metadata: Metadata = { title: 'Create your account' };

export default function SignUpPage() {
  return <SignUpScreen countries={countries} />;
}
