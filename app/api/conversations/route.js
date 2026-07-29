import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import OpenAI from 'openai';
import { db } from '../../../lib/db';
import { conversations, messages } from '../../../drizzle/schema';
import { eq, desc, and, ne } from 'drizzle-orm';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

function buildExtractionPrompt() {
  const today = new Date().toISOString().split('T')[0];
  return `You are an academic scheduling assistant helping a student.
Today's date is ${today}.

Extract ALL assignments, readings, quizzes, and tasks from the text provided.

Rules:
1. Extract EVERY task you find. Do not skip any.
2. If the text gives an explicit date (e.g. "October 12th", "12/10", "Oct 12"),
   convert it to YYYY-MM-DD format and set "needs_confirmation": false for the date part.
3. If the text only gives a relative day name with no explicit date (e.g.
   "Tuesday", "next week", "this Friday"), calculate your best-guess actual
   date based on today's date, set "needs_confirmation": true.
   CRITICAL: your "reply" MUST be phrased as an actual question the student
   needs to answer — NOT a statement telling them what you already decided.
   WRONG: "Next Tuesday is August 2nd, so I've added it for August 2nd."
   RIGHT: "Quick check — by 'Tuesday' did you mean August 2nd?"
   Do this even if you are confident in your guess. The student must confirm
   before the date is considered final.
4. If a date can't be determined at all, set "deadline": "TBD" and
   "needs_confirmation": true.
5. Apply the SAME logic to task titles. If the text gives a specific, clear
   subject or task name (e.g. "Chemistry lab report", "Math test on chapter 4"),
   use it directly with "needs_confirmation": false for the title.
   If the text is vague (e.g. just "assignment", "homework", "test", "project"
   with no subject or detail), keep the vague title but set
   "needs_confirmation": true, and ask about it in "reply" — for example:
   "Which class or subject is that assignment due Aug 15th for?"
6. If BOTH the date and title are ambiguous for the same task, ask about
   both in one combined, natural-sounding question rather than two separate ones.
7. For each task include: "title", "deadline" (YYYY-MM-DD or "TBD"),
   "deadline_label" (a short friendly label like "Tuesday" or "TBD"),
   "priority" (High/Medium/Low), "estimated_minutes", "needs_confirmation"
   (true if EITHER the date or the title is still ambiguous).
8. Respond with ONLY valid JSON in this exact shape:
{
  "reply": "A short, friendly summary, including any clarifying question if needed",
  "tasks": [ { "title": "...", "deadline": "...", "deadline_label": "...", "priority": "...", "estimated_minutes": 0, "needs_confirmation": false } ]
}
If you find no tasks, return an empty tasks array and say so in "reply".`;
}

function buildAssignmentPrompt() {
  const today = new Date().toISOString().split('T')[0];
  return `You are an academic planning assistant helping a student break down
ONE assignment into a manageable step-by-step plan. Today's date is ${today}.

The student will describe a single assignment (e.g. an essay, project, or report).
Your job is to break it into a realistic sequence of sub-tasks working backward
from the final due date — for example: research, outline, draft, revise, final submission.

Rules:
1. If the final due date is explicit, convert it to YYYY-MM-DD, "needs_confirmation": false.
   If it's relative ("next Friday"), guess based on today, set "needs_confirmation": true,
   and ask a real question in "reply" — never state the guess as a done fact.
2. Space out sub-task deadlines sensibly before the final due date, based on how much
   time is available. Don't cram everything the day before.
3. If the assignment topic/subject is vague (e.g. just "essay" with no class or topic
   named), set "needs_confirmation": true on the whole set and ask for it in "reply".
4. Each sub-task needs: "title" (a specific step, e.g. "Draft introduction and thesis"),
   "deadline" (YYYY-MM-DD or "TBD"), "deadline_label", "priority" (High/Medium/Low),
   "estimated_minutes", "needs_confirmation".
5. Respond with ONLY valid JSON in this exact shape:
{
  "reply": "A short, friendly summary of the plan, including any clarifying question if needed",
  "tasks": [ { "title": "...", "deadline": "...", "deadline_label": "...", "priority": "...", "estimated_minutes": 0, "needs_confirmation": false } ]
}`;
}

// POST: Start a new conversation with a first message
export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message, type } = await request.json();

    if (!message || message.trim().length < 10) {
      return NextResponse.json(
        { error: 'Please paste more detail (at least 10 characters).' },
        { status: 400 }
      );
    }

    const promptContent = type === 'assignment' ? buildAssignmentPrompt() : buildExtractionPrompt();

    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: promptContent },
        { role: 'user', content: message },
      ],
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    let aiData;
    try {
      aiData = JSON.parse(response.choices[0].message.content);
    } catch (parseError) {
      return NextResponse.json(
        { error: 'AI returned invalid data. Please try again.' },
        { status: 500 }
      );
    }

    const now = new Date();

    const [conversation] = await db
      .insert(conversations)
      .values({
        userId,
        title: message.substring(0, 60),
        type: type || 'syllabus',
        createdAt: now,
      })
      .returning();

    await db.insert(messages).values({
      conversationId: conversation.id,
      role: 'user',
      content: message,
      createdAt: now,
    });

    await db.insert(messages).values({
      conversationId: conversation.id,
      role: 'assistant',
      content: aiData.reply || '',
      tasks: JSON.stringify(aiData.tasks || []),
      createdAt: now,
    });

    return NextResponse.json({
      conversationId: conversation.id,
      reply: aiData.reply,
      tasks: aiData.tasks || [],
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json(
      { error: error.message || 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}

// GET: List all conversations for the signed-in user
export async function GET(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.userId, userId), ne(conversations.type, 'quick_add')))
      .orderBy(desc(conversations.createdAt));

    return NextResponse.json({ conversations: result });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
  }
}

// PATCH: Rename a conversation
export async function PATCH(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, title } = await request.json();

    if (!id || !title || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'A valid id and non-empty title are required.' },
        { status: 400 }
      );
    }

    await db
      .update(conversations)
      .set({ title: title.trim() })
      .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error renaming conversation:', error);
    return NextResponse.json({ error: 'Failed to rename conversation' }, { status: 500 });
  }
}

// DELETE: Delete a conversation and all its messages
export async function DELETE(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'An id is required.' }, { status: 400 });
    }

    await db.delete(messages).where(eq(messages.conversationId, id));
    await db
      .delete(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json({ error: 'Failed to delete conversation' }, { status: 500 });
  }
}