# Seamt

Seamt turns any topic into a structured course. Type a subject, and Seamt generates chapters with subchapters, explanations, examples, and quizzes — plus compact cheatsheets for quick reference.

Public courses and cheatsheets are browsable without an account. Generating your own requires one.

**Live:** [seamt.perkedel.org](https://seamt.perkedel.org)

## Features

- **AI-generated courses** — chapters and subchapters generated from a single topic, tailored to the topic rather than a fixed template.
- **Interactive quizzes** — per-chapter quizzes with instant feedback; results are recorded and mark the chapter complete.
- **Progress tracking** — per-chapter progress so you know where to resume.
- **Cheatsheets** — condensed reference material generated for a topic as its own resource.
- **Public and private resources** — course owners can toggle visibility; private courses are readable only by their owner.
- **Async generation** — generation runs on a queue, so requests return immediately and progress is visible while content is built.
- **Google login** — accounts are created automatically from the Google identity on first sign-in.
- **Bilingual UI** — English (default) and Indonesian.

## Tech stack

- **Framework:** [Nuxt 4](https://nuxt.com) with server routes, deployed as a **Cloudflare Worker** via the `cloudflare-module` Nitro preset.
- **Database:** Cloudflare D1 (SQLite) through `drizzle-orm/d1`, with `drizzle-orm` 1.0 beta (`defineRelations` + `db.query.*`).
- **Cache:** Cloudflare KV (`KV_CACHE`).
- **Queue:** Cloudflare Queues (`RESOURCE_CREATION_QUEUE`) for async generation.
- **AI:** Vercel AI SDK v6 with `@ai-sdk/deepseek` (`deepseek-chat`).
- **UI:** Nuxt UI v4, Tailwind CSS 4, Nuxt Fonts/Icon/Image, VueUse, auto-animate.
- **State:** Pinia.
- **Auth:** `nuxt-auth-utils` with Google OAuth.
- **i18n:** `@nuxtjs/i18n` (`en`, `id`).
- **Tooling:** oxlint, oxfmt, TypeScript, Wrangler, drizzle-kit.

## Getting started

Requirements: Node 22, pnpm 10, and a Cloudflare account (for deploys).

```bash
pnpm install
cp .env.example .env   # then set NUXT_SESSION_PASSWORD
pnpm db:migrate        # apply migrations to local D1
pnpm dev               # http://localhost:3100
```

Local D1 and KV are proxied from `wrangler.jsonc` through Wrangler, so no external services are needed for basic browsing. Google login and real generation need the corresponding credentials; set `NUXT_SIMULATE_GENERATION=1` to insert dummy content instead of calling the model.

`pnpm dev` runs only the Nuxt dev server, which has no queue consumer — in dev, generation runs inline in the request. Use `pnpm preview` (build + `wrangler dev`) to exercise the real Worker, including the queue consumer and the production cache TTLs.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NUXT_SESSION_PASSWORD` | Session encryption (required) |
| `NUXT_OAUTH_GOOGLE_CLIENT_ID` / `_SECRET` | Google login |
| `NUXT_DEEPSEEK_API_KEY` | AI generation |
| `NUXT_SIMULATE_GENERATION` | `1` to fake generation with dummy data |

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server on port **3100** |
| `pnpm preview` | Build and run the Worker locally with `wrangler dev` |
| `pnpm build` | Production build |
| `pnpm deploy` | Build and deploy the Worker |
| `pnpm lint` / `pnpm lint:fix` | oxlint |
| `pnpm fmt` / `pnpm fmt:check` | oxfmt |
| `pnpm typecheck` | `nuxt typecheck` (needs `.nuxt`, created by `pnpm install`) |
| `pnpm db:generate` | Generate a Drizzle migration folder from schema changes |
| `pnpm db:migrate` / `db:migrate:remote` / `db:migrate:remote:dev` | Apply migrations to local / production / dev D1 |
| `pnpm cf-typegen` | Regenerate `shared/worker-configuration.d.ts` |
| `pnpm commit` | Commitizen conventional commit |

Run `pnpm lint`, `pnpm fmt:check`, and `pnpm typecheck` before pushing — CI does not run them; on push to `main` it checks for missing migrations, applies pending ones to production D1, then builds and deploys. Pushes to the `dev` branch deploy to the separate `seamt-dev` environment at `dev.seamt.perkedel.org` using its own D1, KV, and queue (or run the workflow manually with `workflow_dispatch`).

### Database migrations

Schema lives in `server/db/schema.ts`. Generate a migration with `pnpm db:generate`, then apply it with `pnpm db:migrate` (local) or `pnpm db:migrate:remote` (production). Wrangler D1 needs flat `.sql` files, so the migration script copies each migration into a temporary `d1-migrations/` directory — don't call `wrangler d1 migrations apply` directly. On push to `main`, CI fails if the schema changed without a committed migration, otherwise applies pending migrations to remote D1 before deploying and prints a Time Travel restore bookmark in the job summary. Local `pnpm deploy` does not run migrations; apply them yourself.

## Project structure

```
app/                  Nuxt app: pages, components, composables, stores, layouts, middleware
  pages/              File-based routes (home, generate, courses, cheatsheets, resources)
  components/         Auto-imported components (sections/* use the S prefix)
server/
  api/                Nitro API routes (*.get.ts / *.post.ts / *.put.ts / *.delete.ts)
  db/                 Drizzle schema, cached queries, migrations
  utils/              Auto-imported helpers (db, cache, queue, validation, AI)
  plugins/            Queue consumer
  constants/          Cache names and generation constants
shared/               Validations, cross-boundary types, Worker env types
i18n/locales/         en.json / id.json (keep keys in sync)
```

## How generation works

`POST /api/generate` validates the request, records an availability row with status `in_progress`, and enqueues a `generate_course` or `generate_cheatsheet` message. The queue consumer (`server/plugins/resource-creation-consumer.ts`) runs the AI generation and writes the result to D1. The client polls `GET /api/check-queued-resources` to show progress.

Course reads are cached in KV via `cachedFunction` wrappers in `server/db/queries/`; per-user data (quiz attempts, chapter progress) is deliberately not cached.

## Deployment

Deploys target Cloudflare Workers. `pnpm deploy` builds and runs `wrangler deploy` using the root `wrangler.jsonc` (D1, KV, Queues, and the custom domain). Production secrets are set as Worker secrets and never committed.

The `dev` environment in `wrangler.jsonc` is deployed by `.github/workflows/deploy-dev.yml` on pushes to the `dev` branch (or manual dispatch), including its own remote D1 migrations. Use `pnpm db:migrate:remote:dev` to apply migrations to the dev D1 manually.

Dev deploys run in the GitHub `dev` environment and use dev-only secrets so branch code never receives production credentials:

| Secret | Notes |
| --- | --- |
| `DEV_CLOUDFLARE_API_TOKEN` | Scoped to the dev Worker, dev D1, dev KV, and dev queue |
| `CLOUDFLARE_ACCOUNT_ID` | Shared repository secret |
| `DEV_NUXT_SESSION_PASSWORD` | Distinct from production so dev sessions are not valid there |
| `DEV_NUXT_OAUTH_GOOGLE_CLIENT_ID` / `_SECRET` | Separate Google OAuth client with `https://dev.seamt.perkedel.org/auth/google` as an authorized redirect URI |
| `DEV_NUXT_DEEPSEEK_API_KEY` | Separate or capped key for dev generation |

Configure the `dev` environment's deployment branch policy to allow only the `dev` branch. The workflow copies these values into the Worker under their usual `NUXT_*` names.
