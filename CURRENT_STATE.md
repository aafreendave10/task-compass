# CURRENT_STATE.md — Task Compass V2

STATUS: AUDITED (Phase B complete)
Last updated: after v2 stabilization fixes + documentation cleanup

## Framework & Core Dependencies
- Next.js 16.2.11 (App Router)
- React 19.2.8
- Tailwind CSS 3.4.19
- Clerk (@clerk/nextjs 7.6.1) — authentication
- Turso (@libsql/client 0.17.4) — database
- Drizzle ORM 0.45.2 + drizzle-kit 0.31.10 — database layer
- openai npm package (4.104.0), pointed at Groq's OpenAI-compatible endpoint
  — NOT actually calling OpenAI, despite the package name

## Application Structure
- `app/page.js` — home page: syllabus input, tabs (Syllabus active;
  Assignment/Lecture disabled, not yet built), decode button, results
  grouped by day, Copy All Tasks
- `app/history/page.js` — lists all saved history entries with relative
  dates ("Just now", "2h ago", etc.)
- `app/components/Sidebar.jsx` — persistent sidebar showing recent history,
  New Chat button, sign-in prompt when logged out
- `app/api/classify/route.js` — POST endpoint, sends syllabus text to Groq,
  returns structured JSON tasks
- `app/api/history/route.js` — POST (save) and GET (fetch) history entries
  for the signed-in user
- `lib/db.js` — Turso client + Drizzle setup
- `drizzle/schema.js` — single `histories` table (id, userId, syllabusText,
  tasks, createdAt)
- `middleware.ts` — Clerk auth middleware, applies to all routes except
  static assets

## Authentication
- Clerk, via `useUser()` client-side and `auth()` server-side
- Sign in/up modals on the home page; history features require sign-in

## Database
- Turso (SQLite-compatible), one table: `histories`
- `createdAt` bug (broken years) fixed — see CHANGELOG.md
- Old rows saved before the fix still contain broken timestamps; no
  manual-delete feature yet for users to clear these themselves

## AI Integration
- Groq (llama-3.3-70b-versatile model), called via OpenAI-compatible SDK
- `max_tokens: 4096` safeguard added to prevent silent truncation
- Known unresolved issue: user-reported missing tasks on decode for at
  least one real syllabus input — not yet reproduced/diagnosed

## Environment Variables (see ENVIRONMENT_AND_SECRETS.md for full table)
- OPENAI_API_KEY, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY

## Working Features
- Syllabus paste → decode → prioritized task list grouped by day
- Sign in/up, auto-save on decode when signed in
- Sidebar history list + click-to-reload
- History page with relative dates
- New Chat reset
- Copy All Tasks to clipboard

## Known Gaps / Not Yet Built
- Assignment tab (UI present, disabled, no functionality) — deferred to V4
- Lecture tab (same as above) — deferred to V4
- No calendar view yet — planned for V3
- No inline AI clarifying-question flow yet — planned for V3
- No manual delete for old/broken history entries — planned, not yet built
- Missing-task extraction issue — unresolved, needs reproduction with
  real input before a fix can be designed

## Deployment
- GitHub repo: Aafreen-git/task-compass
- Branch `main` = frozen V1
- Branch `v2` = current, live in production on Vercel
  (task-compass-nine.vercel.app)
- Vercel Toolbar disabled for both Preview and Production

