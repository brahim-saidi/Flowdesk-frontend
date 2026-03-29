import { apiJson } from './client.js'

/**
 * POST /api/auth/login — no Authorization header.
 * @param {string} username
 * @param {string} password
 */
export function loginRequest(username, password) {
  return apiJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
    skipAuth: true,
  })
}
