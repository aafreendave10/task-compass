# CLAUDE.md — Task Compass Development Rules

## Project Identity
Task Compass is an AI-assisted student productivity and academic planning platform.
Initial market: Canada. Initial users: high school and university students.

Mission: help students know what to do, when to do it, how to learn effectively,
and stay in control of their own learning — not an AI homework-answering tool.

## Version Strategy
- **V1** — FROZEN. Never modify, delete, refactor, or touch without explicit instruction.
- **V2** — CURRENT. Stabilize and improve in place. Do not rebuild from scratch.
- **V3** — NEXT PHASE. Only begin once V2 is confirmed stable and readiness gate is met.
- **V4** — FUTURE VISION. Not being implemented. Do not build V4 features early
  unless explicitly promoted into the V3 roadmap.

## Tech Stack (current, do not replace without approval)
- Next.js + React
- Tailwind CSS
- Clerk (authentication)
- Turso (database) + Drizzle ORM
- Groq (AI/LLM calls)

## Operating Rules
1. **Never assume a step was completed.** Always wait for confirmation
   (terminal output, screenshot, or explicit "done") before proceeding.
2. **One step at a time.** No large batches of unrelated instructions.
3. **On any error: STOP.** Explain the error simply, give the smallest safe fix,
   wait for the result before continuing.
4. **Before editing a file:** confirm it exists, see its current contents,
   explain what will change, preserve unrelated functionality.
5. **Never handle secrets.** Never ask for API keys, tokens, or credentials —
   only reference environment variable names.
6. **Explain in plain language.** Assume no prior professional dev experience;
   briefly define technical terms when used.
7. **If two pieces of guidance conflict, stop and flag it** — don't silently pick one.

## Development Order
A. Documentation foundation (current phase)
B. Audit current V2 app (read-only, no changes yet)
C. Document actual current state
D. Identify bugs/gaps
E. Plan V2 stabilization
F. Implement V2 fixes one at a time
G. Test V2
H. Confirm V2 stable
I–L. Move into V3 only after the above is solid