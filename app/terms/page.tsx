import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, Missing, type LegalSection } from '@/components/LegalPage';

// Search engines should not show a draft. Remove "robots" when the text is final.
export const metadata: Metadata = { title: 'Terms of use', robots: { index: false } };

/* The rules follow the decisions in CLAUDE.md. When a decision changes, change this page too. */
export default function Terms() {
  return (
    <LegalPage title="Terms of use" updated="31 December 2026" short={short} sections={sections} other={{ name: 'Privacy policy', href: '/privacy' }} />
  );
}

const help = <a href="mailto:help@earlymates.com">help@earlymates.com</a>;

const short = (
  <ul>
    <li>Publishers pay testers to try their apps and websites. EarlyMates brings them together.</li>
    <li>Joining EarlyMates is free. Publishers pay the whole budget of a campaign, plus our fee, before it starts.</li>
    <li>Testers are paid when a test is approved. A rejection needs a reason, and testers can dispute it.</li>
    <li>Be honest. Never cheat, and never ask for a paid rating or review in a store.</li>
  </ul>
);

const sections: LegalSection[] = [
  {
    id: 'about',
    title: 'About these terms',
    content: (
      <>
        <p>These terms are the agreement between you and <Missing>full legal name of the person or company</Missing>, <Missing>address</Missing>, Italy, VAT number <Missing>number</Missing> (&quot;we&quot;), who runs EarlyMates at earlymates.com. By creating an account, you agree to them.</p>
        <p>Our <Link href="/privacy">privacy policy</Link> explains how we use your data.</p>
        <p>You can write to us at {help}, in English or Italian. Authorities can use the same address.</p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Your account',
    content: (
      <ul>
        <li>You must be 18 or older.</li>
        <li>Give your real name and correct information, and keep it up to date.</li>
        <li>One person has one account. You can be a tester, a publisher or both with it, and you can change this later.</li>
        <li>Keep your password secret. If you think someone else uses your account, tell us right away.</li>
        <li>You must verify your email before you join a test, create a campaign or withdraw money.</li>
      </ul>
    ),
  },
  {
    id: 'role',
    title: 'What EarlyMates does',
    content: (
      <>
        <p>We give publishers a place to describe a test, and testers a place to find one. We hold the budget, keep the results together and help when people disagree.</p>
        <p>Testers decide freely which tests they join, when and how often. Nobody has to accept a test, and saying no has no bad effect. The publisher decides what to test. <Missing>a lawyer must check what the Italian law on platform work, Legislative Decree 208/2026, means for testers</Missing></p>
      </>
    ),
  },
  {
    id: 'publishers',
    title: 'Rules for publishers',
    content: (
      <>
        <p>You must:</p>
        <ul>
          <li>own the product you want tested, or have permission to test it;</li>
          <li>describe the product and the steps honestly and clearly, and say it before people join if they need to share their email or record their screen;</li>
          <li>review each test fairly and in time;</li>
          <li>use what testers give you only for your test, and follow data protection law;</li>
          <li>follow the rules of the app stores. For example, Apple doesn&apos;t allow paid tests with TestFlight.</li>
        </ul>
        <p>You must never:</p>
        <ul>
          <li>ask for a rating, a review or a purchase in a store;</li>
          <li>ask for passwords, card details, identity documents or other private data that the test doesn&apos;t need;</li>
          <li>give a test login that is your own real account;</li>
          <li>offer anything illegal, harmful, sexual, hateful or misleading, or anything with viruses or hidden functions.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'testers',
    title: 'Rules for testers',
    content: (
      <ul>
        <li>Do the test yourself, on a real device that you really have.</li>
        <li>Follow the steps and tell the truth about what you find, good or bad.</li>
        <li>Don&apos;t use bots, copied answers, false recordings or more than one account.</li>
        <li>Many products are not public yet. Keep what you see secret, unless the publisher says you can share it or it is already public.</li>
        <li>Don&apos;t copy the product or try to break it, unless the test asks you to.</li>
        <li>Before you record your screen, close anything private. Don&apos;t record other people.</li>
      </ul>
    ),
  },
  {
    id: 'tests',
    title: 'How a test works',
    content: (
      <>
        <p>There are two kinds: a test that you do once, and a test over several days. The campaign says which one it is, how long it takes, which devices it needs and how much it pays.</p>
        <p>Testers apply for a test, and the publisher chooses who can do it. After you are approved, you see the link and can start. The days to finish count from that moment. The publisher doesn&apos;t have to give a reason for not choosing someone.</p>
        <p>In a test over several days, you are paid if you stay for all the days and do the tasks. If you leave early, you are not paid, and another tester can take your place from day 1.</p>
      </>
    ),
  },
  {
    id: 'review',
    title: 'Approving and rejecting',
    content: (
      <>
        <ul>
          <li>The publisher reviews every test and decides if it was successful.</li>
          <li>If the publisher doesn&apos;t review it within <Missing>number</Missing> days, it is approved automatically.</li>
          <li>To reject a test, the publisher must give a reason. An honest opinion that the publisher doesn&apos;t like is not a reason.</li>
          <li>The tester can dispute a rejection within <Missing>number</Missing> days.</li>
        </ul>
        <p>In a dispute, a person at EarlyMates looks at the test and at what both sides say, and explains the decision. You can still go to court or to a consumer organisation.</p>
      </>
    ),
  },
  {
    id: 'money',
    title: 'Money',
    content: (
      <>
        <h3>Publishers</h3>
        <ul>
          <li>You pay the whole budget and our fee before the campaign starts. We show you the total first.</li>
          <li>Our fee is <Missing>fee, and whether it includes VAT</Missing>.</li>
          <li>We hold the budget until each test is approved.</li>
          <li>Budget that isn&apos;t used, and campaigns you cancel: <Missing>refund rules</Missing>.</li>
        </ul>
        <h3>Testers</h3>
        <ul>
          <li>When a test is approved, the money goes to your wallet.</li>
          <li>You can withdraw it at any time. You pay the cost of the withdrawal, and we show it before you confirm.</li>
          <li>You are responsible for your taxes. The law can require us to ask for your tax data and to report what you earned.</li>
        </ul>
        <p>If you are a consumer, you may have 14 days to change your mind about a purchase. <Missing>a lawyer must check this right and its exceptions</Missing></p>
      </>
    ),
  },
  {
    id: 'rankings',
    title: 'Rankings',
    content: <p>Testers and publishers get a ranking for quality and honesty. It is based on <Missing>what counts, and how much</Missing>. If you think your ranking is wrong, write to {help} and a person will check it.</p>,
  },
  {
    id: 'content',
    title: 'What you write and record',
    content: (
      <>
        <p>What you add to EarlyMates stays yours. You allow us to store it and show it to the people who need it, only to run the service.</p>
        <p>When a test is approved, the publisher may use the tester&apos;s answers and recording to improve the product. The publisher may not make a recording public without the tester&apos;s permission.</p>
      </>
    ),
  },
  {
    id: 'report',
    title: 'Reporting a problem',
    content: (
      <>
        <p>If you see something illegal or against these rules, write to {help}. Tell us where it is and what is wrong. We confirm that we got your message, and we tell you what we decide.</p>
        <p>We can hide a campaign or a message, stop a payment while we check it, or limit or close an account. How strict we are depends on how serious it is. A person decides, not only a computer. We tell you what we did and why, unless the law doesn&apos;t allow it, and you can ask us to look at it again.</p>
      </>
    ),
  },
  {
    id: 'promise',
    title: 'What we can and can’t promise',
    content: (
      <>
        <p>We work to keep EarlyMates running and safe, but it may sometimes stop or have mistakes. We can&apos;t promise that:</p>
        <ul>
          <li>a campaign finds enough testers, or a test finds every problem;</li>
          <li>an app store accepts your app;</li>
          <li>an early product works well. Testers should save important data before they install one.</li>
        </ul>
        <p>Nothing here takes away rights that the law gives you, or our responsibility when the law doesn&apos;t let us limit it. <Missing>a lawyer must add the limits of responsibility</Missing></p>
      </>
    ),
  },
  {
    id: 'end',
    title: 'Closing your account',
    content: (
      <>
        <p>You can close your account at any time by writing to {help}. First finish or cancel your running tests and campaigns. Money that you earned stays yours, and you can withdraw it.</p>
        <p>We can close your account if you seriously or repeatedly break these rules. We tell you the reason in writing.</p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    content: <p>If we change something important, we tell you by email at least <Missing>number</Missing> days before. If you don&apos;t agree, you can close your account before the change starts. Campaigns that are already running keep the old terms.</p>,
  },
  {
    id: 'law',
    title: 'Law and courts',
    content: <p>Italian law applies. If you are a consumer, you also keep the protection of the law of the country where you live, and you can use the courts there. For everyone else, the courts of <Missing>city</Missing> decide.</p>,
  },
];
