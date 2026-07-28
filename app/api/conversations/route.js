import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import OpenAI from 'openai';
import { db } from '../../../lib/db';
import { conversations, messages } from '../../../drizzle/schema';
import { eq, desc, and } from 'drizzle-orm';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const EXTRACTION_SYSTEM_PROMPT = `You are an academic scheduling assistant helping a student.
Extract ALL assignments, readings, quizzes, and tasks from the text provided.

Rules:
1. Extract EVERY task you find. Do not skip any.
2. If you find a due date, use it. If unsure, mark deadline as "TBD".
3. For each task include: "title", "deadline", "priority" (High/Medium/Low), "estimated_minutes".
4. Respond with ONLY valid JSON in this exact shape:
{
  "reply": "A short, friendly one-sentence summary of what you found",
  "tasks": [ { "title": "...", "deadline": "...", "priority": "...", "estimated_minutes": 0 } ]
}
If you find no tasks, return an empty tasks array and say so in "reply".`;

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
        { error: 'Please paste a real syllabus (at least 10 characters).' },
        { status: 400 }
      );
    }

    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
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
      .where(eq(conversations.userId, userId))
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

    // Delete the conversation's messages first, then the conversation itself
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