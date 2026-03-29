import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchTickets } from '../api/tickets.js'
import { ApiError } from '../api/client.js'
import { STATUSES, STATUS_LABELS } from '../constants/enums.js'
import { formatDateTime } from '../utils/dateFormat.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge.jsx'
import styles from './TicketListPage.module.css'

export default function TicketListPage() {
  const [tickets, setTickets] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTickets()
      setTickets(Array.isArray(data) ? data : [])
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Unexpected error'
      setError(msg)
      setTickets(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    if (!tickets) return []
    let list = tickets
    if (statusFilter !== 'ALL') {
      list = list.filter((t) => t.status === statusFilter)
    }
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (t) =>
          String(t.title ?? '')
            .toLowerCase()
            .includes(q) ||
          String(t.description ?? '')
            .toLowerCase()
            .includes(q)
      )
    }
    return [...list].sort((a, b) => {
      const ta = a.createdAt
      const tb = b.createdAt
      return String(tb).localeCompare(String(ta))
    })
  }, [tickets, statusFilter, query])

  if (loading) return <LoadingState message="Loading tickets…" />
  if (error)
    return (
      <ErrorState
        title="Could not load tickets"
        message={error}
        onRetry={load}
      />
    )

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Tickets</h1>
          <p className={styles.lead}>Search, filter, and open anything on your board in seconds.</p>
        </div>
      </header>

      <div className={styles.toolbar}>
        <label className="sr-only" htmlFor="ticket-search">
          Search tickets
        </label>
        <input
          id="ticket-search"
          className={styles.search}
          type="search"
          placeholder="Search title or description…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />
        <div className={styles.chips} role="group" aria-label="Filter by status">
          <button
            type="button"
            className={`${styles.chip} ${statusFilter === 'ALL' ? styles.chipActive : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All
          </button>
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              className={`${styles.chip} ${statusFilter === s ? styles.chipActive : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {STATUS_LABELS[s] ?? s}
            </button>
          ))}
        </div>
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          description="Create your first ticket and it will show up in this list."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matches"
          description="Try another search or status filter."
        />
      ) : (
        <ul className={styles.list}>
          {filtered.map((t) => (
            <li key={t.ticketId}>
              <Link className={styles.cardLink} to={`/tickets/${t.ticketId}`}>
                <article className={styles.card}>
                  <div className={styles.cardTop}>
                    <h2 className={styles.cardTitle}>{t.title || `Ticket #${t.ticketId}`}</h2>
                    <div className={styles.meta}>
                      <StatusBadge status={t.status} />
                      <PriorityBadge priority={t.priority} />
                      <CategoryBadge category={t.category} />
                    </div>
                  </div>
                  {t.description ? <p className={styles.desc}>{t.description}</p> : null}
                  <div className={styles.footer}>
                    <span>#{t.ticketId}</span>
                    {t.createdAt ? (
                      <>
                        {' · '}
                        <span>{formatDateTime(t.createdAt)}</span>
                      </>
                    ) : null}
                    {t.assignedUser?.username ? (
                      <>
                        {' · '}
                        <span>Assigned: {t.assignedUser.username}</span>
                      </>
                    ) : null}
                  </div>
                </article>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
