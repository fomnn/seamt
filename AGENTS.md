# AGENTS.md

## Product

Seamt is an AI platform: type any topic and it generates structured learning materials (courses with chapters/subchapters and quizzes) plus cheatsheets. Browsing is public; generating requires an account. New Google users get a profile auto-created from their OAuth identity — there is no profile-completion step.

## Stack

- **Nuxt 4** app (Nuxt's `app/`, `server/`, `shared/` layout) deployed as a **Cloudflare Worker** via the `cloudflare-module` Nitro preset (`nodejs_compat`).
- **Cloudflare**: D1 (SQLite) via `drizzle-orm/d1`; KV (`KV_CACHE`) for caching; Queues (`RESOURCE_CREATION_QUEUE`) for async AI generation.
- **drizzle-orm is `1.0.0-beta`**: relations use the new `defineRelations(...)` API and reads use the new `db.query.*` shape. Don't copy classic `relations()` / old query-builder examples from the docs.
- **UI**: Nuxt UI `v4` (`U*` components, `useToast`, `TableColumn` types) + Tailwind CSS 4 wired through the `@tailwindcss/vite` plugin (**not** the Nuxt module). Also `@nuxt/fonts`, `@nuxt/icon`, `@nuxt/image`, `@vueuse`, `@formkit/auto-animate`.
- Nuxt UI pulls TipTap; `@tiptap/core` and `@tiptap/pm` are pinned to `3.35.1` in `pnpm.overrides` so they match the extension versions resolved by `@tiptap/starter-kit`. Without the pin, `pnpm dev` fails during Vite dependency optimization (`getPreviousBlockSibling` is missing from core 3.20.4).
- **State**: Pinia (`@pinia/nuxt`) — e.g. `app/stores/recently-queued-resources.ts`.
- **Auth**: `nuxt-auth-utils`, **Google OAuth only** — no email/password.
- **i18n**: `@nuxtjs/i18n` with locales `en` (default) + `id`.
- **AI**: Vercel AI SDK v6 + `@ai-sdk/deepseek` (`deepseek-chat`).

## Commands

- Install: `pnpm install` (pnpm 10 pinned via `packageManager`, CI uses Node 22; runs `nuxt prepare` via postinstall, generating `.nuxt` — required before typecheck).
- Dev: `pnpm dev` — port **3100**, not the Nuxt default. It proxies local D1/KV from `wrangler.jsonc` through Wrangler (`getPlatformProxy`, state in `.wrangler/state`), but the Nuxt dev server has no queue consumer.
- Local Cloudflare runtime: `pnpm preview` (full build + `wrangler dev`). This runs the actual Worker, including the queue consumer, against the same local D1/KV state.
- Build: `pnpm build`. Deploy: `pnpm deploy` (build + `wrangler deploy` from the repo root using root `wrangler.jsonc`). `nitro.cloudflare.deployConfig` is disabled so Wrangler uses the root config directly and named environments work.
- CI: `.github/workflows/deploy.yml` runs only on push to `main` (install → migration drift check → build → apply remote D1 migrations → deploy; the migrate step writes a D1 Time Travel restore bookmark to the job summary). `.github/workflows/deploy-dev.yml` runs on pushes to the `dev` branch (and manual dispatch), uses the GitHub `dev` environment with dev-only secrets (`DEV_*`), and deploys the `dev` Wrangler environment (`seamt-dev` at `dev.seamt.perkedel.org`, with separate D1/KV/queue) after applying migrations to dev D1. There are no CI lint/typecheck/tests, so run `pnpm lint`, `pnpm fmt:check`, and `pnpm typecheck` yourself before pushing.
- Lint: `pnpm lint` / `pnpm lint:fix` (**oxlint**, not ESLint). `max-lines` is an **error at 600 lines** — split files rather than growing them.
- Format: `pnpm fmt` / `pnpm fmt:check` (**oxfmt**, not Prettier). Style: no semicolons, 2-space indent, imports auto-sorted. Existing code is oxfmt-formatted — keep it that way. `*.md` and generated/migration files are ignored by oxfmt.
- Typecheck: `pnpm typecheck` (`nuxt typecheck`, needs `.nuxt` present).
- Tests: none exist (`pnpm test` echoes a placeholder). Do not invent a test setup.
- Commits: use conventional commit types (`feat`, `fix`, `chore`, ...). The release workflow was removed — CI only deploys, so releases are currently manual/none.
- Worker types: `pnpm cf-typegen` regenerates `shared/worker-configuration.d.ts` from `wrangler.jsonc`. Re-run after changing bindings; don't hand-edit that file.

## Where things live

- `server/api/**` — file-based Nitro routes (`*.get.ts` / `*.post.ts` / `*.put.ts` / `*.delete.ts`).
- `server/db/schema.ts` — single-file Drizzle schema + `defineRelations`; `server/db/queries/*` — `cachedFunction`-wrapped read helpers; `server/db/migrations/<ts>_<name>/` — one folder per migration.
- `server/utils/**` — auto-imported helpers (`db`, `cache`, `queue`, `validation`, `logger`, `ai/`).
- `server/plugins/resource-creation-consumer.ts` — queue consumer. `server/constants/` — cache names + generation constants. `server/types/queue.ts` — queue message union.
- `shared/validations/**` — valibot schemas reused by both server and client; `shared/types/**` — cross-boundary types; `shared/utils/**` — helpers used by both server and client (e.g. the generated-content XSS sanitizer).
- Cloudflare bindings arrive as `event.context.cloudflare.env` (`DB`, `RESOURCE_CREATION_QUEUE`); KV is reached indirectly via `useStorage("cache")`. That context type is hand-written in `shared/env.d.ts`.
- `app/pages/`, `app/components/`, `app/composables/`, `app/stores/`, `app/middleware/`, `app/layouts/` — standard Nuxt auto-import layout.
- Path aliases: `~~/` = repo root, `~/` = `app/` (Nuxt 4 layout), plus `#server/` and `#shared/`. All resolve — match the file's existing style when editing.

## DB / migrations (biggest gotcha)

- Schema lives in `server/db/schema.ts`; `pnpm db:generate` (drizzle-kit) writes folder-per-migration under `server/db/migrations/<ts>_<name>/`.
- Wrangler D1 needs flat `.sql` files, so **never run `wrangler d1 migrations apply` directly**. Use `pnpm db:migrate` (local), `pnpm db:migrate:remote` (prod), or `pnpm db:migrate:remote:dev` (dev environment): `.dev-scripts/migrate-db.ts` copies each folder's `migration.sql` into a temp `d1-migrations/`, applies via wrangler, then cleans up.
- Don't hand-edit already-applied migrations. Some folders (e.g. `20260321161000_profile_owner_unique/`) intentionally have no `snapshot.json` — that is fine.
- `useDatabase(...)` accepts either an `H3Event` or a raw `D1Database` and returns a Drizzle instance with relations bound. Both forms appear in the codebase.
- Run `pnpm db:migrate` before `pnpm dev`/`pnpm preview` on a fresh checkout. CI fails if `pnpm db:generate` would create a migration that is not committed, then applies pending migrations to remote D1 before deploying (a D1 Time Travel restore bookmark is printed in the job summary). `pnpm deploy` locally still does **not** apply migrations; use `pnpm db:migrate:remote`. Migrations run while the previous Worker and queue consumer may still serve traffic, so keep them additive/backward-compatible (expand/contract for renames and drops).
- Course visibility is `isPublic` plus `publishedAt` (unpublished courses are treated as missing); private courses are only readable by their owner (403). Toggles live at `POST /api/courses/:courseId/update-to-public` and `update-to-private`. Cheatsheet list/detail routes expose only public or owner rows, with matching toggles and delete under `/api/cheatsheets/:cheatsheetId`. Cheatsheets can be generated from a topic or condensed from one of the user's own finished courses (one section per chapter); the source course link is only returned to the cheatsheet owner.

## Caching

- Course reads go through the `cachedFunction` wrappers in `server/db/queries/*` (`cachedCourse`, `cachedChaptersByCourseId`, `cachedChapter`, `cachedQuizzesByChapterId`, `cachedSubChaptersByChapterId`, `cachedCheatsheet`), backed by KV `cache` storage; cache names live in `server/constants/cache.ts`. List endpoints are not cached.
- `maxAge` is **1 second in dev** and 30 days in prod, so stale-cache bugs are much easier to reproduce in `pnpm preview` than in `pnpm dev`.
- Course mutations call `invalidateCourseCaches(courseId, chapterIds)` (delete, visibility changes, metadata updates, finalization). It drops the course, chapter list, and per-chapter detail/subchapter/quiz keys. Generated content is otherwise immutable; if you start editing those tables directly, invalidate their caches too.
- The cheatsheet detail route uses `cachedCheatsheet` (`cachedFunction`, name `cheatsheet`, 30 days) keyed by ID, with a visibility check in the route. `invalidateCheatsheetCache(cheatsheetId)` is called on finalization, visibility changes, and delete. Generated content is otherwise immutable.
- Per-user data (quiz attempts, chapter progress) is deliberately **not** cached — per-user reads bypass KV.

## Async generation flow

- `POST /api/generate` validates the body, applies rate limits (max 2 in-progress jobs, 15s cooldown, 20/day; a duplicate in-progress topic returns the existing row), writes an availability row (status `in_progress`) and enqueues `generate_course` / `generate_cheatsheet` onto `RESOURCE_CREATION_QUEUE`. A failed enqueue marks the availability row `failed` before returning 502.
- Course generation is **chained per chapter**: `generate_course` produces the metadata, inserts the unpublished `courses_table` row and `course_generation_chapters_table` checkpoints, then dispatches `generate_course_chapter` for order 1. Each chapter message generates one chapter, writes it with `db.batch`, marks its checkpoint `generated`, then dispatches the next chapter (or finalizes the course when all chapters are done). Keep the chain sequential — cross-chapter subchapter dedup reads already committed subchapters.
- Cheatsheet generation is **chained per section**: `generate_cheatsheet` produces the title/description and section outline, stores the generated title/description on `cheatsheet_availability_table`, inserts `cheatsheet_generation_sections_table` checkpoints, then dispatches `generate_cheatsheet_section` for order 1. Each section message generates its entries, stores them as JSON on the checkpoint, and dispatches the next section. The `cheatsheets_table` rows are only inserted once at finalization with the existing atomic delete-first batch. That staging is deliberate: a cheatsheet is a small aggregate, so it avoids a `published_at` column and keeps partial content out of the public tables while still allowing resume.
- From-course cheatsheets use the user's own published course: metadata comes from the course title/description plus chapters, each chapter becomes one section (`sourceChapterId` on the checkpoint), and the entries prompt receives that chapter's subchapter HTML bounded by `MAX_CHEATSHEET_SOURCE_CHARS_PER_SECTION`. Quizzes are not used as source material.
- `courses_table.published_at` is set only at finalization, together with the availability status `generated`. Course lists, `cachedCourse`, and `requireVisibleCourse` treat unpublished courses as missing, so partially generated content never leaks. `requireVisibleCourse` is the single access check for course, chapter, subchapter, quiz, progress, and quiz-attempt routes.
- In dev (`import.meta.dev`) `POST /api/generate` runs the consumer logic inline via `event.waitUntil`; `processQueueMessage` dispatches the next chapter inline too because the dev server has no queue consumer. With `NUXT_SIMULATE_GENERATION=1` it instead inserts dummy data ~10s after the request. Real queue consumption only happens in the deployed Worker or `pnpm preview` (`wrangler dev`).
- `generateAI` (`server/utils/ai/common.ts`) calls DeepSeek through the AI SDK. Object schemas go through `Output.object`, so valibot schemas are converted to JSON Schema with `toJsonSchema` and wrapped in the AI SDK's `jsonSchema()` helper at that boundary, then the result is validated with valibot. Array schemas skip `Output.object`: the raw text (code fences stripped) is parsed and validated manually with `v.safeParse`, because the AI SDK array output expects `{ elements: [...] }` and rejects the bare JSON array — prompts must ask for a bare JSON array.
- The DeepSeek client is created lazily (`getDeepseek`) and reads `process.env.NUXT_DEEPSEEK_API_KEY` at call time — do **not** move it back to module scope, where Nitro freezes runtime config before Cloudflare injects the Worker env.
- The consumer explicitly acks/retries each message. Transient AI errors are retried; valibot validation errors, Drizzle errors, and errors marked `{ retryable: false }` (deadline / attempt cap) mark the availability row `failed` without retrying. On the last allowed attempt (`MAX_QUEUE_MESSAGE_ATTEMPTS`, matching `max_retries: 3`) it marks the course/chapter `failed` and acks. `wrangler.jsonc` runs one message per invocation.
- Each chapter has a 12-minute deadline (`COURSE_GENERATION_DEADLINE_MS`), a 120s timeout per AI call, and at most 4 subchapter attempts. Because every chapter is its own invocation, the total course is no longer bounded by the 15-minute queue limit.
- Course chapters and the final cheatsheet content are written with a single `db.batch` that deletes the target row first (cascades children), inserts rows, and updates the availability/checkpoint status. This makes a retry after an interrupted insert atomic and idempotent. Don't split those writes back into sequential inserts. The cheatsheet section checkpoints are staged separately and are not public content.
- Generated subchapter HTML is sanitized with the `xss` allowlist in `shared/utils/sanitize-html.ts` before insert, and again inside `cachedSubChaptersByChapterId` for rows generated before the sanitizer existed. Update the allowlist when the prompt's allowed tags change; never render raw AI HTML. Cheatsheet entries are stored as Markdown and rendered through `app/components/markdown-content.vue`, which sanitizes the marked output and applies KaTeX after mount.
- Stale `in_progress` rows older than 20 minutes are marked `failed` by the polling endpoints, with `error_message` stored on the availability row. Courses use `created_at`; cheatsheets touch `updated_at` per generated section and use that for the stale check. `/resources/queued` shows the reason and offers a retry (it re-calls `/api/generate` with the same topic/visibility, or with `sourceCourseId` for a from-course cheatsheet); the floating progress UI distinguishes `failed` from `completed`.
- Cache invalidation goes through `invalidateCourseCaches(courseId, chapterIds)` on delete, visibility changes, metadata updates, and finalization. `cachedCourse` also refuses to cache `null` so an early 404 cannot stick for 30 days.
- `GET /api/courses` and `GET /api/cheatsheets` are paginated (`limit`/`offset`, max 50); courses also filter `published_at`/`archived_at`. Both `/resources/public` and `/resources/mine` are tabbed (courses/cheatsheets) and load more pages with `useRequestFetch` so SSR forwards the session cookie. `GET /api/courses/options` returns the signed-in user's published course IDs/topics for the from-course picker.
- Client-side progress: `app/components/floating-section.global.vue` polls `GET /api/check-queued-resources` and drives the Pinia `RecentlyQueuedResources` store for courses and cheatsheets; `GET /api/queued-resources` backs `app/pages/resources/queued.vue`.
- The cheatsheet detail route uses `cachedCheatsheet` (`cachedFunction`) plus an explicit visibility check, not `defineCachedEventHandler`; cheatsheet list/detail routes only expose public or owner rows. The source course title is added to the detail response only for the cheatsheet owner, so a public cheatsheet generated from a private course does not leak the course title.

## Conventions

- Server utils in `server/utils/**` are auto-imported by Nitro. No explicit imports needed for `useDatabase`, `cachedFunction`, `invalidateCachedFunction`, `processQueueMessage`, etc.
- `app/components/sections/*` get an `S` prefix (e.g. `sections/home-page/hero.vue` → `SHomePageHero`); `*.global.vue` components are global. Component naming follows Nuxt auto-import.
- Frontend routes come from `app/pages` via Nuxt's built-in file-based routing (`vue-router` v5, typed pages enabled).
- Auth middleware: `guest-only.global.ts` (redirects logged-in users away from `auth-*`) and `auth-only.ts` (redirects guests to login with `?redirect=`).
- Google OAuth auto-creates user + profile on first login (`server/routes/auth/google.get.ts`).
- i18n: keep `i18n/locales/en.json` and `id.json` in sync (same keys). Default locale `en` uses unprefixed URLs, `id` is prefixed; no custom strategy is set. Use `useLocalePath()` / `localePath()` for internal links, and the typed helpers in `app/composables/locale-route.ts` (`getDynamicLocalePath`, `useTypedLocaleRoute`, `useCurrentUnLocaleRouteName`) when you need typed route names/params.
- Shared validation lives in `shared/validations/` (valibot v1) and is reused by both server and client. Use `import * as v from "valibot"`; valibot has no method-style `.parse`, so wrap it in a callback (e.g. `readValidatedBody(event, (body) => v.parse(Schema, body))`).
- Per-user features (quiz attempts, chapter progress) live in `quiz_attempts_table` / `chapter_progress_table` and are **not** `cachedFunction`-cached. Progress updates go through `PUT /api/courses/:courseId/chapters/:chapterId/progress` (`visit`/`complete`/`uncomplete`); quiz results via `POST .../quiz-attempts` (which also marks the chapter complete).
- Cheatsheet print/PDF is browser-print based: `app/components/cheatsheet-document.vue` renders the paper view and `app/utils/cheatsheet-themes.ts` defines the color templates plus light/dark token sets. The selected template lives in the `theme` query param and the mode in `mode`; `@media print` hides app chrome, uses A4, and applies page-break rules. Dark PDFs need "Background graphics" enabled. There is no server-side PDF endpoint.
- Design direction: simple but polished, aesthetic and modern. Primary color `blue`, secondary `purple`, neutral `zinc` (`app/app.config.ts`); dark mode is the default preference.

## Environment / secrets

- Local dev needs `.env` at minimum with `NUXT_SESSION_PASSWORD` (session encryption). Google login needs `NUXT_OAUTH_GOOGLE_CLIENT_ID` / `NUXT_OAUTH_GOOGLE_CLIENT_SECRET`; AI generation needs `NUXT_DEEPSEEK_API_KEY`; `NUXT_SIMULATE_GENERATION=1` fakes generation. Copy `.env.example` to start.
- Prod secrets (`NUXT_DEEPSEEK_API_KEY`, `NUXT_SESSION_PASSWORD`, OAuth keys) are set in CI via `wrangler-action` secrets — never commit them.
- Dev deploys use the GitHub `dev` environment with separate `DEV_*` secrets (session password, OAuth client, DeepSeek key, Cloudflare API token) copied into the dev Worker as `NUXT_*`. The Cloudflare account ID is shared.

## Repo caveats

- `.output/`, `.nuxt/`, `.wrangler/`, `d1-migrations/`, `node_modules/`, and `.env` are gitignored build/state dirs; don't edit generated files by hand. `shared/worker-configuration.d.ts` is generated.
