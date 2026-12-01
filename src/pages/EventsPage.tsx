import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { EVENTS, USERS } from '../data'
import './EventsPage.css'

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

function fullName(userId: number): string {
  const user = USERS.find((entry) => entry.id === userId)
  return user ? `${user.firstName} ${user.lastName}` : 'Unknown'
}

export function EventsPage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  return (
    <section className="page-section">
      <div className="container page-layout page-layout--single">
        <div>
          <h1>Events</h1>
          {EVENTS.length === 0 ? (
            <p className="muted">No events have been added yet.</p>
          ) : (
            <ul className="item-list">
              {EVENTS.map((item) => {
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
                      <p className="posted-by">Posted by {fullName(item.postedBy)}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
