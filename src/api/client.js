import { getAccessToken, isAccessTokenExpired } from '../auth/storage.js'
import { getApiBase } from '../config.js'

function joinUrl(path) {
  const base = getApiBase()
  if (!path.startsWith('/')) path = `/${path}`
  return `${base}${path}`
}

/** @type {null | (() => void)} */
let unauthorizedHandler = null

/** Register handler for 401 / expired session (set from a component under Router). */
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = typeof fn === 'function' ? fn : null
}

export class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

function extractErrorMessage(data, fallback) {
  if (typeof data === 'string' && data.trim()) return data
  if (data && typeof data === 'object') {
    const m = data.message ?? data.error ?? data.detail
    if (m != null && String(m).trim()) return String(m)
  }
  return fallback
}

function isLoginPost(path, method) {
  const p = path.split('?')[0]
  const m = String(method || 'GET').toUpperCase()
  return m === 'POST' && /\/api\/auth\/login\/?$/.test(p)
}

/**
 * @param {string} path
 * @param {RequestInit & { skipAuth?: boolean }} [init]
 * @returns {Promise<Response>}
 */
export async function apiFetch(path, init = {}) {
  const { skipAuth = false, ...rest } = init
  const url = joinUrl(path)
  const headers = new Headers(rest.headers)
  if (rest.body != null && typeof rest.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const loginPost = isLoginPost(path, rest.method)

  if (!skipAuth && !loginPost) {
    if (isAccessTokenExpired()) {
      unauthorizedHandler?.()
      throw new ApiError('Session expired', { status: 401 })
    }
    const token = getAccessToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  let res
  try {
    res = await fetch(url, { ...rest, headers })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Network error'
    throw new ApiError(`We couldn’t reach the server (${msg}). Check your connection and try again.`, {
      status: 0,
    })
  }

  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (res.status === 401 && !loginPost) {
    unauthorizedHandler?.()
    const msg = extractErrorMessage(data, 'Unauthorized')
    throw new ApiError(msg, { status: 401, body: data })
  }

  if (!res.ok) {
    const msg = extractErrorMessage(data, res.statusText || `HTTP ${res.status}`)
    throw new ApiError(msg, { status: res.status, body: data })
  }

  return { data, response: res }
}

/**
 * @param {string} path
 * @param {RequestInit & { skipAuth?: boolean }} [init]
 */
export async function apiJson(path, init = {}) {
  const { data } = await apiFetch(path, init)
  return data
}
