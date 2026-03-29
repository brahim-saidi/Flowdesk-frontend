import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setUnauthorizedHandler } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'

/**
 * Registers global 401 / expired-session handling with the API client (must sit under Router + AuthProvider).
 */
export default function AuthSessionBridge() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout()
      navigate('/login', { replace: true, state: { from: window.location.pathname } })
    })
    return () => setUnauthorizedHandler(null)
  }, [logout, navigate])

  return null
}
