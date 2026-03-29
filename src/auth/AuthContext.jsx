import { useCallback, useMemo, useState } from 'react'
import { loginRequest } from '../api/authApi.js'
import { isItSupportRole } from '../constants/roles.js'
import { AuthContext } from './context.js'
import { clearSession, readSession, writeSession } from './storage.js'

function sessionToUser(s) {
  if (!s?.accessToken || s.userId == null) return null
  return {
    userId: s.userId,
    username: s.username,
    role: s.role,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => sessionToUser(readSession()))

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  const login = useCallback(async (username, password) => {
    const u = String(username).trim()
    if (!u || !password) {
      throw new Error('Username and password are required.')
    }

    const data = await loginRequest(u, password)
    const accessToken = data?.accessToken
    if (!accessToken) {
      throw new Error('Invalid response: missing accessToken')
    }

    const expiresInMs = Number(data.expiresInMs)
    const expiresAt =
      Number.isFinite(expiresInMs) && expiresInMs > 0 ? Date.now() + expiresInMs : undefined

    writeSession({
      accessToken: String(accessToken),
      tokenType: data.tokenType != null ? String(data.tokenType) : 'Bearer',
      expiresInMs: Number.isFinite(expiresInMs) ? expiresInMs : undefined,
      expiresAt,
      userId: data.userId,
      username: String(data.username ?? u),
      role: String(data.role ?? ''),
    })

    setUser({
      userId: data.userId,
      username: String(data.username ?? u),
      role: String(data.role ?? ''),
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAuthenticated: !!user,
      isItSupport: isItSupportRole(user?.role),
    }),
    [user, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
