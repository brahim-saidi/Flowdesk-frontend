import { apiJson } from './client.js'

/**
 * @param {number|string} ticketId
 */
export function fetchAuditLogsForTicket(ticketId) {
  return apiJson(`/api/audit-logs/ticket/${ticketId}`)
}
