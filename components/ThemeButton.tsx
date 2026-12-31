'use client';

import styles from './ThemeButton.module.css';

/** Switches between Sky and Midnight. The browser remembers the choice. */
export function ThemeButton() {
  function changeTheme() {
    const html = document.documentElement;
    const isMidnight = html.dataset.theme === 'midnight';

    if (isMidnight) delete html.dataset.theme;
    else html.dataset.theme = 'midnight';

    try {
      localStorage.setItem('theme', isMidnight ? 'sky' : 'midnight');
    } catch {
      // The browser blocks storage: the theme still changes, but is not remembered.
    }
  }

  return (
    <button type="button" className={styles.button} onClick={changeTheme} aria-label="Change theme" title="Change theme">
      <svg className={styles.moon} aria-hidden="true" viewBox="0 0 24 24">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z" />
      </svg>
      <svg className={styles.sun} aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M4.9 4.900l1.8 1.800M17.3 17.300l1.8 1.800M4.9 19.100l1.8-1.800M17.3 6.700l1.8-1.8" />
      </svg>
    </button>
  );
}
