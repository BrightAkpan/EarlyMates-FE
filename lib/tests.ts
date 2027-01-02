import { count, join, systems, type CampaignType, type Product, type System } from './campaigns';
import { deviceTypes, type DeviceType } from './devices';

/** A published campaign as everyone sees it: the answer of GET /api/tests/{id}. */
export type Test = {
  id: string;
  type: CampaignType;
  product: Product;
  worksOn: System[];
  name: string;
  description: string;
  publisher: string;
  publisherCampaigns: number;
  payEachCents: number;
  places: number;
  testDays: number | null;
  daysToFinish: number | null;
  devices: DeviceType[];
  lowestVersions: { system: string; version: string }[];
  countries: string[];
  screenRecording: boolean;
  needsEmail: boolean;
  questionCount: number;
  tasks: { day: number | null; text: string }[];
  /** The person who looks at it is the publisher. */
  mine: boolean;
  /** What the publisher answered, if the person who looks at it has applied. */
  myStatus: ApplicationStatus | null;
  publishedAt: string;
};

export type ApplicationStatus = 'Waiting' | 'Approved' | 'Declined';

/** A test that the tester applied for: the answer of GET /api/applications. */
export type Application = {
  id: string;
  status: ApplicationStatus;
  priceCents: number;
  device: string;
  testId: string;
  testName: string;
  testType: CampaignType;
  testDays: number | null;
};

export const statusNames: Record<ApplicationStatus, string> = {
  Waiting: 'Waiting for an answer',
  Approved: 'Approved',
  Declined: 'Not chosen this time',
};

/** "App for Android and iPhone" */
export function kindOf({ product, worksOn }: Pick<Test, 'product' | 'worksOn'>): string {
  const names = worksOn.filter((system) => system !== 'Other').map((system) => (system === 'iOS' ? 'iPhone' : systems[system]));
  return names.length > 0 ? `${product} for ${join(names)}` : product;
}

/** "3 days to finish" or "14 days in a row" */
export const timeOf = ({ type, testDays, daysToFinish }: Test) =>
  type === 'MultiDay' ? `${count(testDays ?? 0, 'day')} in a row` : `${count(daysToFinish ?? 0, 'day')} to finish`;

export const placesOf = ({ places }: Test) => `${count(places, 'place')} left`;

/** What testers must know before they apply. */
export function factsOf(test: Test, countryNames: Record<string, string>): string[] {
  const isMultiDay = test.type === 'MultiDay';
  const work = [
    count(test.tasks.length, isMultiDay ? 'task' : 'step'),
    test.questionCount > 0 && count(test.questionCount, 'question'),
  ].filter((text) => text !== false);

  return [
    join(work),
    isMultiDay ? timeOf(test) : `${timeOf(test)}, after you are approved`,
    `On a ${test.devices.map((type) => deviceTypes[type].name.toLowerCase()).join(' or ')}`,
    test.lowestVersions.length > 0 && test.lowestVersions.map(({ system, version }) => `${system} ${version} or newer`).join(', '),
    test.countries.length > 0 && `Only for ${join(test.countries.map((code) => countryNames[code] ?? code))}`,
    test.screenRecording && 'Records your screen, 10 minutes at most',
    test.needsEmail && 'Shares your email with the publisher',
    placesOf(test),
  ].filter((fact) => fact !== false);
}

/** "5 minutes ago". Both times in milliseconds. */
export function ago(time: number, now: number): string {
  const minutes = Math.max(0, Math.floor((now - time) / 60_000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${count(minutes, 'minute')} ago`;
  if (minutes < 24 * 60) return `${count(Math.floor(minutes / 60), 'hour')} ago`;
  return `${count(Math.floor(minutes / (24 * 60)), 'day')} ago`;
}
