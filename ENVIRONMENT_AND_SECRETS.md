# ENVIRONMENT_AND_SECRETS.md — Task Compass

IMPORTANT: This file NEVER contains actual secret values — only variable
names and what they're for. Actual values live only in `.env.local`
(which must stay in `.gitignore` and never be committed).

## Required Environment Variables

| Variable Name | Used For | Where It's Used |
|---|---|---|
| `OPENAI_API_KEY` | Calling Groq's AI (via OpenAI-compatible endpoint) to classify/decode syllabus text into tasks | `app/api/classify/route js` |
| `TURSO_DATABASE_URL` | Connecting to the Turso database | `lib/db.js` |
| `TURSO_AUTH_TOKEN` | Authenticating the Turso database connection | `lib/db.js` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk auth — public-facing key, safe to expose to the browser | Clerk setup (likely `middleware.ts` / app config) |
| `CLERK_SECRET_KEY` | Clerk auth — server-side secret, must stay private | Clerk server-side calls |

## Rules
- `.env.local` must never be committed to GitHub. Confirm it's listed in
  `.gitignore`.
- When deploying to Vercel, these same variable names must be added under
  Project Settings → Environment Variables, with real values entered there
  (not in code, not in this file).
- If a variable is missing or misconfigured, the fix is always: check the
  variable NAME matches exactly between `.env.local`, this file, and Vercel's
  settings — never paste the actual value anywhere in chat or in code.

## Status
- [ ] Confirmed `.env.local` exists locally with all variables above set
- [ ] Confirmed `.gitignore` excludes `.env.local`
- [ ] Confirmed all variables are also set in Vercel project settings
      (for both Preview and Production environments)