export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
}

export interface HerizonEvent {
  id: number
  name: string
  /** Local date-time, for example 2026-10-07T19:00. */
  date: string
  location: string
  ticketPrice: number
  postedBy: number
}

export interface Article {
  id: number
  name: string
  url: string
  postedBy: number
  postedAt: string
}

export type MentorshipRole = 'mentor' | 'mentee'

export interface Mentorship {
  id: number
  userId: number
  role: MentorshipRole
  signedUpAt: string
}

export const USERS: User[] = [
  { id: 1, firstName: 'Rob', lastName: 'Anderson', email: 'robanderson@hotmail.ca' },
  { id: 2, firstName: 'Kryssel', lastName: 'Fernandez', email: 'kf@tundra.com' },
]

export const EVENTS: HerizonEvent[] = [
  {
    id: 1,
    name: 'Wine, Women & Wealth Seminar',
    date: '2026-10-07T19:00',
    location:
      "Jones & Company Wine Merchants\n1616 St. Mary's Road\nWinnipeg, Manitoba, Canada\nR2M 3W7\n204-948-9463",
    ticketPrice: 50,
    postedBy: 1,
  },
]

export const ARTICLES: Article[] = [
  {
    id: 1,
    name: '2026 Global Power 150 Women in Staffing',
    url: 'https://www.staffingindustry.com/lists/global-power-150-women-in-staffing/2026-global-power-150',
    postedBy: 1,
    postedAt: '2026-12-01T03:43:18.216Z',
  },
]

export const MENTORSHIPS: Mentorship[] = [
  { id: 1, userId: 1, role: 'mentee', signedUpAt: '2026-12-01T03:47:51.803Z' },
  { id: 2, userId: 2, role: 'mentor', signedUpAt: '2026-12-01T03:47:51.803Z' },
]
