# DEVELOPMENT_WORKFLOW.md — Task Compass

## Branch Strategy
main (V1 — frozen, historical only)
 └── v2 (current stable, live in production)
      └── v3 (next phase — branches from v2)
           └── v4 (future phase — branches from v3)

Each version branches from the previous one, so nothing has to be rebuilt
from scratch. Once a final version is reached, it merges into main and
older branches can be retired.

To start a new version branch:
git checkout <previous-branch>
git pull origin <previous-branch>
git checkout -b <new-branch>
git push origin <new-branch>

## Per-Change Workflow
1. Identify the specific file(s) that need to change.
2. Get the current full contents of that file (paste or share).
3. Confirm the exact change needed and why.
4. Provide the complete updated file (or precise instructions for a small edit).
5. Apply the change locally (Cmd+A, Delete, paste, save — or a small manual edit).
6. Test locally with `npm run dev`.
7. Confirm the fix works before moving to the next file.
8. Once all planned changes for that step are done and tested:
git add .
git commit -m "clear description of what changed and why"
git push origin <branch-name>

9. Verify on the live Vercel preview/production URL, not just localhost.
10. Update CHANGELOG.md with what was actually completed (see CHANGELOG rule).

## Rules Carried Over From CLAUDE.md
- One step at a time — no large unrelated batches.
- Never assume a step succeeded — wait for terminal output/confirmation.
- On any error: stop, explain simply, give smallest safe fix, wait for result.
- Never touch V1 without explicit instruction.
- Never handle real secrets — only reference env variable names.