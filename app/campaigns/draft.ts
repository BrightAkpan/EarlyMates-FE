import { mostQuestions, mostTasks, payEach, systemsWithVersion, type Campaign, type CampaignType, type Product, type System } from '@/lib/campaigns';
import type { DeviceType } from '@/lib/devices';

/** What is in the form. Numbers are text here, because that is what people type. */
export type Draft = {
  type: CampaignType;
  product: Product | null;
  worksOn: System[];
  name: string;
  link: string;
  description: string;
  testUsername: string;
  testPassword: string;
  testDays: string;
  tasks: Task[];
  questions: Question[];
  screenRecording: boolean;
  devices: DeviceType[];
  versions: Record<string, string>;
  countries: string[];
  daysToFinish: string;
  budget: string;
  testers: string;
  needsEmail: boolean;
};

/** The key stays with the row when another row is removed. */
export type Task = { key: number; day: string; text: string };
export type Question = { key: number; text: string };

/** One more than the highest key. Not random, because the server and the browser must make the same page. */
export const nextKey = (rows: { key: number }[]) => Math.max(0, ...rows.map(({ key }) => key)) + 1;

export function toDraft(campaign: Campaign | null): Draft {
  const text = (value: string | number | null | undefined) => (value ?? '').toString();

  return {
    type: campaign?.type ?? 'OneTime',
    product: campaign?.product ?? null,
    worksOn: campaign?.worksOn ?? [],
    name: text(campaign?.name),
    link: text(campaign?.link),
    description: text(campaign?.description),
    testUsername: text(campaign?.testUsername),
    testPassword: text(campaign?.testPassword),
    testDays: campaign?.type === 'MultiDay' ? text(campaign.testDays) : '14',
    tasks: campaign?.tasks.length ? campaign.tasks.map((task, key) => ({ key, day: text(task.day), text: task.text })) : [{ key: 0, day: '1', text: '' }],
    questions: campaign?.questions.map((question, key) => ({ key, text: question })) ?? [],
    screenRecording: campaign?.screenRecording ?? false,
    devices: campaign?.devices ?? [],
    versions: Object.fromEntries(campaign?.lowestVersions.map(({ system, version }) => [system, version]) ?? []),
    countries: campaign?.countries ?? [],
    daysToFinish: campaign?.type === 'OneTime' ? text(campaign.daysToFinish) : '3',
    budget: campaign?.budgetCents ? (campaign.budgetCents / 100).toFixed(2) : '',
    testers: text(campaign?.testers),
    needsEmail: campaign?.needsEmail ?? false,
  };
}

/** What we send to the backend. */
export function toRequest(draft: Draft): Omit<Campaign, 'id' | 'publishedAt'> {
  return {
    type: draft.type,
    product: draft.product,
    worksOn: draft.worksOn,
    name: draft.name,
    link: draft.link,
    description: draft.description,
    testUsername: draft.testUsername,
    testPassword: draft.testPassword,
    testDays: wholeNumber(draft.testDays),
    tasks: draft.tasks.map(({ day, text }) => ({ day: wholeNumber(day), text })),
    questions: draft.questions.map(({ text }) => text),
    screenRecording: draft.screenRecording,
    devices: draft.devices,
    lowestVersions: systemsWithVersion(draft.worksOn, draft.devices)
      .map((system) => ({ system, version: draft.versions[system] ?? '' })),
    countries: draft.countries,
    daysToFinish: wholeNumber(draft.daysToFinish),
    budgetCents: cents(draft.budget),
    testers: wholeNumber(draft.testers),
    needsEmail: draft.needsEmail,
  };
}

/** "fitly.app" becomes "https://fitly.app". */
export const fullLink = (text: string) => {
  const link = text.trim();
  return !link || /^[a-z][a-z0-9+.-]*:/i.test(link) ? link : `https://${link}`;
};

export const wholeNumber = (text: string) => (/^\d{1,9}$/.test(text.trim()) ? Number(text.trim()) : null);

