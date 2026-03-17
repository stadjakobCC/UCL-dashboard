import styles from './ErrorBanner.module.css';

export default function ErrorBanner({ message }) {
  return (
    <div className={styles.banner}>
      <span className={styles.icon}>⚠</span>
      <div>
        <p className={styles.title}>Failed to load data</p>
        <p className={styles.detail}>{message}</p>
        <p className={styles.hint}>
          Check your API key and network connection. Free tier allows 10 requests/minute.
        </p>
      </div>
    </div>
  );
}
