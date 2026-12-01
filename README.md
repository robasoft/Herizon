# Herizon

Herizon is a static, read-only React site. Events, articles, users, and mentorship listings are bundled into the site at build time, so Cloudflare does not need to run an API or access CSV files.

## Local development

```sh
npm install
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/` to Cloudflare Pages or as Cloudflare Worker static assets. Cloudflare serves the same app shell for page routes, so direct visits and refreshes on `/events`, `/articles`, and `/mentorship` work without an API.

## Updating displayed data

Edit the typed lists in `src/data.ts` and rebuild/redeploy the site. The Events, Articles, and Mentorship pages are read-only; posting and sign-up forms were removed because static hosting cannot save submissions.

## Project structure

- `src/data.ts` - bundled users, events, articles, and mentorship records.
- `src/pages/` - static pages for the site.
- `src/styles/theme.css` - shared styles and Herizon brand colors.
