# CHANGELOG.md — Task Compass

Format: newest entries at the top. Only meaningful, completed work is
recorded here — not trivial actions, and never unfinished work marked
as done.


## V3 — Current (ongoing improvements)

### Landing Page Redesign (In Progress)
- Research phase: gathering inspiration from student dashboard landing pages
- Plan: simple headline + visual example + one CTA + 3 bullets (no empty space)
- Not yet started: actual design/build

### Input Box & UX (Completed)
- Replaced top toggle with dropdown menu (plus icon in input area)
- Mode selector moved to right side of input box (next to send button)
- Input box styled as floating Claude-like box (white rounded border, minimal)
- Disclaimer text moved below input ("Task Compass is AI and can make mistakes...")
- Chat area centered on screen

### File Upload (Completed)
- Added plus icon (+) in input area that opens dropdown menu
- Menu option: "Upload from Computer"
- Supports: .txt, .pdf, .docx, .doc
- File content is read and inserted into textarea
- Error handling for unreadable files

### Character Minimum Lowered (Completed)
- Changed from 10 characters to 3
- Now "Hey" is a valid message

### Bug Fixes (Completed)
- Mode toggle now always visible (not hidden after first message)
- Clerk sign-up no longer requires username/phone
- Fixed "Unauthorized" error (users can now properly sign up and use app)
- Sidebar is solid white (no fade effects)
- Input area no longer limited to white bar at bottom (now floating)

### Assignment Mode + Quick Add (Completed in earlier V3 phase)
- `buildAssignmentPrompt()` breaks single assignment into sub-task sequence
- Mode toggle in empty-state chat screen
- Hidden Quick Add conversation per user for fast calendar additions
- Quick Add bar pinned to Calendar page

### Calendar View (Completed in earlier V3 phase)
- Day/Week/Month/Year view modes
- Month as default (Google Calendar-style grid)
- Tasks split into: confirmed (real date), needsConfirmation, noDate
- Previous/Next/Today navigation
- Task edit popup (routes through conversation)

### AI Clarifying Questions (Completed in earlier V3 phase)
- AI receives today's date as context
- Converts relative day names to YYYY-MM-DD
- Asks clarifying questions for ambiguous dates
- Asks for missing subject/class info for vague task titles
- Explicit examples in prompts to teach AI the difference


## V3 — Calendar confirmation/no-date UX fix

- Replaced full-width "Needs confirmation" banner and "No date set" section
  with small clickable pill badges next to the month/week/day label —
  calendar grid stays at the top, not pushed down.
- Grouped "needs confirmation" tasks by conversation instead of listing
  each sub-task with a repeated identical conversation title.
- Clicking any task in either popup opens the same edit box already used
  for calendar tasks — resolves the "go to X to confirm" dead end by
  letting the user respond directly, right there.
- Added click-to-view day list for days with 4+ tasks ("+N more" is now
  clickable), each task opens the same edit popup.
  
## V3 — Lecture placeholder

- Added disabled "Lecture" pill to the home page mode switcher and a
  disabled "Lecture" item in the sidebar, both labeled "Coming soon."
  No functionality yet — full build deferred to V4 per earlier decision.

## V3 — Assignment mode + Quick Add calendar bar

- Added buildAssignmentPrompt() to conversations/route.js — breaks a single
  assignment into a sequenced sub-task plan working backward from the due
  date, instead of flat extraction like Syllabus mode.
- Added Syllabus/Assignment mode toggle to the empty-state chat screen;
  mode is locked once a conversation starts and resets on New Chat.
- Added app/api/calendar/quick-add/route.js — a hidden, persistent
  "Quick Add" conversation per user for fast calendar additions/edits
  without a full syllabus/assignment thread.
- Added pinned Quick Add bar to the Calendar page, plus click-to-edit
  popup on individual calendar tasks (routes edits through that task's
  original conversation).
- Fixed a corrupted prompt-function merge in conversations/route.js caught
  during verification before testing.

## V3 — Calendar view (Day/Week/Month/Year)

- Added app/api/calendar/route.js — aggregates the current, confirmed task
  list across all of a user's conversations, split into confirmed (has a
  real date), needsConfirmation, and noDate groups.
- Added app/calendar/page.js — full calendar UI with Day/Week/Month/Year
  view modes (dropdown selector), Month as default, Google Calendar-style
  month grid, previous/next/today navigation.
- Added Calendar link to Sidebar.jsx.
- Tasks still awaiting AI confirmation are shown separately, not placed on
  the grid, preserving the "AI asks instead of guesses" principle.
  
## V3 — AI clarifying questions for ambiguous dates and titles

- Updated both AI prompts (conversations/route.js and
  conversations/[id]/messages/route.js) to receive today's actual date
  as context, converting relative day names into real YYYY-MM-DD dates.
- Added needs_confirmation logic: AI now asks a real clarifying question
  when a date is relative/ambiguous, or when a task title is too vague
  (e.g. "assignment" with no subject named) — rather than silently
  guessing, directly addressing colleague feedback from earlier testing.
- Iterated prompt wording twice after live testing showed the AI initially
  stating guesses as facts instead of asking; added explicit right/wrong
  examples to the prompt to correct this.
- Verified end-to-end: ambiguous date confirmed and corrected via natural
  follow-up, vague title confirmed and corrected via natural follow-up,
  both without any new confirmation UI — resolved entirely through
  existing chat flow.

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