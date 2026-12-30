# Parth Arora

The monorepo behind [partharora.in](https://partharora.in) and **Taskboard** ([tasks.partharora.in](https://tasks.partharora.in)), a simple, real-time task manager for small teams.

It is a [Turborepo](https://turborepo.com) with npm workspaces: two Next.js apps, one API and a shared UI package.

```
apps/
  web/     partharora.in: personal portfolio (Next.js)
  tasks/   tasks.partharora.in: Taskboard frontend (Next.js)
  api/     Taskboard API (Hono, Cloudflare Workers or Node)
packages/
  ui/      shared components, rich-text editor and theme (shadcn + Tiptap)
scripts/
  intro-video/   capture and encoding scripts for the portfolio intro video
```

## Taskboard

Plan your work, stay in sync, and get things done. Create boards, manage tasks and subtasks, set deadlines, and collaborate with teammates in real time.

- **Boards, categories and notes** with drag and drop within and across categories.
- **A rich-text note editor** with inline subtasks, a "Turn into" menu, slash commands and Shiki code blocks.
- **Deadlines** with a calendar and wheel time picker; overdue notes and subtasks turn red.
- **Sharing** by email with owner, admin and contributor roles.
- **Live collaboration**: every board has a WebSocket room (a Durable Object), so changes appear for everyone as they are saved, with presence avatars and "is editing" chips.
- **Sign in with Google or GitHub** (Better Auth), custom avatars, board colours, light and dark themes.
- **A changelog** at [`/changelog`](https://tasks.partharora.in/changelog), built from this repo's history.

### Stack

| Part | Built with |
|---|---|
| Frontend (`apps/taskboard/tasks`) | Next.js 16, React 19, Tailwind CSS v4, TanStack Query, Zustand, dnd-kit, motion |
| API (`apps/taskboard/api`) | Hono, Drizzle ORM, PostgreSQL, Better Auth, Resend |
| Hosting | Cloudflare Workers with Hyperdrive, Durable Objects (`BoardRoom`) and rate-limit bindings |
| Shared UI (`packages/ui`) | shadcn/ui on Radix, Tiptap editor, `PillButton`, `theme.css` tokens |

The design is deliberately quiet: neutral surfaces, one blue accent, Geist type, pill buttons and translucent folders for board colours.

## Portfolio (`apps/web`)

The personal site at [partharora.in](https://partharora.in): a home page with experience and projects, plus experience, craft, promises and contact pages, a GitHub contribution graph (`/api/github-contributions`), generated icons and share images, and a short intro video (`/intro-video`).

## Getting started

Requirements: Node.js 20+, npm 11, and Docker (for a local Postgres).

```bash
npm install
```

### 1. Database

```bash
docker compose up -d
```

This starts Postgres 15 on `localhost:5433` (database `app`). Then apply the migrations:

```bash
npm run db:migrate --workspace=api
```

### 2. Environment

Copy each example file and fill in your own values:

| File | What it needs |
|---|---|
| `apps/taskboard/api/.env` (from `.env.example`) | `DATABASE_URL`, `PORT`, Better Auth secret and URLs, Google and GitHub OAuth apps, optional Resend key |
| `apps/taskboard/api/.dev.vars` (from `.dev.vars.example`) | the same secrets for `wrangler dev` |
| `apps/taskboard/tasks/.env` (from `.env.example`) | `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`) |
| `apps/web/.env` (from `.env.example`) | `NEXT_PUBLIC_TASKS_URL`, and an optional read-only `GITHUB_TOKEN` for the contribution graph |

Never commit these files.

### 3. Run

```bash
npm run dev
```

Or one app at a time:

```bash
npm run dev --workspace=web     # http://localhost:3000
npm run dev --workspace=tasks   # http://localhost:3001
npm run dev --workspace=api     # http://localhost:8000 (Node)
```

To run the API as a Worker locally instead (with the Durable Object and rate limiters), use `npm run dev:worker --workspace=api` (port 8787).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `lint` | Run across every workspace through Turborepo |
| `npm run db:generate --workspace=api` | Generate a Drizzle migration from `src/db/schema.ts` |
| `npm run db:migrate --workspace=api` | Apply migrations |
| `npm run db:studio --workspace=api` | Open Drizzle Studio |
| `npm run email:preview --workspace=api` | Preview the transactional emails |
| `npm run deploy --workspace=api` | Deploy the API to Cloudflare Workers |

API tests use Node's built-in test runner and need a database:

```bash
cd apps/taskboard/api && npx tsx --test tests/*.test.ts
```

## Deployment

- **API**: `wrangler deploy` from `apps/taskboard/api`. Postgres is reached through Hyperdrive; secrets are set with `wrangler secret put`.
- **Taskboard** and **portfolio**: each Next.js app deploys on its own, with its root directory set to `apps/taskboard/tasks` or `apps/web`.
