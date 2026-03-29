import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchTicketById, updateTicketStatus } from '../api/tickets.js'
import { fetchCommentsForTicket, createComment } from '../api/comments.js'
import { fetchAuditLogsForTicket } from '../api/auditLogs.js'
import { ApiError } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'
import { STATUSES, STATUS_LABELS } from '../constants/enums.js'
import { formatDateTime } from '../utils/dateFormat.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/StatusBadge.jsx'
import styles from './TicketDetailPage.module.css'

export default function TicketDetailPage() {
  const { user } = useAuth()
  const { ticketId } = useParams()
  const id = ticketId

  const [ticket, setTicket] = useState(null)
  const [comments, setComments] = useState(null)
  const [auditLogs, setAuditLogs] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [statusDraft, setStatusDraft] = useState('')
  const [statusSaving, setStatusSaving] = useState(false)
  const [statusErr, setStatusErr] = useState(null)

  const [commentText, setCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentErr, setCommentErr] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    setStatusErr(null)
    setCommentErr(null)
    try {
      const t = await fetchTicketById(id)
      setTicket(t)
      setStatusDraft(t?.status ?? 'NEW')
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Unexpected error'
      setError(msg)
      setTicket(null)
      setComments(null)
      setAuditLogs(null)
      setLoading(false)
      return
    }
    try {
      const c = await fetchCommentsForTicket(id)
      setComments(Array.isArray(c) ? c : [])
    } catch {
      setComments([])
    }
    try {
      const a = await fetchAuditLogsForTicket(id)
      setAuditLogs(Array.isArray(a) ? a : [])
    } catch {
      setAuditLogs([])
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function onSaveStatus() {
    if (!ticket || !statusDraft || statusDraft === ticket.status) return
    setStatusSaving(true)
    setStatusErr(null)
    try {
      const updated = await updateTicketStatus(ticket.ticketId, statusDraft)
      setTicket((prev) =>
        prev
          ? {
              ...prev,
              status: updated?.status ?? statusDraft,
            }
          : prev
      )
    } catch (e) {
      setStatusErr(e instanceof ApiError ? e.message : 'Could not update status')
    } finally {
      setStatusSaving(false)
    }
  }

  async function onAddComment(e) {
    e.preventDefault()
    setCommentErr(null)
    const text = commentText.trim()
    const uid = user?.userId != null ? Number(user.userId) : NaN
    if (!text) {
      setCommentErr('Comment cannot be empty.')
      return
    }
    if (!Number.isFinite(uid) || uid < 1) {
      setCommentErr('Your account is missing a user id. Please sign out and sign in again.')
      return
    }
    setCommentSubmitting(true)
    try {
      await createComment({
        content: text,
        ticket: { ticketId: Number(ticket.ticketId) },
        user: { userId: uid },
      })
      setCommentText('')
      const list = await fetchCommentsForTicket(id)
      setComments(Array.isArray(list) ? list : [])
    } catch (err) {
      setCommentErr(err instanceof ApiError ? err.message : 'Failed to add comment')
    } finally {
      setCommentSubmitting(false)
    }
  }

  if (loading) return <LoadingState message="Loading ticket…" />
  if (error || !ticket)
    return (
      <>
        <Link className={styles.back} to="/">
          ← Back to tickets
        </Link>
        <ErrorState title="Ticket not available" message={error ?? 'Not found'} onRetry={load} />
      </>
    )

  const embeddedComments = Array.isArray(ticket.comments) ? ticket.comments : []
  const displayComments =
    comments && comments.length > 0 ? comments : embeddedComments.length > 0 ? embeddedComments : comments ?? []

  return (
    <>
      <Link className={styles.back} to="/">
        ← Back to tickets
      </Link>

      <div className={styles.grid}>
        <div className={styles.mainCard}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{ticket.title || `Ticket #${ticket.ticketId}`}</h1>
            <div className={styles.badges}>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <CategoryBadge category={ticket.category} />
            </div>
          </div>
          <p className={styles.meta}>
            <strong>#{ticket.ticketId}</strong>
            {ticket.createdAt ? (
              <>
                {' · '}
                Opened {formatDateTime(ticket.createdAt)}
              </>
            ) : null}
          </p>
          {ticket.description ? (
            <div className={styles.body}>{ticket.description}</div>
          ) : (
            <p className={styles.meta}>No description provided.</p>
          )}
          {(ticket.createdBy?.username || ticket.assignedUser?.username) && (
            <div className={styles.meta}>
              {ticket.createdBy?.username ? (
                <p className={styles.userLine}>Created by: {ticket.createdBy.username}</p>
              ) : null}
              {ticket.assignedUser?.username ? (
                <p className={styles.userLine}>Assigned to: {ticket.assignedUser.username}</p>
              ) : null}
            </div>
          )}

          <section className={styles.panel} style={{ marginTop: '1.25rem' }}>
            <h2 className={styles.panelTitle}>Comments</h2>
            {displayComments.length === 0 ? (
              <p className={styles.commentMeta}>No comments yet.</p>
            ) : (
              <ul className={styles.commentList}>
                {displayComments.map((c) => (
                  <li key={c.commentId ?? `${c.createdAt}-${c.content}`} className={styles.comment}>
                    <div className={styles.commentMeta}>
                      {c.user?.username ? <strong>{c.user.username}</strong> : 'User'}{' '}
                      {c.createdAt ? <>· {formatDateTime(c.createdAt)}</> : null}
                    </div>
                    <p className={styles.commentBody}>{c.content}</p>
                  </li>
                ))}
              </ul>
            )}

            <form className={styles.form} onSubmit={onAddComment}>
              {commentErr ? (
                <p className={styles.error} role="alert">
                  {commentErr}
                </p>
              ) : null}
              <label className="sr-only" htmlFor="comment-body">
                New comment
              </label>
              <textarea
                id="comment-body"
                className={styles.textarea}
                placeholder="Write a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <div className={styles.commentActions}>
                <button type="submit" className={styles.submitComment} disabled={commentSubmitting}>
                  {commentSubmitting ? 'Posting…' : 'Post comment'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <aside className={styles.side}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Workflow</h2>
            {statusErr ? (
              <p className={styles.error} role="alert">
                {statusErr}
              </p>
            ) : null}
            <div className={styles.statusRow}>
              <label className="sr-only" htmlFor="status-select">
                Status
              </label>
              <select
                id="status-select"
                className={styles.select}
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s] ?? s}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={styles.saveStatus}
                disabled={statusSaving || statusDraft === ticket.status}
                onClick={onSaveStatus}
              >
                {statusSaving ? 'Saving…' : 'Update'}
              </button>
            </div>
            <p className={styles.commentMeta} style={{ marginTop: '0.75rem' }}>
              Changes save instantly and appear in the timeline.
            </p>
          </div>

          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>Audit trail</h2>
            {!auditLogs || auditLogs.length === 0 ? (
              <p className={styles.commentMeta}>No audit entries for this ticket yet.</p>
            ) : (
              <ul className={styles.auditList}>
                {auditLogs.map((log) => (
                  <li key={log.auditId} className={styles.auditItem}>
                    <div>
                      <strong>{log.action}</strong>
                      {log.username ? <> · {log.username}</> : null}
                    </div>
                    {log.oldValue != null || log.newValue != null ? (
                      <div className={styles.commentMeta}>
                        {log.oldValue != null ? <>From: {log.oldValue} </> : null}
                        {log.newValue != null ? <>→ {log.newValue}</> : null}
                      </div>
                    ) : null}
                    {log.createdAt ? (
                      <div className={styles.commentMeta}>{formatDateTime(log.createdAt)}</div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
