import { apiJson } from './client.js'

/**
 * @param {number|string} ticketId
 */
export function fetchCommentsForTicket(ticketId) {
  return apiJson(`/api/comments/ticket/${ticketId}`)
}

/**
 * @param {{ content: string, ticket: { ticketId: number }, user: { userId: number } }} comment
 */
export function createComment(comment) {
  return apiJson('/api/comments', {
    method: 'POST',
    body: JSON.stringify(comment),
  })
}
