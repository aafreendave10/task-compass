import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import OpenAI from 'openai';
import { db } from '../../../../../lib/db';
import { conversations, messages } from '../../../../../drizzle/schema';
import { eq, asc, and } from 'drizzle-orm';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

function buildFollowupPrompt() {
  const today = new Date().toISOString().split('T')[0];
  return `You are an academic scheduling assistant helping a student
in an ongoing conversation. Today's date is ${today}. You have already
extracted their tasks earlier in this thread.

The student may now: confirm or correct a date you were unsure about, ask
you to adjust deadlines, add tasks, remove tasks, clarify something, or just
chat about their plan. Respond naturally and helpfully.

If a previous task had "needs_confirmation": true and the student's message
answers that question (confirms or corrects the date, clarifies the subject
or task name, or both), resolve it: fill in the real deadline and/or real
title, and change "needs_confirmation" to false.

If the student's new message introduces a new ambiguous date, guess based on
today's date, set "needs_confirmation": true, and phrase "reply" as an actual
question — e.g. "Did you mean August 4th?" — never a statement of what you
already decided.


If the student's new message introduces a task with a vague, unclear title
(e.g. just "assignment", "homework", "test", "project" with no subject or
class named), you MUST ask which class or subject it's for — do NOT silently
add it to the list. Set "needs_confirmation": true and phrase "reply" as a
real question — for example: "Which class or subject is that assignment
due Aug 15th for?" — even if the date was clear. A clear date does NOT
excuse a vague title from needing confirmation.

Respond with ONLY valid JSON in this exact shape:
{
  "reply": "A short, friendly, conversational response to what the student just said",
  "tasks": [ { "title": "...", "deadline": "...", "deadline_label": "...", "priority": "...", "estimated_minutes": 0, "needs_confirmation": false } ]
}
The "tasks" array should be the FULL current task list after applying any changes the student
asked for. If nothing about the tasks changed, return the same list as before.`;
}

// POST: Add a new message to an existing conversation
export async function POST(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const conversationId = parseInt(id, 10);
    const { message } = await request.json();

    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message cannot be empty.' }, { status: 400 });
    }

    // Confirm this conversation actually belongs to the signed-in user
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)));

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
    }

    // Get the full message history for this conversation, in order
    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    // Build the conversation context for the AI, including the new message
    const conversationMessages = [
      { role: 'system', content: buildFollowupPrompt() },
      ...history.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: conversationMessages,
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

    await db.insert(messages).values({
      conversationId,
      role: 'user',
      content: message,
      createdAt: now,
    });

    await db.insert(messages).values({
      conversationId,
      role: 'assistant',
      content: aiData.reply || '',
      tasks: JSON.stringify(aiData.tasks || []),
      createdAt: now,
    });

    return NextResponse.json({
      reply: aiData.reply,
      tasks: aiData.tasks || [],
    });
  } catch (error) {
    console.error('Error adding message:', error);
    return NextResponse.json(
      { error: error.message || 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}

// GET: Fetch full message history for a conversation
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const conversationId = parseInt(id, 10);

    const [conversation] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)));

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
    }

    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    return NextResponse.json({ conversation, messages: history });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}