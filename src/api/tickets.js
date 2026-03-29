import { apiJson } from './client.js'

export function fetchTickets() {
  return apiJson('/api/tickets')
}

/**
 * @param {number|string} ticketId
 */
export function fetchTicketById(ticketId) {
  return apiJson(`/api/tickets/${ticketId}`)
}

/**
 * @param {object} payload — TicketCreationDTO
 */
export function createTicket(payload) {
  return apiJson('/api/tickets', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/**
 * @param {number|string} ticketId
 * @param {string} newStatus — NEW | IN_PROGRESS | RESOLVED
 */
export function updateTicketStatus(ticketId, newStatus) {
  const q = new URLSearchParams({ newStatus })
  return apiJson(`/api/tickets/${ticketId}/status?${q.toString()}`, {
    method: 'PUT',
  })
}
