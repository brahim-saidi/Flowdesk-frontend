import styles from './UiStates.module.css'

export default function EmptyState({ title, description, action }) {
  return (
    <div className={`${styles.card} ${styles.center}`}>
      <h2 className={styles.title}>{title}</h2>
      {description ? <p className={styles.text}>{description}</p> : null}
      {action}
    </div>
  )
}
