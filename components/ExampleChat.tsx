import styles from './ExampleChat.module.css';

/** Shows how EarlyMates works: Anna asks, a tester tests, the money arrives. Computer screens only. */
export function ExampleChat() {
  return (
    <aside className={styles.chat} aria-label="Example of a test">
      <div className={styles.publisher}>
        <div className={styles.avatar} aria-hidden="true">A</div>
        <div className={styles.publisherMessages}>
          <p className={styles.question}>My app is almost ready. Can you test it?</p>
          <div className={styles.campaign}>
            <strong>Anna&apos;s app</strong>
            <p>Create an account, add a photo and record your screen.</p>
            <div className={styles.earn}>
              <span>You earn</span>
              <b>$4.00</b>
            </div>
          </div>
        </div>
      </div>

      <p className={styles.answer}>Done! Recording sent.</p>

      <div className={styles.money}>
        <b>+$4.00</b>
        <p>Anna approved it. It&apos;s in your wallet.</p>
      </div>
    </aside>
  );
}
