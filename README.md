This is a [Turborepo](https://turborepo.com) monorepo containing a Next.js frontend and an Express API.

## Structure

```
apps/
  web/   - Next.js app (the site)
  api/   - Express API backend
```

## Getting Started

Install dependencies from the repo root:

```bash
npm install
```

Run everything in dev mode:

```bash
npm run dev
```

Or run a single app:

```bash
npm run dev --workspace=web
npm run dev --workspace=api
```

- Web: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:4000](http://localhost:4000) (`GET /health`)

## Build

```bash
npm run build
```

Turborepo caches and orders tasks across `apps/*` automatically; see [turbo.json](turbo.json).

## Deploy

The `web` app deploys to [Vercel](https://vercel.com) as before — set its **Root Directory** to `apps/web` in the Vercel project settings. The `api` app can be deployed separately (e.g. Railway, Render, Fly.io) from `apps/api`.
