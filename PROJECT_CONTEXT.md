# PROJECT_CONTEXT.md — Task Compass

## What This Is
Task Compass is an AI-assisted student productivity and learning platform.
Students paste a syllabus, assignment, or lecture content, and the app
turns it into a clear, prioritized plan — instead of the student having
to manually parse dense, disorganized course material.

## Who It's For
- High school students
- University students (initial focus: Canada, starting with University of Waterloo network)
- Later: college students, international students

## Core Product Loop
PLAN → DO → LEARN → REVIEW → TEST → REFLECT → PLAN AGAIN

## The Problem
Students struggle with:
- Time management and procrastination
- Knowing what to prioritize
- Managing assignments/deadlines across multiple courses
- Organizing scattered learning materials
- Reviewing lecture content and testing their own understanding

Students are also wary of AI tools because of:
- Hallucinations / incorrect info
- Privacy concerns
- Academic integrity concerns
- Being accused of cheating
- Over-relying on AI instead of actually learning

## Design Principles (non-negotiable)
- AI supports learning — it does not replace student thinking.
- When the AI is unsure (e.g. an unclear deadline), it asks a clarifying
  question instead of silently guessing.
- The app only works from what the student provides — it does not pull in
  outside answers, reducing hallucination risk and building trust.
- Interface should feel clean, conversational, and approachable —
  not corporate, not intimidating, not overwhelming.

## What This Is NOT
- Not a homework-answering / cheating tool
- Not trying to replace a student's own studying and thinking
- Not aiming to be "one more AI app with usage limits and paywalls" —
  the frustration of stacking multiple rate-limited tools is a problem
  this product intentionally avoids for its users

## V3 Update: Chat Interface
Starting in V3, Task Compass shifted from a single input-and-results page
into a full conversational AI interface (sidebar + chat thread + input bar) —
built specifically for students with Syllabus / Assignment / Lecture
as the core modes.

### Key Features in V3:
- Each decode becomes a saved "conversation" (renameable, deletable)
- Main view is a message thread (user input as a message, AI output as a message)
- Assignment feature added as a real, working mode alongside Syllabus
- Lecture shown as placeholder ("Coming soon"), full build in V4
- Calendar added as a new sidebar destination, auto-populated from decoded tasks
- File upload support (text, PDF, DOCX)
- Modes can be switched mid-conversation (all modes connected in one thread)
- Floating input box (Claude-style, minimal UI)
- Fully responsive design (sidebar + desktop)

## Current Live Status
- **Deployed:** task-compass-nine.vercel.app
- **Branch:** v3
- **Status:** Core features stable. UX improvements in progress.