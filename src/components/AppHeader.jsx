import { useAuth } from '../auth/useAuth.js'
import styles from './AppHeader.module.css'

function initials(username) {
  const n = (username || '?').trim()
  const parts = n.split(/[.\s\-_]/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return n.slice(0, 2).toUpperCase()
}

function formatRole(role) {
  if (!role) return 'User'
  return String(role).replace(/_/g, ' ')
}

export default function AppHeader({ onMenuClick }) {
  const { user } = useAuth()
  const username = user?.username ?? ''
  const roleLabel = formatRole(user?.role)

  return (
    <header className={styles.topbar}>
      <div className={styles.welcome}>
        <button type="button" className={styles.menuBtn} aria-label="Open menu" onClick={onMenuClick}>
          <span aria-hidden>☰</span>
        </button>
        <h1>
          <svg className={styles.welcomeIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
          Hello, {username || 'there'}
        </h1>
      </div>
      <div className={styles.userInfo}>
        <div className={styles.avatar} aria-hidden>
          {initials(username)}
        </div>
        <div className={styles.details}>
          <p className={styles.name}>{username || 'Signed in'}</p>
          <span className={styles.role}>{roleLabel}</span>
        </div>
      </div>
    </header>
  )
}
