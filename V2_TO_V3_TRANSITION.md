# V2_TO_V3_TRANSITION.md — Task Compass

## Purpose
This file defines the readiness gate that must be met before V3 development
begins. V3 does not start just because V3 plans exist — V2 must be confirmed
stable first.

## V2 Readiness Checklist
- [x] Core decode flow works (paste syllabus → tasks generated)
- [x] Priority + time estimates display correctly
- [x] Copy All Tasks works
- [x] Login/Signup via Clerk works
- [x] Decode while signed in auto-saves to history
- [x] Sidebar refreshes after a new save
- [x] Clicking a history item reloads it correctly
- [x] New Chat resets the workspace
- [x] History page displays saved items with correct relative dates
- [x] Timestamp bug fixed (createdAt no longer shows broken years)
- [x] Tailwind styling loads correctly and consistently (no unstyled flash)
- [x] Deployed and confirmed working on live Vercel production URL
- [ ] Full audit completed and CURRENT_STATE.md filled in (Phase B, pending)
- [ ] Known feedback items reviewed and triaged (colleague + friend feedback)

## Known Feedback To Address (informs V3 scope)
1. Calendar view requested — list view is hard to parse (colleague feedback)
2. AI sometimes assumes/guesses a deadline instead of asking when unclear
3. AI should ask a clarifying question inline (like a conversational AI does)
   rather than adding a separate dedicated "chat feature"
4. Some tasks were missed on decode — needs investigation (prompt quality or
   input handling issue, not yet diagnosed)

## V3 Scope (approved, pending V2 audit completion)
1. Calendar view of saved tasks
2. Inline AI clarifying questions during the decode flow
3. Investigate and fix missing-task extraction issue

## Explicitly NOT in V3
- Assignment feature (deferred to V4)
- Lecture notes feature (deferred to V4)
- Visual redesign (separate pass, not blocking V3 functionality)

## Gate Status
STATUS: NOT YET CLEARED
Reason: Full V2 audit (Phase B) has not been completed yet. Proceeding to
V3 implementation before this is done would violate the process defined
in CLAUDE.md.