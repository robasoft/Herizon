import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { createApp } from './app.ts'

let dataDir: string
let clientDir: string
let server: Server
let baseUrl: string

before(async () => {
  dataDir = await mkdtemp(path.join(os.tmpdir(), 'herizon-'))
  clientDir = path.join(dataDir, 'dist')
  await mkdir(clientDir)
  await writeFile(path.join(clientDir, 'index.html'), '<!doctype html><title>Herizon test shell</title>', 'utf8')
  server = createApp(dataDir, clientDir).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`
})

after(async () => {
  server.close()
  await rm(dataDir, { recursive: true, force: true })
})

const post = (route: string, body: unknown) =>
  fetch(`${baseUrl}/api/${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (res: Response): Promise<any> => res.json()

test('seeds Rob Anderson and the template event on first run', async () => {
  const users = await json(await fetch(`${baseUrl}/api/users`))
  assert.deepEqual(users, [
    { id: 1, firstName: 'Rob', lastName: 'Anderson', email: 'robanderson@hotmail.ca' },
    { id: 2, firstName: 'Kryssel', lastName: 'Fernandez', email: 'kf@tundra.com' },
  ])
  const events = await json(await fetch(`${baseUrl}/api/events`))
  assert.equal(events[0].name, 'Wine, Women & Wealth Seminar')
  assert.equal(events[0].ticketPrice, 50)
})

test('round-trips events containing commas, quotes and newlines through the CSV', async () => {
  const location = 'The "Loft", 2nd floor\n123 Main St, Winnipeg'
  const res = await post('events', {
    name: 'Rise, Shine & Network',
    date: '2026-12-01T08:30',
    location: location.replace('\n', '\r\n'),
    ticketPrice: '$12.5',
    postedBy: 1,
  })
  assert.equal(res.status, 201)
  const created = await json(res)
  assert.equal(created.id, 2)
  assert.equal(created.ticketPrice, 12.5)

  const events = await json(await fetch(`${baseUrl}/api/events`))
  assert.equal(events.find((e: { id: number }) => e.id === 2).location, location)
  assert.match(await readFile(path.join(dataDir, 'events.csv'), 'utf8'), /^id,name,date,location,ticketPrice,postedBy/)
})

test('rejects invalid events and unknown users', async () => {
  const invalid = await post('events', { name: '', date: 'soon', location: '', ticketPrice: -1, postedBy: 1 })
  assert.equal(invalid.status, 400)
  assert.deepEqual(Object.keys((await json(invalid)).errors).sort(), ['date', 'location', 'name', 'ticketPrice'])

  const unknownUser = await post('events', {
    name: 'X',
    date: '2026-12-01T08:30',
    location: 'Y',
    ticketPrice: 0,
    postedBy: 99,
  })
  assert.equal(unknownUser.status, 400)
})

test('seeds the first article and lists newly posted articles first', async () => {
  const before = Date.now()
  const res = await post('articles', {
    name: 'Women, Leadership, and "Wealth"',
    url: 'https://example.com/a?b=1,2',
    postedBy: 1,
  })
  assert.equal(res.status, 201)
  const created = await json(res)
  assert.ok(Date.parse(created.postedAt) >= before - 1000)

  const articles = await json(await fetch(`${baseUrl}/api/articles`))
  assert.deepEqual(
    articles.map((a: { name: string; url: string }) => [a.name, a.url]),
    [
      ['Women, Leadership, and "Wealth"', 'https://example.com/a?b=1,2'],
      [
        '2026 Global Power 150 Women in Staffing',
        'https://www.staffingindustry.com/lists/global-power-150-women-in-staffing/2026-global-power-150',
      ],
    ],
  )
})

test('rejects articles with non-http links or unknown users', async () => {
  const badUrl = await post('articles', { name: 'X', url: 'javascript:alert(1)', postedBy: 1 })
  assert.equal(badUrl.status, 400)
  assert.deepEqual(Object.keys((await json(badUrl)).errors), ['url'])

  const unknownUser = await post('articles', { name: 'X', url: 'https://example.com', postedBy: 99 })
  assert.equal(unknownUser.status, 400)
})

test('seeds Rob as a mentee and Kryssel as a mentor', async () => {
  const mentorships = await json(await fetch(`${baseUrl}/api/mentorships`))
  assert.deepEqual(
    mentorships.map((m: { userId: number; role: string }) => [m.userId, m.role]),
    [
      [1, 'mentee'],
      [2, 'mentor'],
    ],
  )
})

test('mentorship sign-up reuses users by email, creates new ones, and blocks duplicate roles', async () => {
  const robAsMentor = await post('mentorships', {
    firstName: 'Rob',
    lastName: 'Anderson',
    email: ' RobAnderson@Hotmail.ca ',
    role: 'mentor',
  })
  assert.equal(robAsMentor.status, 201)
  assert.equal((await json(robAsMentor)).user.id, 1)

  const newcomer = await post('mentorships', {
    firstName: 'Ava',
    lastName: 'Lee',
    email: 'ava@example.com',
    role: 'mentee',
  })
  assert.equal(newcomer.status, 201)
  const { user } = await json(newcomer)
  const users = await json(await fetch(`${baseUrl}/api/users`))
  assert.ok(users.some((u: { id: number; email: string }) => u.id === user.id && u.email === 'ava@example.com'))

  const duplicate = await post('mentorships', {
    firstName: 'Kryssel',
    lastName: 'Fernandez',
    email: 'kf@tundra.com',
    role: 'mentor',
  })
  assert.equal(duplicate.status, 409)

  const badRole = await post('mentorships', { firstName: 'A', lastName: 'B', email: 'a@b.co', role: 'boss' })
  assert.equal(badRole.status, 400)
  assert.deepEqual(Object.keys((await json(badRole)).errors), ['role'])
})

test('creates users and rejects duplicate emails case-insensitively', async () => {
  const created = await post('users', { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' })
  assert.equal(created.status, 201)
  assert.equal((await json(created)).email, 'jane@example.com')

  const duplicate = await post('users', { firstName: 'Rob', lastName: 'A', email: 'RobAnderson@Hotmail.ca' })
  assert.equal(duplicate.status, 409)
})

test('serves the React app for client routes without catching API requests', async () => {
  for (const route of ['/events', '/articles', '/mentorship']) {
    const response = await fetch(`${baseUrl}${route}`)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type') ?? '', /text\/html/)
    assert.match(await response.text(), /Herizon test shell/)
  }

  const missingApiRoute = await fetch(`${baseUrl}/api/not-a-route`)
  assert.equal(missingApiRoute.status, 404)
  assert.doesNotMatch(await missingApiRoute.text(), /Herizon test shell/)
})
