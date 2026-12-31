import type { DeviceType } from '@/lib/devices';
import styles from './devices.module.css';

/** A simple drawing of a phone, a tablet, a watch or a computer, in the colours of the theme. */
export function DevicePicture({ type }: { type: DeviceType }) {
  return (
    <svg className={styles.picture} viewBox="0 0 64 64" aria-hidden="true">
      {type === 'Mobile' && (
        <>
          <rect className={styles.body} x="17" y="5" width="30" height="54" rx="8" />
          <rect className={styles.screen} x="21" y="10" width="22" height="44" rx="4" />
          <circle className={styles.dot} cx="32" cy="42" r="5" />
        </>
      )}
      {type === 'Tablet' && (
        <>
          <rect className={styles.body} x="10" y="5" width="44" height="54" rx="7" />
          <rect className={styles.screen} x="15" y="10" width="34" height="44" rx="3" />
          <circle className={styles.dot} cx="32" cy="42" r="5" />
        </>
      )}
      {type === 'SmartWatch' && (
        <>
          <path className={styles.strap} d="M22 4h20l3 18H19zM22 60h20l3-18H19z" />
          <rect className={styles.body} x="14" y="14" width="36" height="36" rx="12" />
          <rect className={styles.screen} x="19" y="19" width="26" height="26" rx="8" />
          <circle className={styles.dot} cx="32" cy="32" r="5" />
        </>
      )}
      {type === 'Computer' && (
        <>
          <rect className={styles.body} x="9" y="12" width="46" height="33" rx="6" />
          <rect className={styles.screen} x="14" y="17" width="36" height="23" rx="3" />
          <circle className={styles.dot} cx="32" cy="28" r="5" />
          <path className={styles.body} d="M3 48h58v1a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
        </>
      )}
    </svg>
  );
}
