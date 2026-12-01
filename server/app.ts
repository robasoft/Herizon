import path from 'node:path'
import express from 'express'
import { createCsvTable, nextId } from './csvTable.ts'
import { validateArticle, validateEvent, validateMentorshipSignup, validateUser, type NewUser } from './validation.ts'

type UserRow = {
  id: string
  firstName: string
  lastName: string
  email: string
}

type EventRow = {
  id: string
  name: string
  date: string
  location: string
  ticketPrice: string
  postedBy: string
}

type ArticleRow = {
  id: string
  name: string
  url: string
  postedBy: string
  /** ISO 8601 timestamp set by the server */
  postedAt: string
}

type MentorshipRow = {
  id: string
  userId: string
  role: 'mentor' | 'mentee'
  /** ISO 8601 timestamp set by the server */
  signedUpAt: string
}

const SEED_USERS: UserRow[] = [
  { id: '1', firstName: 'Rob', lastName: 'Anderson', email: 'robanderson@hotmail.ca' },
  { id: '2', firstName: 'Kryssel', lastName: 'Fernandez', email: 'kf@tundra.com' },
]

const SEED_MENTORSHIPS: MentorshipRow[] = [
  { id: '1', userId: '1', role: 'mentee', signedUpAt: '2026-12-01T03:47:51.803Z' },
  { id: '2', userId: '2', role: 'mentor', signedUpAt: '2026-12-01T03:47:51.803Z' },
]

const SEED_EVENTS: EventRow[] = [
  {
    id: '1',
    name: 'Wine, Women & Wealth Seminar',
    date: '2026-10-07T19:00',
    location:
      "Jones & Company Wine Merchants\n1616 St. Mary's Road\nWinnipeg, Manitoba, Canada\nR2M 3W7\n204-948-9463",
    ticketPrice: '50.00',
    postedBy: '1',
  },
]

const SEED_ARTICLES: ArticleRow[] = [
  {
    id: '1',
    name: '2026 Global Power 150 Women in Staffing',
    url: 'https://www.staffingindustry.com/lists/global-power-150-women-in-staffing/2026-global-power-150',
    postedBy: '1',
    postedAt: '2026-12-01T03:43:18.216Z',
  },
]

const toArticle = (row: ArticleRow) => ({ ...row, id: Number(row.id), postedBy: Number(row.postedBy) })
const toMentorship = (row: MentorshipRow) => ({ ...row, id: Number(row.id), userId: Number(row.userId) })
const toUser = (row: UserRow) => ({ ...row, id: Number(row.id) })
const toEvent = (row: EventRow) => ({
  ...row,
  id: Number(row.id),
  ticketPrice: Number(row.ticketPrice),
  postedBy: Number(row.postedBy),
})

export function createApp(dataDir: string, clientDir?: string) {
  const users = createCsvTable<UserRow>(
    path.join(dataDir, 'users.csv'),
    ['id', 'firstName', 'lastName', 'email'],
    SEED_USERS,
  )
  const events = createCsvTable<EventRow>(
    path.join(dataDir, 'events.csv'),
    ['id', 'name', 'date', 'location', 'ticketPrice', 'postedBy'],
    SEED_EVENTS,
  )
  const articles = createCsvTable<ArticleRow>(
    path.join(dataDir, 'articles.csv'),
    ['id', 'name', 'url', 'postedBy', 'postedAt'],
    SEED_ARTICLES,
  )
  const mentorships = createCsvTable<MentorshipRow>(
    path.join(dataDir, 'mentorships.csv'),
    ['id', 'userId', 'role', 'signedUpAt'],
    SEED_MENTORSHIPS,
  )

  const userExists = async (id: string) => (await users.readAll()).some((user) => user.id === id)
  const findUserByEmail = async (email: string) =>
    (await users.readAll()).find((user) => user.email.toLowerCase() === email)

  /** Returns the user with this email, creating them if needed. Existing users keep their saved name. */
  async function findOrCreateUser(value: NewUser): Promise<UserRow> {
    const created = await users.insert((rows) =>
      rows.some((row) => row.email.toLowerCase() === value.email) ? null : { id: nextId(rows), ...value },
    )
    return created ?? (await findUserByEmail(value.email))!
  }

  const app = express()
  app.use(express.json())

  app.get('/api/users', async (_req, res) => {
    res.json((await users.readAll()).map(toUser))
  })

  app.post('/api/users', async (req, res) => {
    const result = validateUser(req.body)
    if (!result.ok) {
      res.status(400).json({ errors: result.errors })
      return
    }
    const { value } = result
    const created = await users.insert((rows) =>
      rows.some((row) => row.email.toLowerCase() === value.email)
        ? null
        : { id: nextId(rows), ...value },
    )
    if (!created) {
      res.status(409).json({ errors: { email: 'A user with this email already exists.' } })
      return
    }
    res.status(201).json(toUser(created))
  })

  app.get('/api/events', async (_req, res) => {
    const rows = await events.readAll()
    rows.sort((a, b) => a.date.localeCompare(b.date))
    res.json(rows.map(toEvent))
  })

  app.post('/api/events', async (req, res) => {
    const result = validateEvent(req.body)
    if (!result.ok) {
      res.status(400).json({ errors: result.errors })
      return
    }
    const { value } = result
    if (!(await userExists(value.postedBy))) {
      res.status(400).json({ errors: { postedBy: 'Unknown user.' } })
      return
    }
    const created = await events.insert((rows) => ({ id: nextId(rows), ...value }))
    res.status(201).json(toEvent(created!))
  })

  app.get('/api/articles', async (_req, res) => {
    const rows = await articles.readAll()
    rows.sort((a, b) => b.postedAt.localeCompare(a.postedAt))
    res.json(rows.map(toArticle))
  })

  app.post('/api/articles', async (req, res) => {
    const result = validateArticle(req.body)
    if (!result.ok) {
      res.status(400).json({ errors: result.errors })
      return
    }
    const { value } = result
    if (!(await userExists(value.postedBy))) {
      res.status(400).json({ errors: { postedBy: 'Unknown user.' } })
      return
    }
    const created = await articles.insert((rows) => ({
      id: nextId(rows),
      ...value,
      postedAt: new Date().toISOString(),
    }))
    res.status(201).json(toArticle(created!))
  })

  app.get('/api/mentorships', async (_req, res) => {
    const rows = await mentorships.readAll()
    rows.sort((a, b) => a.signedUpAt.localeCompare(b.signedUpAt))
    res.json(rows.map(toMentorship))
  })

  app.post('/api/mentorships', async (req, res) => {
    const result = validateMentorshipSignup(req.body)
    if (!result.ok) {
      res.status(400).json({ errors: result.errors })
      return
    }
    const { role, ...newUser } = result.value
    const user = await findOrCreateUser(newUser)
    const created = await mentorships.insert((rows) =>
      rows.some((row) => row.userId === user.id && row.role === role)
        ? null
        : { id: nextId(rows), userId: user.id, role, signedUpAt: new Date().toISOString() },
    )
    if (!created) {
      res.status(409).json({ errors: { email: `This person is already signed up as a ${role}.` } })
      return
    }
    res.status(201).json({ mentorship: toMentorship(created), user: toUser(user) })
  })

  if (clientDir) {
    app.use(express.static(clientDir))
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path === '/api' || req.path.startsWith('/api/')) {
        next()
        return
      }

      res.sendFile(path.join(clientDir, 'index.html'), (error) => {
        if (error) next(error)
      })
    })
  }

  return app
}
