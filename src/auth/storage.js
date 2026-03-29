/** JWT session in sessionStorage (tab-scoped). The API client reads the token for Bearer auth. */
const KEY = 'ticketdesk_jwt_session'

/**
 * @typedef {object} JwtSession
 * @property {string} accessToken
 * @property {string} [tokenType]
 * @property {number} [expiresInMs]
 * @property {number} [expiresAt] — epoch ms when access token should be treated as expired (client-side)
 * @property {number} userId
 * @property {string} username
 * @property {string} role
 */

/**
 * @returns {JwtSession | null}
 */
export function readSession() {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data && typeof data.accessToken === 'string' && data.userId != null && data.username != null) {
      return data
    }
  } catch {
    /* ignore */
  }
  return null
}

/** @param {JwtSession} session */
export function writeSession(session) {
  sessionStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  sessionStorage.removeItem(KEY)
}

export function getAccessToken() {
  const s = readSession()
  return s?.accessToken ?? null
}

/**
 * Client-side expiry check (optional; server remains source of truth via 401).
 * @returns {boolean}
 */
export function isAccessTokenExpired() {
  const s = readSession()
  if (!s?.expiresAt) return false
  return Date.now() >= s.expiresAt
}
