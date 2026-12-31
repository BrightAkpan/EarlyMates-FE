import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/onest';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'EarlyMates', template: '%s | EarlyMates' },
  description: 'Test apps and websites before launch and get paid.',
};

// Runs before the page is drawn, so a Midnight user never sees a flash of Sky.
const applySavedTheme = `
try {
  if (localStorage.getItem('theme') === 'midnight') document.documentElement.dataset.theme = 'midnight';
} catch {}
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script above can change <html> before React starts, so React must not complain about it.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
