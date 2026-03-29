import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader.jsx'
import Sidebar from './Sidebar.jsx'
import styles from './AppShell.module.css'

export default function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isNarrow, setIsNarrow] = useState(
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 900px)').matches : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const onChange = () => {
      setIsNarrow(mq.matches)
      if (!mq.matches) setMobileMenuOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const closeMobile = useCallback(() => setMobileMenuOpen(false), [])
  const toggleMobile = useCallback(() => {
    setMobileMenuOpen((o) => !o)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen || !isNarrow) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileMenuOpen, isNarrow])

  return (
    <div className={styles.root}>
      {isNarrow && mobileMenuOpen && (
        <button type="button" className={`${styles.backdrop} ${styles.backdropVisible}`} aria-label="Close menu" onClick={closeMobile} />
      )}
      <Sidebar mobileOpen={isNarrow && mobileMenuOpen} onNavigate={closeMobile} />
      <div className={styles.mainWrap}>
        <AppHeader onMenuClick={isNarrow ? toggleMobile : undefined} />
        <div className="app-page-gradient">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
