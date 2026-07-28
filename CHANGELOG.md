# CHANGELOG.md — Task Compass

Format: newest entries at the top. Only meaningful, completed work is
recorded here — not trivial actions, and never unfinished work marked
as done.

## Bug: histories table accidentally dropped during schema migration (caught and fixed)

- During the conversations/messages migration, drizzle-kit push silently
  dropped the histories table because it was temporarily undeclared in
  schema.js. Table structure restored via drizzle-kit push after re-adding
  the histories export. Lost data was test data only, confirmed non-critical.
- Lesson logged in DECISIONS.md to prevent recurrence with real user data.

## V3 — History rename & delete

- Added `title` and `type` columns to `histories` table in schema.
- Added PATCH (rename) and DELETE endpoints to app/api/history/route.js,
  scoped to the signed-in user's own entries only.
- Added hover-to-reveal rename/delete controls in Sidebar.jsx, with
  inline edit (Enter to save, Escape to cancel) and confirm-before-delete.
- Fixed: dotenv@17.4.2 self-promotional console message traced and
  resolved by pinning to dotenv@16.4.5.

## V2 Audit Complete — V3 Gate Cleared

- Completed full read-only audit of V2 codebase (Phase B), covering all
  pages, components, API routes, auth, database, and AI integration.
- CURRENT_STATE.md filled in with verified findings, replacing the
  placeholder from documentation foundation phase.
- Fixed: documentation mismatch — ENVIRONMENT_AND_SECRETS.md now correctly
  reflects that OPENAI_API_KEY is used to call Groq, not OpenAI.
- Added: max_tokens safeguard to classify/route.js to prevent silent
  response truncation on long syllabus input.
- Simplified: removed redundant flex wrapper div in app/layout.js.
- V2_TO_V3_TRANSITION.md gate status updated to CLEARED — V3 implementation
  may now begin.
---

## V2 — Stabilization fixes (completed)

- Fixed: `createdAt` timestamp bug — schema's `.defaultNow()` on a SQLite
  timestamp column was producing broken years (e.g. "58534"). Removed
  `.defaultNow()` from `drizzle/schema.js`; now set explicitly in
  `app/api/history/route.js` via `createdAt: new Date()`. Requires
  `npx drizzle-kit push` to sync the schema change to Turso.
- Added: relative date formatting ("Just now", "2h ago", "Yesterday", etc.)
  in `app/history/page.js`, replacing the raw "Saved on [full date]" text.
- Fixed: unused `Link` import removed from `app/page.js`.
- Fixed: `jsconfig.json` deprecation warning by adding
  `"ignoreDeprecations": "6.0"`.
- Fixed: missing/incorrect Tailwind `content` paths in `tailwind.config.js`
  were causing an unstyled flash on page load; corrected to cover
  `app/`, `pages/`, and `components/`.
- Confirmed: `app/globals.css` already correctly sets background color
  and hides the Vercel toolbar overlay — no change needed.
- Handled: Vercel Toolbar visibility — disabled via Project Settings →
  Toolbar (set both Pre-Production and Production to Off).
- Confirmed: v2 branch pushed and live in production, feature checklist
  passed on deployed Vercel URL.

---

## Documentation Foundation (completed)

- Created all 8 operational documentation files per CLAUDE.md Section 5:
  CLAUDE.md, PROJECT_CONTEXT.md, CURRENT_STATE.md (placeholder pending
  audit), DEVELOPMENT_WORKFLOW.md, V2_TO_V3_TRANSITION.md, DECISIONS.md,
  ENVIRONMENT_AND_SECRETS.md, CHANGELOG.md (this file).