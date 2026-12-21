# CLAUDE.md — Task Compass Development Rules

## Project Identity
Task Compass is an AI-assisted student productivity and academic planning platform.
Initial market: Canada. Initial users: high school and university students.

Mission: help students know what to do, when to do it, how to learn effectively,
and stay in control of their own learning — not an AI homework-answering tool.

## Version Strategy
- **V1** — FROZEN. Never modify, delete, refactor, or touch without explicit instruction.
- **V2** — STABLE. Core features working, bugs fixed.
- **V3** — CURRENT. Chat interface, calendar, file upload, mode switching. Live in production.
- **V4** — FUTURE. Full Lecture mode, advanced features, dashboard redesign.

## Tech Stack (current, do not replace without approval)
- Next.js 14+ (App Router)
- React 19+
- Tailwind CSS 3.4+
- Clerk (@clerk/nextjs 7.6+) — authentication
- Turso (@libsql/client 0.17+) — database
- Drizzle ORM 0.45+ — database layer
- Groq (llama-3.3-70b-versatile) — AI/LLM calls via OpenAI-compatible SDK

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
8. **Explain code before writing it.** Walk through logic, don't just hand finished code.

## Development Branch Strategy
- **main** = FROZEN V1. Never touch.
- **v2** = Stable. Bug fixes only.
- **v3** = Current active branch. New features and improvements here.
- **v4** = Future. Branch when V3 is complete and stable.

Each version branches from the previous version's branch.