import { apiJson } from './client.js'

export function fetchAdminUsers() {
  return apiJson('/api/admin/users')
}

/**
 * @param {{ username: string, password: string, email: string, role: string }} payload
 */
export function createAdminUser(payload) {
  return apiJson('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/**
 * @param {number|string} userId
 */
export function deleteAdminUser(userId) {
  return apiJson(`/api/admin/users/${userId}`, {
    method: 'DELETE',
  })
}
