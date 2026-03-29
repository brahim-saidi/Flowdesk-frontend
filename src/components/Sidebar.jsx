import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import styles from './Sidebar.module.css'

const baseItems = [
  { to: '/', label: 'All tickets', end: true, icon: 'tickets' },
  { to: '/tickets/new', label: 'New ticket', end: false, icon: 'plus' },
]

function Icon({ name }) {
  if (name === 'tickets') {
    return (
      <svg className={styles.linkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    )
  }
  if (name === 'plus') {
    return (
      <svg className={styles.linkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M12 5v14M5 12h14" />
      </svg>
    )
  }
  if (name === 'users') {
    return (
      <svg className={styles.linkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    )
  }
  if (name === 'logout') {
    return (
      <svg className={styles.linkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
      </svg>
    )
  }
  return null
}

export default function Sidebar({ mobileOpen, onNavigate }) {
  const { logout, isItSupport } = useAuth()

  const adminItems = isItSupport ? [{ to: '/admin/users', label: 'Users', end: false, icon: 'users' }] : []
  const navItems = [...baseItems, ...adminItems]

  function linkClass({ isActive }) {
    return `${styles.link} ${isActive ? styles.linkActive : ''}`
  }

  return (
    <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`} aria-label="Main navigation">
      <div className={styles.sidebarHeader}>
        <div className={styles.logo}>
          <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3 13h2v8H3v-8zm4-6h2v14H7V7zm4-4h2v18h-2V3zm4 8h2v10h-2V11zm4-4h2v14h-2V7z" />
          </svg>
          <span>Flowdesk</span>
        </div>
      </div>
      <nav className={styles.nav}>
        {navItems.map(({ to, label, end, icon }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={onNavigate}>
            <Icon name={icon} />
            <span>{label}</span>
          </NavLink>
        ))}
        <hr className={styles.sep} />
        <button type="button" className={`${styles.link} ${styles.logout}`} onClick={() => { logout(); onNavigate?.() }}>
          <Icon name="logout" />
          <span>Log out</span>
        </button>
      </nav>
      <div className={styles.footer}>Stay on top of every request</div>
    </aside>
  )
}
