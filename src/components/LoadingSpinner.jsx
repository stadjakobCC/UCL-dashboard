import styles from './LoadingSpinner.module.css';

export default function LoadingSpinner({ message = 'Loading data...' }) {
  return (
    <div className={styles.container}>
      <div className={styles.spinner}>
        <div className={styles.ball}></div>
        <div className={styles.ball}></div>
        <div className={styles.ball}></div>
      </div>
      <p className={styles.message}>{message}</p>
    </div>
  );
}
