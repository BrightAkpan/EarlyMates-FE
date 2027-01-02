import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { LegalPage, Missing, type LegalSection } from '@/components/LegalPage';
import styles from '@/components/LegalPage.module.css';

// Search engines should not show a draft. Remove "robots" when the text is final.
export const metadata: Metadata = { title: 'Privacy policy', robots: { index: false } };

/*
 * This must match what the app really does. When you change what the app saves, sends or remembers, change this page too.
 * For now it also describes campaigns, tests and payments, which are not built yet: check those parts when they are.
 */
export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="31 December 2026" short={short} sections={sections} other={{ name: 'Terms of use', href: '/terms' }} />
  );
}

const help = <a href="mailto:help@earlymates.com">help@earlymates.com</a>;

const short = (
  <ul>
    <li>We use your data to run EarlyMates. We don&apos;t sell it and we don&apos;t show adverts.</li>
    <li>Publishers never see your email, unless you agree to share it for a test.</li>
    <li>You can see, correct or delete your data at any time. Write to {help}.</li>
  </ul>
);

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className={styles.table} tabIndex={0} role="group" aria-label={head.join(', ')}>
      <table>
        <thead><tr>{head.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Who we are',
    content: (
      <>
        <p>EarlyMates (earlymates.com) is run by <Missing>full legal name of the person or company</Missing>, <Missing>address</Missing>, Italy, VAT number <Missing>number</Missing>. We decide how your data is used, so we are the &quot;data controller&quot;.</p>
        <p>For any question about your data, write to {help}.</p>
      </>
    ),
  },
  {
    id: 'what',
    title: 'What data we have',
    content: (
      <>
        <h3>Your account</h3>
        <ul>
          <li>First and last name, email, country, and when you confirmed that you are 18 or older.</li>
          <li>Your account type, and your username and display name if you choose them.</li>
          <li>If you use a password, we save only a protected form of it. We can&apos;t read your password.</li>
          <li>If you use Google, we get your name, email and Google ID from Google. We never get your Google password.</li>
        </ul>
        <h3>Your devices</h3>
        <p>The brand, model, system and hardware of the devices you add. We may suggest the device you are using, from what your browser tells us. We save it only if you add it.</p>
        <h3>Campaigns and tests</h3>
        <ul>
          <li>Publishers: what you write in a campaign, and how you review tests.</li>
          <li>Testers: the tests you apply for and do, your answers, your results and, if a test asks for it, your screen recording.</li>
          <li>The rankings of publishers and testers.</li>
        </ul>
        <p>Before you record your screen, close anything private, such as messages and notifications.</p>
        <h3>Money</h3>
        <p>What goes in and out of your wallet. Our payment company <Missing>name of the payment company</Missing> handles your card and bank details. We don&apos;t see your full card number. For testers who earn money, tax rules can require more data, such as your address, date of birth and tax code.</p>
        <h3>Your IP address</h3>
        <p>We use it to guess your country when you sign up, and to stop people who guess passwords or send too many emails.</p>
      </>
    ),
  },
  {
    id: 'why',
    title: 'Why we use it',
    content: (
      <>
        <Table
          head={['What for', 'Legal reason']}
          rows={[
            ['Your account, campaigns, tests, wallet and the emails you need', 'Our contract with you'],
            ['Keeping EarlyMates safe, stopping cheating, rankings, and guessing your country', 'Our legitimate interest in a safe and simple service'],
            ['Invoices, tax reports and requests from authorities', 'The law requires it'],
            ['Giving your email to a publisher for one test', 'You agree when you apply. You can change your mind, but then you may have to leave the test'],
          ]}
        />
        <p>Some data is required, for example your email for an account. Without it, we can&apos;t give you that part of the service. Everything marked as optional is your choice.</p>
      </>
    ),
  },
  {
    id: 'who-sees',
    title: 'Who can see it',
    content: (
      <>
        <h3>Other people on EarlyMates</h3>
        <p>Other people see your display name. Without one, they see the username you chose. Without that, they see your first and last name. So choose a display name if you don&apos;t want to show your full name.</p>
        <p>If you publish a campaign, everyone on the internet can see this name, together with the name, description, price, requirements and steps of your campaign. Only testers you approve see the link and the test login.</p>
        <p>When you apply for a test, its publisher sees your name, your country, the device you chose, your rankings and the kinds of tests you did before.</p>
        <p>The publisher of a test you do also sees the device you used, your answers, your recording, your result and your ranking. They see your email only if you agreed to share it. Publishers must use this only for their test, and they are responsible for how they use it.</p>
        <h3>Companies that help us</h3>
        <Table
          head={['Who', 'What for', 'What they get']}
          rows={[
            ['Google', 'Login with Google, if you use it', 'That you log in to EarlyMates'],
            ['Hostinger', 'Sending our emails', 'Your email address and the message'],
            ['ipapi.co', 'Guessing your country at sign-up', 'Your IP address'],
            [<Missing key="host">hosting company</Missing>, 'Running the website and the database', 'All the data on this page, which they store for us'],
            [<Missing key="pay">payment company</Missing>, 'Payments and withdrawals', 'Payment and identity data'],
          ]}
        />
        <h3>Authorities</h3>
        <p>When the law requires it. For example, platforms must report to the Italian Revenue Agency (Agenzia delle Entrate) what some people earn through them.</p>
      </>
    ),
  },
  {
    id: 'where',
    title: 'Where your data is',
    content: (
      <p>We keep our database in <Missing>country, preferably in the EU</Missing>. Some of the companies above may use data outside the European Economic Area. Then we make sure your data stays protected, for example with the standard contracts of the European Commission. <Missing>check each company</Missing></p>
    ),
  },
  {
    id: 'how-long',
    title: 'How long we keep it',
    content: (
      <Table
        head={['What', 'How long']}
        rows={[
          ['Your account and devices', 'Until you delete them'],
          ['Screen recordings', <>Until <Missing key="days">number</Missing> days after the test is approved</>],
          ['Campaigns, answers and results', <><Missing key="time">time</Missing> after the campaign ends</>],
          ['Invoices and payments', 'As long as tax law requires, usually 10 years'],
          ['IP address, for safety', 'Up to 15 minutes'],
          ['IP address and the country we guessed', 'Up to 12 hours'],
          ['Backups and the logs of our hosting company', <Missing key="logs">time</Missing>],
        ]}
      />
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    content: (
      <>
        <p>We use only what the site needs to work. We have no advertising or tracking cookies, so you don&apos;t see a cookie banner.</p>
        <Table
          head={['Name', 'What for', 'How long']}
          rows={[
            ['earlymates_session', 'Keeps you logged in', '30 days after your last visit, or until you log out'],
            ['earlymates_google', 'Remembers you while you finish an account with Google', '30 minutes'],
            ['.AspNetCore.Correlation', 'Makes login with Google safe', '15 minutes'],
            ['theme', 'Remembers the light or dark theme. It stays in your browser and never comes to us', 'Until you delete it'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'computers',
    title: 'Decisions made by computers',
    content: (
      <>
        <p>Rankings are calculated by a computer, from the quality and honesty of your tests or campaigns. If a publisher doesn&apos;t review a test in time, it is approved automatically.</p>
        <p>A computer alone never decides to close your account or to refuse your money. If a decision affects you, you can ask a person at {help} to explain it and look at it again.</p>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    content: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>show you your data and give you a copy, also in a format that you can take to another service;</li>
          <li>correct it or delete it;</li>
          <li>use it less, or stop using it for our legitimate interests;</li>
          <li>stop something you agreed to before. What happened until then stays valid.</li>
        </ul>
        <p>Write to {help}. It&apos;s free, and we answer within one month. We may first check that it&apos;s really you.</p>
        <p>If you are not happy with our answer, you can complain to the Italian data protection authority, the <a href="https://www.garanteprivacy.it">Garante per la protezione dei dati personali</a>, or to the one in your country.</p>
      </>
    ),
  },
  {
    id: 'age',
    title: 'Only for adults',
    content: <p>EarlyMates is for people who are 18 or older. If we learn that someone younger has an account, we close it and delete the data.</p>,
  },
  {
    id: 'changes',
    title: 'Changes',
    content: <p>If we change something important on this page, we tell you by email or on the site before it starts. The date at the top shows the last change.</p>,
  },
];
