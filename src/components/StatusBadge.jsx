import styles from './StatusBadge.module.css'
import { STATUS_LABELS, PRIORITY_LABELS, CATEGORY_LABELS } from '../constants/enums.js'

export function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] ?? status ?? '—'
  const cls =
    status === 'NEW' ? styles.new : status === 'IN_PROGRESS' ? styles.progress : styles.resolved
  return (
    <span className={`${styles.badge} ${cls}`} title={status}>
      {label}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const label = PRIORITY_LABELS[priority] ?? priority ?? '—'
  const cls =
    priority === 'HIGH' ? styles.priorityHigh : priority === 'MEDIUM' ? styles.priorityMed : styles.priorityLow
  return (
    <span className={`${styles.badge} ${cls}`}>{label}</span>
  )
}

export function CategoryBadge({ category }) {
  const label = CATEGORY_LABELS[category] ?? category ?? '—'
  return <span className={`${styles.badge} ${styles.priorityLow}`}>{label}</span>
}
