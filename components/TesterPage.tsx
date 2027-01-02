import { SidePage, type MenuItem, type SidePageProps } from './SidePage';

const menu: MenuItem[] = [
  {
    name: 'Dashboard',
    href: '/tester',
    icon: <><rect x="3.5" y="3.5" width="7" height="9" rx="2" /><rect x="13.5" y="3.5" width="7" height="5" rx="2" /><rect x="13.5" y="11.5" width="7" height="9" rx="2" /><rect x="3.5" y="15.5" width="7" height="5" rx="2" /></>,
  },
  {
    name: 'Find tests',
    href: '/',
    icon: <><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></>,
  },
  {
    name: 'My devices',
    href: '/devices',
    icon: <><rect x="6.5" y="2.5" width="11" height="19" rx="3" /><path d="M11 18.5h2" /></>,
  },
  {
    name: 'Account type',
    href: '/account-type',
    icon: <><circle cx="12" cy="8" r="4.5" /><path d="M4 20.5c.8-3.8 4-5.5 8-5.5s7.2 1.7 8 5.5" /></>,
  },
];

/** The frame of every tester page. */
export const TesterPage = (props: SidePageProps) => <SidePage {...props} mode="Tester" menu={menu} />;