/** "200", "200.50" and "200,50" are fine. "1,000" is not, because it could mean 1 or 1000. */
export function cents(text: string): number | null {
  const parts = text.trim().match(/^(\d{1,7})(?:[.,](\d{1,2}))?$/);
  return parts ? Number(parts[1]) * 100 + Number((parts[2] ?? '').padEnd(2, '0')) : null;
}

/** The id of the field with the problem, and what to tell the person. */
export type Problem = { field: string; message: string };

/**
 * The first thing that is wrong in a step (0 to 3, because the last one only shows everything), or nothing.
 * With "empty is fine", for saving a draft, it only looks at what is filled in.
 */
export function problemIn(step: number, draft: Draft, emptyIsFine: boolean): Problem | null {
  const problems: (Problem | false)[] = [];
  const check = (bad: boolean, field: string, message: string) => problems.push(bad && { field, message });
  const required = (empty: boolean, field: string, message: string) => check(empty && !emptyIsFine, field, message);
  const number = (text: string, min: number, max: number, field: string, message: string) => {
    const value = wholeNumber(text);
    check((text.trim() !== '' || !emptyIsFine) && (value === null || value < min || value > max), field, message);
  };

  const isMultiDay = draft.type === 'MultiDay';

  if (step === 1) {
    required(!draft.product, 'product', 'Choose App or Website.');
    required(draft.worksOn.length === 0, 'worksOn', 'Choose at least one.');
    required(!draft.name.trim(), 'name', 'Write the name.');
    required(!draft.link.trim(), 'link', 'Write the link.');
    check(draft.link.trim() !== '' && !isLink(fullLink(draft.link)), 'link', 'Write a full link, for example https://fitly.app');
    required(!draft.description.trim(), 'description', 'Write a short description.');
  }

  if (step === 2) {
    if (isMultiDay) number(draft.testDays, 2, 90, 'testDays', 'Write a number from 2 to 90.');

    const lastDay = Math.min(wholeNumber(draft.testDays) ?? 90, 90);
    const written = draft.tasks.filter(({ text }) => text.trim());
    required(written.length === 0, `task-${draft.tasks[0]?.key}`, isMultiDay ? 'Write at least one task.' : 'Write at least one step.');
    if (isMultiDay) {
      for (const { key, day } of written) number(day, 1, lastDay, `day-${key}`, `Write a day from 1 to ${lastDay}.`);
    }
  }

  if (step === 3) {
    required(draft.devices.length === 0, 'devices', 'Choose at least one.');
    for (const system of systemsWithVersion(draft.worksOn, draft.devices)) {
      const version = draft.versions[system]?.trim() ?? '';
      check(version !== '' && !/^\d{1,3}(\.\d{1,3})?$/.test(version), versionField(system), 'Write a number, for example 13 or 13.1.');
    }
    if (!isMultiDay) number(draft.daysToFinish, 1, 90, 'daysToFinish', 'Write a number from 1 to 90.');

    const budget = cents(draft.budget);
    required(!draft.budget.trim(), 'budget', 'Write your budget.');
    check(draft.budget.trim() !== '' && budget === null, 'budget', 'Write only the amount, for example 200 or 200.50.');
    check(budget !== null && (budget < 1 || budget > 10_000_000), 'budget', 'The budget can be from $0.01 to $100,000.');
    number(draft.testers, 1, 10_000, 'testers', 'Write a number from 1 to 10,000.');

    const testers = wholeNumber(draft.testers);
    check(!emptyIsFine && budget !== null && testers !== null && testers > 0 && payEach(budget, testers) === 0,
      'budget', 'This is too little: each tester would get nothing.');
  }

  return problems.find((problem) => problem !== false) ?? null;
}

export const versionField = (system: string) => `version-${system.replace(' ', '-')}`;

export const canAddTask = (draft: Draft) => draft.tasks.length < mostTasks;
export const canAddQuestion = (draft: Draft) => draft.questions.length < mostQuestions;

function isLink(text: string): boolean {
  try {
    const link = new URL(text);
    return /^https?:$/.test(link.protocol) && !link.username && !link.password && link.hostname.includes('.') && !/\s/.test(text);
  } catch {
    return false;
  }
}
