# AGENTS.md

## Product

Seamt is an AI platform: type any topic and it generates structured learning materials (courses with chapters/subchapters) plus practice quizzes and cheatsheets. Browsing doesn't require an account; generating does. New Google users get a profile auto-created from their OAuth identity — there is no profile-completion step.

## Stack

Nuxt 4 app (Nuxt's `app/`, `server/`, `shared/` layout) deployed as a Cloudflare Worker via the `cloudflare-module` Nitro preset. Data is Cloudflare D1 (SQLite, via `drizzle-orm/d1`); caching via KV (`KV_CACHE`); AI generation runs async through Cloudflare Queues. Styling is Tailwind CSS 4 wired through the `@tailwindcss/vite` plugin (not the Nuxt module). Auth is `nuxt-auth-utils` (**Google OAuth only** — no email/password). i18n locales are `en` + `id`.

## Commands

- Install: `pnpm install` (runs `nuxt prepare` via postinstall, generating `.nuxt` — required before typecheck).
- Dev: `pnpm dev` — port **3100**, not the Nuxt default.
- Local Cloudflare runtime: `pnpm preview` (build + `wrangler dev`). Use this for real D1/KV/queue bindings. Note: `nitro.cloudflare.deployConfig: true` means Nitro rewrites `wrangler.jsonc` during build.
- Deploy: `pnpm deploy` (build + `wrangler deploy`). CI also deploys on every push to `main`.
- Lint: `pnpm lint` / `pnpm lint:fix` (**oxlint**, not ESLint).
- Format: `pnpm fmt` / `pnpm fmt:check` (**oxfmt**, not Prettier). Style: no semicolons, 2-space indent, imports auto-sorted. Existing code is oxfmt-formatted — keep it that way.
- Typecheck: `pnpm typecheck` (`tsc --noEmit`, needs `.nuxt` present).
- Tests: none exist (`pnpm test` echoes a placeholder). Do not invent a test setup.
- Commits: `pnpm commit` (commitizen, conventional commits). `main` is semantic-release-managed (angular preset; `feat` → minor, `fix` → patch, breaking → major, `chore` → no release). Keep commit types intentional.
- Worker types: `pnpm cf-typegen` regenerates `shared/worker-configuration.d.ts` from `wrangler.jsonc`. Re-run after changing bindings.

## DB / migrations (biggest gotcha)

- Schema lives in `server/db/schema.ts`; `pnpm db:generate` (drizzle-kit) writes folder-per-migration under `server/db/migrations/<ts>_<name>/`.
- Wrangler D1 needs flat `.sql` files, so **never run `wrangler d1 migrations apply` directly**. Use `pnpm db:migrate` (local) or `pnpm db:migrate:remote` (prod): `.dev-scripts/migrate-db.ts` copies each folder's `migration.sql` into a temp `d1-migrations/`, applies via wrangler, then cleans up.
- Don't hand-edit already-applied migrations.

## Async generation flow

- `POST /api/generate` writes an availability row and enqueues `generate_course` / `generate_cheatsheet` onto `RESOURCE_CREATION_QUEUE`. The consumer is `server/plugins/resource-creation-consumer.ts` (Nitro `cloudflare:queue` hook) → helpers in `server/utils/ai/`. Generation does **not** run inside the request in prod.
- In dev (`import.meta.dev`) `POST /api/generate` runs the consumer logic inline via `event.waitUntil` (the Nuxt dev server has no queue consumer). With `NUXT_SIMULATE_GENERATION=1` it instead inserts dummy data ~10s after the request. Real queue consumption only happens in the deployed Worker or `pnpm preview` (`wrangler dev`).
- Reads are cached via `cachedFunction` (KV `cache` storage, names in `server/constants/cache.ts`). Any write/mutation must call `invalidateCachedFunction(...)` with the matching cache name or stale data persists.

## Conventions

- Server utils are auto-imported in server code (Nitro default + `~/utils/*/index.ts`). `useDatabase(event)` returns a drizzle instance bound to D1.
- `app/components/sections/*` get an `S` prefix (e.g. `SHomePageHero`); `*.global.vue` components are global. Component naming follows Nuxt auto-import.
- Frontend routes come from `app/pages` via Nuxt's built-in file-based routing (`vue-router` v5, typed pages enabled).
- Auth middleware: `guest-only.global.ts` and `auth-only.ts`. Google OAuth auto-creates user + profile on first login (`server/routes/auth/google.get.ts`).
- i18n: keep `i18n/locales/en.json` and `id.json` in sync; use `useLocalePath()` / `localePath()` for internal links.
- Shared validation lives in `shared/validations/` (zod) and is reused by both server and client.
- Per-user features (quiz attempts, chapter progress) live in `quiz_attempts_table` / `chapter_progress_table` and are **not** `cachedFunction`-cached (per-user reads bypass KV cache). Progress updates go through `PUT /api/courses/:courseId/chapters/:chapterId/progress` (`visit`/`complete`/`uncomplete`); quiz results via `POST .../quiz-attempts`.
- Design direction: simple but polished, aesthetic and modern. Primary color `blue` (see `app/app.config.ts`).

## Environment / secrets

- Local dev needs `.env` at minimum with `NUXT_SESSION_PASSWORD` (session encryption). Google login needs `NUXT_OAUTH_GOOGLE_CLIENT_ID`/`_SECRET`; AI generation needs `NUXT_DEEPSEEK_API_KEY`.
- Prod secrets (`NUXT_DEEPSEEK_API_KEY`, `NUXT_SESSION_PASSWORD`, OAuth keys, Sentry) are set in CI via `wrangler-action` secrets — never commit them.