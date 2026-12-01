export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> }

export interface NewUser {
  firstName: string
  lastName: string
  email: string
}

export interface NewEvent {
  name: string
  date: string
  location: string
  ticketPrice: string
  postedBy: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Matches the value produced by <input type="datetime-local">, e.g. 2026-10-07T19:00
const DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

function text(value: unknown): string {
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' ? value.trim() : ''
}

export interface NewArticle {
  name: string
  url: string
  postedBy: string
}

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

export function validateArticle(body: unknown): ValidationResult<NewArticle> {
  const input = (body ?? {}) as Record<string, unknown>
  const value: NewArticle = {
    name: text(input.name),
    url: text(input.url),
    postedBy: text(input.postedBy),
  }
  const errors: Record<string, string> = {}
  if (!value.name) errors.name = 'Article name is required.'
  if (!isHttpUrl(value.url)) errors.url = 'A valid http:// or https:// link is required.'
  if (!value.postedBy) errors.postedBy = 'Please choose who is posting this article.'
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value }
}

export type MentorshipRole = 'mentor' | 'mentee'

export interface NewMentorshipSignup extends NewUser {
  role: MentorshipRole
}

export function validateMentorshipSignup(body: unknown): ValidationResult<NewMentorshipSignup> {
  const input = (body ?? {}) as Record<string, unknown>
  const user = validateUser(body)
  const role = text(input.role)
  const errors: Record<string, string> = user.ok ? {} : { ...user.errors }
  if (role !== 'mentor' && role !== 'mentee') errors.role = 'Please choose mentor or mentee.'
  if (!user.ok || Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { ...user.value, role: role as MentorshipRole } }
}

export function validateUser(body: unknown): ValidationResult<NewUser> {
  const input = (body ?? {}) as Record<string, unknown>
  const value: NewUser = {
    firstName: text(input.firstName),
    lastName: text(input.lastName),
    email: text(input.email).toLowerCase(),
  }
  const errors: Record<string, string> = {}
  if (!value.firstName) errors.firstName = 'First name is required.'
  if (!value.lastName) errors.lastName = 'Last name is required.'
  if (!EMAIL_PATTERN.test(value.email)) errors.email = 'A valid email address is required.'
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value }
}

export function validateEvent(body: unknown): ValidationResult<NewEvent> {
  const input = (body ?? {}) as Record<string, unknown>
  const name = text(input.name)
  const date = text(input.date)
  const location = text(input.location).replace(/\r\n/g, '\n')
  const priceText = text(input.ticketPrice).replace(/^\$/, '')
  const price = Number(priceText)
  const postedBy = text(input.postedBy)

  const errors: Record<string, string> = {}
  if (!name) errors.name = 'Event name is required.'
  if (!DATETIME_PATTERN.test(date) || Number.isNaN(new Date(date).getTime())) {
    errors.date = 'A valid date and time is required.'
  }
  if (!location) errors.location = 'Location is required.'
  if (priceText === '' || !Number.isFinite(price) || price < 0) {
    errors.ticketPrice = 'Ticket price must be 0 or more.'
  }
  if (!postedBy) errors.postedBy = 'Please choose who is posting this event.'

  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { name, date, location, ticketPrice: price.toFixed(2), postedBy } }
}
