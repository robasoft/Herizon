import { useEffect, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router'
import {
  ApiError,
  createEvent,
  getEvents,
  getUsers,
  type FieldErrors,
  type HerizonEvent,
  type NewEventInput,
  type User,
} from '../api'
import './EventsPage.css'

const EMPTY_FORM: NewEventInput = { name: '', date: '', location: '', ticketPrice: '', postedBy: '' }

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})
const monthFormat = new Intl.DateTimeFormat('en-CA', { month: 'short' })
const priceFormat = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })

const formatPrice = (price: number) => (price === 0 ? 'Free' : priceFormat.format(price))
const fullName = (user?: User) => (user ? `${user.firstName} ${user.lastName}` : 'Unknown')

export function EventsPage() {
  const [events, setEvents] = useState<HerizonEvent[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [form, setForm] = useState<NewEventInput>(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  useEffect(() => {
    let cancelled = false
    Promise.all([getEvents(), getUsers()])
      .then(([loadedEvents, loadedUsers]) => {
        if (cancelled) return
        setEvents(loadedEvents)
        setUsers(loadedUsers)
        if (loadedUsers.length === 1) {
          setForm((current) => ({ ...current, postedBy: String(loadedUsers[0].id) }))
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Failed to load events.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const update = (field: keyof NewEventInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: '' }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    setSuccessMessage('')
    try {
      const created = await createEvent(form)
      setEvents((current) => [...current, created].sort((a, b) => a.date.localeCompare(b.date)))
      setForm((current) => ({ ...EMPTY_FORM, postedBy: current.postedBy }))
      setFieldErrors({})
      setSuccessMessage(`"${created.name}" has been posted.`)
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

  return (
    <section className="page-section">
      <div className="container page-layout">
        <div>
          <h1>Events</h1>
          {loading && <p className="muted">Loading events…</p>}
          {loadError && (
            <p className="alert alert-error" role="alert">
              {loadError}
            </p>
          )}
          {!loading && !loadError && events.length === 0 && (
            <p className="muted">No events yet — be the first to post one!</p>
          )}
          <ul className="item-list">
            {events.map((item) => {
              const date = new Date(item.date)
              return (
                <li key={item.id} className="card event-card">
                  <div className="event-date-badge" aria-hidden="true">
                    <span>{monthFormat.format(date)}</span>
                    <strong>{date.getDate()}</strong>
                  </div>
                  <div className="event-body">
                    <h2>{item.name}</h2>
                    <dl className="event-details">
                      <dt>Date</dt>
                      <dd>{dateFormat.format(date)}</dd>
                      <dt>Location</dt>
                      <dd className="event-location">{item.location}</dd>
                      <dt>Ticket price</dt>
                      <dd className="event-price">{formatPrice(item.ticketPrice)}</dd>
                    </dl>
                    <p className="posted-by">
                      Posted by {fullName(users.find((user) => user.id === item.postedBy))}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <aside id="post-event" className="card form-card">
          <h2>Post an event</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="event-name">Event name</label>
              <input
                id="event-name"
                value={form.name}
                onChange={(e) => update('name')(e.target.value)}
                aria-invalid={!!fieldErrors.name}
                required
              />
              {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="event-date">Date &amp; time</label>
              <input
                id="event-date"
                type="datetime-local"
                value={form.date}
                onChange={(e) => update('date')(e.target.value)}
                aria-invalid={!!fieldErrors.date}
                required
              />
              {fieldErrors.date && <p className="field-error">{fieldErrors.date}</p>}
            </div>

            <div className="field">
              <label htmlFor="event-location">Location</label>
              <textarea
                id="event-location"
                rows={4}
                placeholder={'Venue name\nStreet address\nCity, Province'}
                value={form.location}
                onChange={(e) => update('location')(e.target.value)}
                aria-invalid={!!fieldErrors.location}
                required
              />
              {fieldErrors.location && <p className="field-error">{fieldErrors.location}</p>}
            </div>

            <div className="field">
              <label htmlFor="event-price">Ticket price (CAD)</label>
              <div className="input-prefix">
                <span aria-hidden="true">$</span>
                <input
                  id="event-price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={form.ticketPrice}
                  onChange={(e) => update('ticketPrice')(e.target.value)}
                  aria-invalid={!!fieldErrors.ticketPrice}
                  required
                />
              </div>
              {fieldErrors.ticketPrice && <p className="field-error">{fieldErrors.ticketPrice}</p>}
            </div>

            <div className="field">
              <label htmlFor="event-posted-by">Posted by</label>
              <select
                id="event-posted-by"
                value={form.postedBy}
                onChange={(e) => update('postedBy')(e.target.value)}
                aria-invalid={!!fieldErrors.postedBy}
                required
              >
                <option value="">Select a user…</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {fullName(user)} ({user.email})
                  </option>
                ))}
              </select>
              {fieldErrors.postedBy && <p className="field-error">{fieldErrors.postedBy}</p>}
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
              {submitting ? 'Posting…' : 'Post event'}
            </button>
          </form>
        </aside>
      </div>
    </section>
  )
}
