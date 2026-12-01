import { useEffect, useState, type FormEvent } from 'react'
import {
  ApiError,
  getMentorships,
  getUsers,
  signUpForMentorship,
  type FieldErrors,
  type Mentorship,
  type MentorshipRole,
  type MentorshipSignupInput,
  type User,
} from '../api'
import './MentorshipPage.css'

const EMPTY_FORM: MentorshipSignupInput = { firstName: '', lastName: '', email: '', role: 'mentee' }

const ROLES: { value: MentorshipRole; label: string; description: string }[] = [
  { value: 'mentor', label: 'Mentor', description: 'Share your experience and guide others.' },
  { value: 'mentee', label: 'Mentee', description: 'Learn from someone who has been there.' },
]

const joinedFormat = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })

const initials = (user: User) => `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase()

export function MentorshipPage() {
  const [mentorships, setMentorships] = useState<Mentorship[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [form, setForm] = useState<MentorshipSignupInput>(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([getMentorships(), getUsers()])
      .then(([loadedMentorships, loadedUsers]) => {
        if (cancelled) return
        setMentorships(loadedMentorships)
        setUsers(loadedUsers)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Failed to load mentorships.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const update = (field: keyof MentorshipSignupInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: '' }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    setSuccessMessage('')
    try {
      const { mentorship, user } = await signUpForMentorship(form)
      setMentorships((current) => [...current, mentorship])
      setUsers((current) => (current.some((u) => u.id === user.id) ? current : [...current, user]))
      setForm((current) => ({ ...EMPTY_FORM, role: current.role }))
      setFieldErrors({})
      setSuccessMessage(`Welcome, ${user.firstName}! You're now listed as a ${mentorship.role}.`)
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.fieldErrors)
        setSubmitError(error.message)
      } else {
        setSubmitError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function renderPeople(role: MentorshipRole) {
    const people = mentorships
      .filter((mentorship) => mentorship.role === role)
      .map((mentorship) => ({ mentorship, user: users.find((u) => u.id === mentorship.userId) }))
      .filter((entry): entry is { mentorship: Mentorship; user: User } => !!entry.user)

    if (!loading && !loadError && people.length === 0) {
      return <p className="muted">No {role}s yet — be the first!</p>
    }

    return (
      <ul className="item-list people-list">
        {people.map(({ mentorship, user }) => (
          <li key={mentorship.id} className={`card person-card person-card--${role}`}>
            <span className="avatar" aria-hidden="true">
              {initials(user)}
            </span>
            <div className="person-info">
              <h3>
                {user.firstName} {user.lastName}
              </h3>
              <a href={`mailto:${user.email}`}>{user.email}</a>
              <p className="posted-by">
                Joined{' '}
                <time dateTime={mentorship.signedUpAt}>
                  {joinedFormat.format(new Date(mentorship.signedUpAt))}
                </time>
              </p>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section className="page-section">
      <div className="container page-layout">
        <div>
          <h1>Mentorship</h1>
          <p className="lead">
            Connect with women who are ready to share what they know — or who are looking to learn.
          </p>
          {loading && <p className="muted">Loading mentorship directory…</p>}
          {loadError && (
            <p className="alert alert-error" role="alert">
              {loadError}
            </p>
          )}

          <div className="people-columns">
            <section aria-labelledby="mentors-heading">
              <h2 id="mentors-heading">Available mentors</h2>
              {renderPeople('mentor')}
            </section>
            <section aria-labelledby="mentees-heading">
              <h2 id="mentees-heading">Mentees</h2>
              {renderPeople('mentee')}
            </section>
          </div>
        </div>

        <aside id="mentorship-signup" className="card form-card">
          <h2>Sign up</h2>
          <form onSubmit={handleSubmit} noValidate>
            <fieldset className="field role-picker">
              <legend>I want to join as a…</legend>
              {ROLES.map((role) => (
                <label key={role.value} className="role-option">
                  <input
                    type="radio"
                    name="role"
                    value={role.value}
                    checked={form.role === role.value}
                    onChange={() => update('role')(role.value)}
                  />
                  <span>
                    <strong>{role.label}</strong>
                    <small>{role.description}</small>
                  </span>
                </label>
              ))}
              {fieldErrors.role && <p className="field-error">{fieldErrors.role}</p>}
            </fieldset>

            <div className="field">
              <label htmlFor="mentorship-first-name">First name</label>
              <input
                id="mentorship-first-name"
                autoComplete="given-name"
                value={form.firstName}
                onChange={(e) => update('firstName')(e.target.value)}
                aria-invalid={!!fieldErrors.firstName}
                required
              />
              {fieldErrors.firstName && <p className="field-error">{fieldErrors.firstName}</p>}
            </div>

            <div className="field">
              <label htmlFor="mentorship-last-name">Last name</label>
              <input
                id="mentorship-last-name"
                autoComplete="family-name"
                value={form.lastName}
                onChange={(e) => update('lastName')(e.target.value)}
                aria-invalid={!!fieldErrors.lastName}
                required
              />
              {fieldErrors.lastName && <p className="field-error">{fieldErrors.lastName}</p>}
            </div>

            <div className="field">
              <label htmlFor="mentorship-email">Email</label>
              <input
                id="mentorship-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update('email')(e.target.value)}
                aria-invalid={!!fieldErrors.email}
                required
              />
              {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
            </div>

            {submitError && (
              <p className="alert alert-error" role="alert">
                {submitError}
              </p>
            )}
            {successMessage && (
              <p className="alert alert-success" role="status">
                {successMessage}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Signing up…' : `Sign up as a ${form.role}`}
            </button>
          </form>
        </aside>
      </div>
    </section>
  )
}
