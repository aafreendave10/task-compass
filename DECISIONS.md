# DECISIONS.md — Task Compass

Format for each entry: Decision / Context / Options Considered / Chosen Option / Reason / Impact

---

## Decision: Keep env variable name as OPENAI_API_KEY despite using Groq
- Context: classify/route.js uses the `openai` npm package pointed at Groq's
  OpenAI-compatible endpoint. The env variable is named OPENAI_API_KEY, which
  is misleading since Groq is the actual provider.
- Options: rename the variable to GROQ_API_KEY (touches .env.local and Vercel
  settings); or keep the existing name and just document it clearly.
- Chosen option: keep OPENAI_API_KEY as-is.
- Reason: renaming provides no functional benefit and risks breaking the
  live deployment if a value is missed during the rename.
- Impact: ENVIRONMENT_AND_SECRETS.md updated to clarify this is Groq, not OpenAI.

## Decision: Stop chasing "unlimited AI" tools; use one steady workflow instead
- Context: Cycled through DeepSeek (hallucinated in v2), Cursor (free tier ran
  out), Gemini (required separate API key setup) — all hit friction.
- Options: Keep searching for a truly unlimited free AI tool; or settle into
  one consistent assistant + manual copy/paste workflow.
- Chosen option: Work directly with Claude in chat, one file at a time,
  no separate API key or tool required.
- Reason: Removes the rate-limit/tool-switching problem entirely for this
  project's development process.
- Impact: Slower per-step (manual copy/paste) but far more reliable.

---

## Decision: Don't delete/rebuild the project from scratch
- Context: Early frustration led to considering deleting all GitHub repos
  and Vercel projects and starting over.
- Options: Full delete and rebuild; or patch the existing working v2 branch.
- Chosen option: Keep the existing repo, patch specific broken files only.
- Reason: v2 branch was already ~90% working; a full rebuild would have
  discarded working code over a handful of fixable bugs.
- Impact: Faster path to a stable v2; established the branch-per-version
  workflow now documented in DEVELOPMENT_WORKFLOW.md.

---

## Decision: One repo, branch-per-version (not separate repos for v1/v2/v3/v4)
- Context: Original plan was 4 separate versions, unclear if that meant
  4 separate repos/projects.
- Options: Separate repo per version; or one repo with branches.
- Chosen option: One repo, each version as its own branch, branching from
  the previous version's branch.
- Reason: Avoids duplicated setup, keeps history linear and traceable,
  makes it easy to compare versions.
- Impact: v3 will branch from v2, v4 from v3, eventually merging the final
  version into main.

---

## Decision: No separate "chat feature" for clarifying questions
- Context: Colleague feedback said the app assumes deadlines instead of
  asking; initial idea was a dedicated chat interface for clarification.
- Options: Build a full separate chat feature; or have the existing decode
  flow surface an inline clarifying question when uncertain.
- Chosen option: Inline clarifying question during the existing decode flow.
- Reason: Simpler to build, matches how conversational AI already works,
  avoids scope creep before V2 is even stable.
- Impact: V3 scope includes an inline clarification step, not a new chat UI.

---

## Decision: Assignment and Lecture features deferred to V4
- Context: Both were part of the original vision but not urgent based on
  current feedback (calendar view and clarification flow ranked higher).
- Options: Build all requested features in V3; or sequence them.
- Chosen option: V3 = calendar view + clarification flow only.
  V4 = assignment + lecture note features.
- Reason: Keeps V3 scope focused and shippable; avoids building new features
  on top of an AI flow that isn't fully trustworthy yet.
- Impact: Documented in V2_TO_V3_TRANSITION.md as explicitly out of V3 scope.

## Decision: Always run drizzle-kit push with schema fully in sync
- Context: When conversations/messages tables were added, drizzle/schema.js
  temporarily had no `histories` export (it was removed, not yet re-added).
  Running `drizzle-kit push` at that point caused it to treat the live
  `histories` table as orphaned and silently drop it, since no interactive
  prompt specifically warned about deletion (only "create" vs "rename" for
  the new tables). Test data was lost (non-critical, but could have been
  real user data).
- Options: be more careful about schema completeness before every push;
  or add a safeguard/backup step before schema pushes going forward.
- Chosen option: going forward, before running `drizzle-kit push`, confirm
  the full schema file (cat it) and check for any table that exists in the
  live database but is missing from the file — treat that as a red flag,
  not routine.
- Reason: prevents accidental data loss during future schema changes,
  especially once real user data exists (not just test data).
- Impact: process change only, no code change. Documented here so future
  schema migrations are done with this specific risk in mind.