# Herizon

Share · Learn · Connect · Rise — a Vite + React + TypeScript web app with a small Express API that stores data in CSV files.

## Getting started

```sh
npm install
npm run dev      # starts the API (port 3001) and the Vite dev server (http://localhost:5173)
```

## Scripts

| Script           | Description                                         |
| ---------------- | --------------------------------------------------- |
| `npm run dev`    | API (with auto-restart) + Vite dev server together  |
| `npm run server` | API only                                            |
| `npm test`       | API tests (`node --test`)                           |
| `npm run build`  | Type-check and build the front end to `dist/`       |
| `npm run lint`   | Lint with oxlint                                    |

## Production

Build the front end and run the Express server:

```sh
npm run build
npm start
```

The server serves both the built React app (including direct navigation to Events, Articles, and Mentorship) and the `/api` endpoints from the same origin. Deploy the Node server with the built `dist/` directory and a persistent writable `data/` directory for CSV storage. `npm run preview` is only for previewing the static front end; it does not run the CSV API.

## Back end

The API lives in `server/` and persists to CSV files in `data/`. Missing files are created automatically with seed data.

| File               | Columns                                                 |
| ------------------ | ------------------------------------------------------- |
| `data/users.csv`   | `id, firstName, lastName, email`                        |
| `data/events.csv`  | `id, name, date, location, ticketPrice, postedBy` (user id) |
| `data/articles.csv` | `id, name, url, postedBy` (user id), `postedAt` (ISO timestamp, set by the server) |
| `data/mentorships.csv` | `id, userId, role` (`mentor` or `mentee`), `signedUpAt` (ISO timestamp, set by the server) |

Endpoints: `GET/POST /api/users`, `GET/POST /api/events`, `GET/POST /api/articles`, `GET/POST /api/mentorships`. Mentorship sign-up takes `firstName, lastName, email, role`, reuses an existing user with the same email or creates a new one, and rejects signing up for the same role twice. Vite proxies `/api` to the API during development.

## Front end

- `src/styles/theme.css` — brand palette (Magenta `#B51F75`, Deep Teal `#244C50`, Champagne `#D8C9B8`) and shared design tokens/components.
- `src/pages/HomePage.tsx` — homepage.
- `src/pages/EventsPage.tsx` — event listing and "Post an event" form.
- `src/pages/ArticlesPage.tsx` — article listing (newest first) and "Share an article" form.
- `src/pages/MentorshipPage.tsx` — mentor/mentee directory and sign-up form.
