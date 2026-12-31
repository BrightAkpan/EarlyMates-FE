import styles from './ExampleChat.module.css';

/** The chat next to the sign-up form. It greets people with the name that others will see. */
export function SignUpChat({ name }: { name: string }) {
  return (
    <aside className={styles.chat} aria-label="Example of a test">
      <p className={styles.question}>{name ? `Hi ${name}!` : 'Hi!'} Do you want to test my app?</p>
      <p className={styles.answer}>Sure. What should I try?</p>
      <p className={styles.question}>Create an account, add a photo and record your screen. It pays $4.00.</p>
      <p className={styles.imIn}>I&apos;m in</p>
    </aside>
  );
}
