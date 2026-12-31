import styles from './GoogleButton.module.css';

/** For login and sign-up: Google tells the backend who the person is, and the backend knows if they are new. */
export function GoogleButton() {
  return (
    // A normal link, not <Link>: it leaves this site and goes to Google.
    <a className={styles.button} href="/api/auth/google">
      <img src="/google.svg" alt="" width={20} height={20} />
      Continue with Google
    </a>
  );
}
