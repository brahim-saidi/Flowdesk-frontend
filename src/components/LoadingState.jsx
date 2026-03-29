import styles from './UiStates.module.css'

export default function LoadingState({ message = 'Loading…' }) {
  return (
    <div className={`${styles.card} ${styles.center}`} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden />
      <p className={styles.title}>{message}</p>
    </div>
  )
}
