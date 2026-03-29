import { useCallback, useEffect, useState } from 'react'
import { createAdminUser, deleteAdminUser, fetchAdminUsers } from '../api/adminUsers.js'
import { ApiError } from '../api/client.js'
import { useAuth } from '../auth/useAuth.js'
import { ROLE_EMPLOYEE, ROLE_IT_SUPPORT } from '../constants/roles.js'
import { formatDateTime } from '../utils/dateFormat.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import styles from './AdminUsersPage.module.css'

const USERNAME_MAX = 100
const EMAIL_MAX = 254
const PASSWORD_MIN = 8
const PASSWORD_MAX = 100

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateCreateForm({ username, email, password, role }) {
  const errors = {}

  const u = username.trim()
  if (!u) errors.username = 'Username is required.'
  else if (u.length > USERNAME_MAX) errors.username = `Username must be at most ${USERNAME_MAX} characters.`

  const em = email.trim()
  if (!em) errors.email = 'Email is required.'
  else if (em.length > EMAIL_MAX) errors.email = `Email must be at most ${EMAIL_MAX} characters.`
  else if (!EMAIL_RE.test(em)) errors.email = 'Enter a valid email address.'

  if (!password) errors.password = 'Password is required.'
  else if (password.length < PASSWORD_MIN) {
    errors.password = `Password must be at least ${PASSWORD_MIN} characters.`
  } else if (password.length > PASSWORD_MAX) {
    errors.password = `Password must be at most ${PASSWORD_MAX} characters.`
  }

  if (role !== ROLE_EMPLOYEE && role !== ROLE_IT_SUPPORT) {
    errors.role = 'Choose a valid role.'
  }

  return errors
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteBanner, setDeleteBanner] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(ROLE_EMPLOYEE)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await fetchAdminUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Could not load users'
      setLoadError(msg)
      setUsers(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function resetForm() {
    setUsername('')
    setEmail('')
    setPassword('')
    setRole(ROLE_EMPLOYEE)
    setFieldErrors({})
    setFormError('')
  }

  async function onCreateSubmit(e) {
    e.preventDefault()
    setFormError('')
    const errors = validateCreateForm({ username, email, password, role })
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await createAdminUser({
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      })
      resetForm()
      setShowForm(false)
      await load()
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setFormError(err.message || 'Username already exists.')
        } else if (err.status === 400) {
          setFormError(err.message || 'Check the form and try again.')
        } else {
          setFormError(err.message || 'Something went wrong.')
        }
      } else {
        setFormError('Something went wrong.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(u) {
    const id = u.userId
    const myId = currentUser?.userId
    if (myId != null && Number(myId) === Number(id)) {
      setDeleteBanner('You can’t delete your own account while signed in.')
      return
    }
    if (!window.confirm(`Remove user “${u.username}”? This can’t be undone.`)) return
    setDeleteBanner('')
    setDeletingId(id)
    try {
      await deleteAdminUser(id)
      await load()
    } catch (err) {
      setDeleteBanner(
        err instanceof ApiError ? err.message : 'Could not delete user.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) return <LoadingState message="Loading users…" />
  if (loadError)
    return (
      <ErrorState title="Couldn’t load users" message={loadError} onRetry={load} />
    )

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className={styles.lead}>View accounts, add people, or remove access.</p>
        </div>
      </header>

      {deleteBanner ? (
        <div className={`${styles.banner} ${styles.bannerError} ${styles.bannerTop}`} role="alert">
          {deleteBanner}
        </div>
      ) : null}

      <div className={styles.toolbar}>
        <button type="button" className={styles.addBtn} onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Close form' : 'Add user'}
        </button>
      </div>

      {showForm ? (
        <section className={styles.panel} aria-labelledby="create-user-heading">
          <h2 id="create-user-heading" className={styles.panelTitle}>
            New user
          </h2>
          {formError ? (
            <div className={`${styles.banner} ${styles.bannerError}`} role="alert">
              {formError}
            </div>
          ) : null}
          <form onSubmit={onCreateSubmit} noValidate>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="au-username">
                  Username
                </label>
                <input
                  id="au-username"
                  className={styles.input}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="off"
                  maxLength={USERNAME_MAX}
                />
                {fieldErrors.username ? <span className={styles.fieldError}>{fieldErrors.username}</span> : null}
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="au-email">
                  Email
                </label>
                <input
                  id="au-email"
                  className={styles.input}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  maxLength={EMAIL_MAX}
                />
                {fieldErrors.email ? <span className={styles.fieldError}>{fieldErrors.email}</span> : null}
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="au-password">
                  Password
                </label>
                <input
                  id="au-password"
                  className={styles.input}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX}
                />
                <p className={styles.hint}>
                  {PASSWORD_MIN}–{PASSWORD_MAX} characters (required by policy).
                </p>
                {fieldErrors.password ? <span className={styles.fieldError}>{fieldErrors.password}</span> : null}
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="au-role">
                  Role
                </label>
                <select
                  id="au-role"
                  className={styles.select}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value={ROLE_EMPLOYEE}>Employee</option>
                  <option value={ROLE_IT_SUPPORT}>IT support</option>
                </select>
                {fieldErrors.role ? <span className={styles.fieldError}>{fieldErrors.role}</span> : null}
              </div>
            </div>
            <div className={styles.formActions}>
              <button type="submit" className={styles.submit} disabled={submitting}>
                {submitting ? 'Creating…' : 'Create user'}
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => {
                  resetForm()
                  setShowForm(false)
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Username</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">Created</th>
              <th scope="col">Last login</th>
              <th scope="col" className={styles.thActions}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '1.5rem', color: 'var(--color-text-muted)' }}>
                  No users returned.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf =
                  currentUser?.userId != null && Number(currentUser.userId) === Number(u.userId)
                return (
                  <tr key={u.userId}>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>
                      <span
                        className={`${styles.rolePill} ${
                          String(u.role).toUpperCase() === ROLE_IT_SUPPORT ? styles.roleIt : styles.roleEmp
                        }`}
                      >
                        {String(u.role).replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>{formatDateTime(u.createdAt)}</td>
                    <td>{u.lastLogin != null ? formatDateTime(u.lastLogin) : '—'}</td>
                    <td>
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        disabled={deletingId === u.userId || isSelf}
                        title={isSelf ? 'You can’t delete your own account' : 'Delete user'}
                        onClick={() => handleDelete(u)}
                      >
                        {deletingId === u.userId ? '…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
