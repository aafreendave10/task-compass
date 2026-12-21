# V2_TO_V3_TRANSITION.md — Task Compass

## Purpose
This document logs the structural changes and readiness checklist cleared during the transition from V2 to V3.

---

## High-Level Shift

**V2 (Previous):**
- Single input → decode button → results displayed as static card
- History stored in `histories` table
- Simple, single-page app

**V3 (Current):**
- Conversational chat interface (sidebar + message thread + floating input)
- Each decode becomes a saved "conversation" (renameable, deletable)
- New tables: `conversations` (threads) + `messages` (individual turns)
- Legacy `histories` table kept for database backward compatibility
- Assignment mode added as first-class feature
- Lecture mode placeholder (full build deferred to V4)
- Calendar view integrated as sidebar destination
- File upload support added (text, PDF, DOCX)
- Mid-conversation mode switching enabled

---

## Data Model Changes

### V2 Schema
```javascript
histories: { id, userId, title, type, syllabusText, tasks, createdAt }