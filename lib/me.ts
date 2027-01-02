/** What people use EarlyMates for. The same words as in the backend, see AccountType in User.cs. */
export type AccountType = 'Tester' | 'Publisher' | 'Both';

/** The person who is logged in: the answer of GET /api/me. */
export type Me = {
  id: string;
  username: string;
  visibleName: string;
  email: string;
  emailVerified: boolean;
  /** Empty until they choose. They can skip this after creating the account. */
  accountType: AccountType | null;
};

/** People with "Both" are testers and publishers. */
export const isTester = (me: Me) => me.accountType === 'Tester' || me.accountType === 'Both';
export const isPublisher = (me: Me) => me.accountType === 'Publisher' || me.accountType === 'Both';

/** People with "Both" start as a tester, and can switch there. */
export const dashboardOf = (me: Me) => (me.accountType === 'Publisher' ? '/dashboard' : '/tester');
