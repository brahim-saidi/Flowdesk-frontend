import styles from './UiStates.module.css'

export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className={`${styles.card} ${styles.center} ${styles.errorBox}`} role="alert">
      <h2 className={styles.title}>{title}</h2>
      {message ? <p className={styles.text}>{message}</p> : null}
      {onRetry ? (
        <button type="button" className={styles.retry} onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  )
}
