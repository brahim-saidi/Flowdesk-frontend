import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export default function RequireItSupport({ children }) {
  const { isItSupport } = useAuth()

  if (!isItSupport) {
    return <Navigate to="/" replace />
  }

  return children
}
