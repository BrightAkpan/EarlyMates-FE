import type { DeviceType } from './devices';

/** The same words and limits as in the backend, see CampaignRules in the Campaigns folder there. */
export type CampaignType = 'OneTime' | 'MultiDay';
export type Product = 'App' | 'Website';
export type System = 'Android' | 'iOS' | 'Windows' | 'macOS' | 'Other';

export type Campaign = {
  id: string;
  type: CampaignType;
  product: Product | null;
  worksOn: System[];
  name: string | null;
  link: string | null;
  description: string | null;
  testUsername: string | null;
  testPassword: string | null;
  testDays: number | null;
  tasks: { day: number | null; text: string }[];
  questions: string[];
  screenRecording: boolean;
  devices: DeviceType[];
  lowestVersions: { system: string; version: string }[];
  countries: string[];
  daysToFinish: number | null;
  budgetCents: number | null;
  testers: number | null;
  needsEmail: boolean;
  /** Empty while it is a draft. */
  publishedAt: string | null;
};

export const mostTasks = 50;
export const mostQuestions = 20;

export const systems: Record<System, string> = {
  Android: 'Android',
  iOS: 'iPhone and iPad',
  Windows: 'Windows',
  macOS: 'Mac',
  Other: 'Other',
};

/** What each tester gets, in cents. Rounded down: $100 for 3 testers is $33.33 each, and 1 cent goes back to the publisher. */
export const payEach = (budgetCents: number | null, testers: number | null) =>
  budgetCents && testers ? Math.floor(budgetCents / testers) : 0;

/** 20000 cents is "$200.00". */
export const money = (cents: number) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

/** The systems that can have a lowest version. An Android app for watches needs a Wear OS version, not an Android one. */
export function systemsWithVersion(worksOn: System[], devices: DeviceType[]): string[] {
  const handheld = devices.includes('Mobile') || devices.includes('Tablet');
  const watch = devices.includes('SmartWatch');
  const computer = devices.includes('Computer');

  return [
    worksOn.includes('Android') && handheld && 'Android',
    worksOn.includes('iOS') && handheld && 'iOS',
    worksOn.includes('Android') && watch && 'Wear OS',
    worksOn.includes('iOS') && watch && 'watchOS',
    worksOn.includes('Windows') && computer && 'Windows',
    worksOn.includes('macOS') && computer && 'macOS',
  ].filter((name) => name !== false);
}

/** "Android, iPhone and Mac" */
export const join = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** "1 step" or "3 steps". */
export const count = (number: number, word: string) => `${number.toLocaleString('en-US')} ${word}${number === 1 ? '' : 's'}`;
