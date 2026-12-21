# DECISIONS.md — Task Compass

Format: Decision / Context / Options Considered / Chosen Option / Reason / Impact

---

## Decision: V3 scope locked, V4 features deferred
- Context: V3 shipped working app (chat, calendar, assignment mode, file upload).
  Further requests are new work, not V3 fixes.
- Chosen option: Branch v4 from v3, treat new features as V4 scope.
- V4 scope: full Lecture mode, dark mode, mobile optimization, dashboard/analytics,
  navy/purple color system, logo mark, search bar, manual direct-edit on calendar tasks.
- Impact: v3 remains stable and complete. New work happens on v4 going forward.

---

## Decision: Modes are connected (all in one thread)
- Context: Original design had separate sessions for Syllabus vs Assignment.
  Feedback showed students want to reference a syllabus while working on an assignment.
- Chosen option: All three modes (Syllabus, Assignment, Lecture) live in one conversation thread.
  Mode can be switched mid-conversation. AI retains full context.
- Impact: Users can paste a syllabus, then switch to Assignment mode and say
  "based on what I just shared, here's my essay assignment" and the AI understands.

---

## Decision: AI confirms ambiguous dates only, not every date
- Context: Student feedback said the AI "assumed" deadlines instead of asking.
- Chosen option: AI only confirms ambiguous dates (e.g. "Tuesday" with no explicit date),
  not every date. Same for vague task titles.
- Reason: Matches human behavior — no one asks "did you mean Oct 12?" when you said Oct 12.
  Reduces friction while fixing the real complaint.
- Impact: Tasks get a `needs_confirmation` flag. Clarifications happen through normal
  chat follow-up.

---

## Decision: Keep env variable as OPENAI_API_KEY despite using Groq
- Context: `classify/route.js` uses the `openai` npm package pointed at Groq's endpoint.
  Variable name is misleading.
- Chosen option: Keep the name, document it clearly.
- Reason: Renaming risks breaking live deployment if a value is missed during rename.
- Impact: ENVIRONMENT_AND_SECRETS.md notes this quirk.

---

## Decision: Use Turso + Drizzle, not Firebase
- Context: Feedback suggested Firebase for backend.
- Chosen option: Stay with Turso (SQLite-compatible) + Drizzle ORM.
- Reason: Simpler mental model, more control, easier to understand as a student learning.
- Impact: Faster learning, but slightly more setup than Firebase.

---

## Decision: Always run drizzle-kit push with schema fully in sync
- Context: During V3 migration, `histories` table was temporarily undeclared, causing deletion.
- Chosen option: Before any `drizzle-kit push`, verify the full schema file
  and check for missing tables.
- Reason: Prevents accidental data loss once real user data exists.
- Impact: All future schema migrations checked before push.

---

## Decision: File upload reads text only (no OCR yet)
- Context: Users want to upload PDFs of lecture notes.
- Chosen option: Support .txt, .pdf (text-based), .docx. Handwritten/image PDFs fail gracefully.
- Reason: OCR adds complexity and cost.
- Impact: Users see clear error message on image PDFs. Full OCR deferred to V4.

---

## Decision: Clerk sign-up does NOT require username or phone
- Context: Clerk default flow had too many fields.
- Chosen option: Disable username and phone requirements. Email verification only.
- Reason: Simpler, faster signup.
- Impact: Sign-up flow reduced to 2 steps.

---

## Decision: Input box max height 5-6 lines with internal scrollbar
- Context: Input box growing infinitely hides prior chat history.
- Chosen option: Cap at `max-h-[120px]` (≈5-6 lines) with internal scroll.
- Reason: Chat context remains visible above.
- Impact: Better conversational UX.

---

## Decision: Landing page is V3 priority
- Context: Current landing page is empty/unclear.
- Chosen option: Redesign landing page before V4 starts.
- Reason: First impression matters for user conversion.
- Impact: V3 scope includes landing page redesign.

---

## Decision: Custom account avatar limited to trigger button only
- Context: Wanted custom "first initial" avatar instead of Google profile pic.
- Chosen option: Keep letter overlay on the trigger button only; popover stays default.
- Reason: Clerk popover uses a dynamic portal; attempting overlay hacks leads to UI issues.
- Impact: True server-side custom avatar deferred to V4 via Clerk webhook.

---

## Decision: Calendar editing — AI chat-edit first, manual direct-edit deferred
- Context: Managing calendar task edits.
- Chosen option: AI chat-edit first via existing message API.
- Reason: Tasks stored inside JSON message history, not individual DB rows.
- Impact: Manual click-to-edit deferred to V4 schema overhaul.