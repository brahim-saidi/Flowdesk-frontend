/** Formats API date values (ISO string or numeric date array). */
export function formatDateTime(value) {
  if (value == null) return '—'
  if (typeof value === 'string') {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString()
  }
  if (Array.isArray(value) && value.length >= 3) {
    const [y, m, d, h = 0, min = 0, s = 0] = value
    const dt = new Date(y, (m ?? 1) - 1, d ?? 1, h, min, s)
    return Number.isNaN(dt.getTime()) ? '—' : dt.toLocaleString()
  }
  return String(value)
}
