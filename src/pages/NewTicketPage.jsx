import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createTicket } from '../api/tickets.js'
import { ApiError } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'
import { PRIORITIES, CATEGORIES } from '../constants/enums.js'
import styles from './NewTicketPage.module.css'

export default function NewTicketPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [category, setCategory] = useState('SOFTWARE')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    const uid = user?.userId
    if (!title.trim()) {
      setError('Title is required.')
      return
    }
    if (uid == null || !Number.isFinite(Number(uid)) || Number(uid) < 1) {
      setError('Your account is missing a user id. Please sign out and sign in again.')
      return
    }
    setSubmitting(true)
    try {
      const ticket = await createTicket({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        category,
        status: 'NEW',
        createdByUserId: Number(uid),
      })
      const newId = ticket?.ticketId
      if (newId != null) {
        navigate(`/tickets/${newId}`)
      } else {
        setError('Ticket created but response had no ticketId.')
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create ticket')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">New ticket</h1>
          <p className={styles.lead}>
            Capture the essentials. New items start as <strong>New</strong>—update status from the ticket page. Tickets
            are created under your signed-in account.
          </p>
        </div>
      </header>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="nt-title">
            Title
          </label>
          <input
            id="nt-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={500}
            autoComplete="off"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="nt-desc">
            Description
          </label>
          <textarea
            id="nt-desc"
            className={styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="nt-priority">
              Priority
            </label>
            <select
              id="nt-priority"
              className={styles.select}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="nt-category">
              Category
            </label>
            <select
              id="nt-category"
              className={styles.select}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? 'Creating…' : 'Create ticket'}
          </button>
          <Link to="/" className={styles.cancel}>
            Cancel
          </Link>
        </div>
      </form>
    </>
  )
}
