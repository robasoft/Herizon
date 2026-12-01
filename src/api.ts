export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
}

export interface HerizonEvent {
  id: number
  name: string
  /** Local date-time, e.g. 2026-10-07T19:00 */
  date: string
  location: string
  ticketPrice: number
  postedBy: number
}

export interface NewEventInput {
  name: string
  date: string
  location: string
  ticketPrice: string
  postedBy: string
}

export type FieldErrors = Record<string, string>

export class ApiError extends Error {
  fieldErrors: FieldErrors

  constructor(message: string, fieldErrors: FieldErrors = {}) {
    super(message)
    this.fieldErrors = fieldErrors
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError('Could not reach the Herizon server. Is it running?')
  }
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError('Please fix the highlighted fields.', body?.errors ?? {})
  }
  return body as T
}

export const getUsers = () => request<User[]>('/users')

export const getEvents = () => request<HerizonEvent[]>('/events')

export const createEvent = (input: NewEventInput) =>
  request<HerizonEvent>('/events', { method: 'POST', body: JSON.stringify(input) })

export interface Article {
  id: number
  name: string
  url: string
  postedBy: number
  /** ISO 8601 timestamp */
  postedAt: string
}

export interface NewArticleInput {
  name: string
  url: string
  postedBy: string
}

export const getArticles = () => request<Article[]>('/articles')

export const createArticle = (input: NewArticleInput) =>
  request<Article>('/articles', { method: 'POST', body: JSON.stringify(input) })

export type MentorshipRole = 'mentor' | 'mentee'

export interface Mentorship {
  id: number
  userId: number
  role: MentorshipRole
  /** ISO 8601 timestamp */
  signedUpAt: string
}

export interface MentorshipSignupInput {
  firstName: string
  lastName: string
  email: string
  role: MentorshipRole
}

export const getMentorships = () => request<Mentorship[]>('/mentorships')

export const signUpForMentorship = (input: MentorshipSignupInput) =>
  request<{ mentorship: Mentorship; user: User }>('/mentorships', {
    method: 'POST',
    body: JSON.stringify(input),
  })
