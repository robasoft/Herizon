import { MENTORSHIPS, USERS, type MentorshipRole, type User } from '../data'
import './MentorshipPage.css'

const joinedFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const initials = (user: User) => `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase()

function renderPeople(role: MentorshipRole) {
  const people = MENTORSHIPS.filter((mentorship) => mentorship.role === role)
    .map((mentorship) => ({
      mentorship,
      user: USERS.find((entry) => entry.id === mentorship.userId),
    }))
    .filter((entry): entry is { mentorship: (typeof MENTORSHIPS)[number]; user: User } => !!entry.user)

  if (people.length === 0) return <p className="muted">No {role}s have been added yet.</p>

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

export function MentorshipPage() {
  return (
    <section className="page-section">
      <div className="container page-layout page-layout--single">
        <div>
          <h1>Mentorship</h1>
          <p className="lead">
            Connect with women who are ready to share what they know — or who are looking to learn.
          </p>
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
      </div>
    </section>
  )
}
