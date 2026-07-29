import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import OpenAI from 'openai';
import { db } from '../../../../lib/db';
import { conversations, messages } from '../../../../drizzle/schema';
import { eq, and, asc, desc } from 'drizzle-orm';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

function buildQuickAddPrompt(hasHistory) {
  const today = new Date().toISOString().split('T')[0];
  return `You are a fast task-adding assistant for a student's calendar.
Today's date is ${today}.

The student is using a quick-entry bar to add new tasks or make quick edits
to tasks they've added through this same bar before. ${hasHistory ? 'You have prior quick-add messages in this thread for context.' : 'This is the first message in this thread.'}

Rules:
1. If the message describes a new task, extract it. If it references an
   existing task from earlier in this thread, update it instead of duplicating it.
2. If the text gives an explicit date, convert it to YYYY-MM-DD and set
   "needs_confirmation": false.
3. If the date is a relative day name with no explicit date, guess based on
   today's date, set "needs_confirmation": true, and ask a real question in
   "reply" — never state your guess as a done fact.
4. If a title is vague (e.g. just "assignment" with no subject), set
   "needs_confirmation": true and ask which class/subject in "reply".
5. Respond with ONLY valid JSON in this exact shape:
{
  "reply": "A short, friendly response, including a clarifying question if needed",
  "tasks": [ { "title": "...", "deadline": "...", "deadline_label": "...", "priority": "High", "estimated_minutes": 0, "needs_confirmation": false } ]
}
"tasks" should be the FULL current list of tasks added through this thread so far,
with any changes applied. If this is a brand new task with no prior thread tasks,
just include it alone.`;
}

// POST: Add or update a task via the pinned Quick Add bar
export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { message } = await request.json();
    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: 'Message cannot be empty.' }, { status: 400 });
    }

    // Find this user's existing hidden Quick Add conversation, or create one
    let [conversation] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.userId, userId), eq(conversations.type, 'quick_add')))
      .orderBy(desc(conversations.createdAt))
      .limit(1);

    const now = new Date();

    if (!conversation) {
      [conversation] = await db
        .insert(conversations)
        .values({
          userId,
          title: 'Quick Add',
          type: 'quick_add',
          createdAt: now,
        })
        .returning();
    }

    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversation.id))
      .orderBy(asc(messages.createdAt));

    const conversationMessages = [
      { role: 'system', content: buildQuickAddPrompt(history.length > 0) },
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
      return NextResponse.json({ error: 'AI returned invalid data. Please try again.' }, { status: 500 });
    }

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
      reply: aiData.reply,
      tasks: aiData.tasks || [],
    });
  } catch (error) {
    console.error('Error in quick add:', error);
    return NextResponse.json({ error: error.message || 'Something went wrong.' }, { status: 500 });
  }
}