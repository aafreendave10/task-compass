import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '../../../lib/db';
import { conversations, messages } from '../../../drizzle/schema';
import { eq, asc, desc } from 'drizzle-orm';

// GET: Return the current, confirmed task list across all of a user's conversations
export async function GET(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userConversations = await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.createdAt));

    const allTasks = [];

    for (const conversation of userConversations) {
      const conversationMessages = await db
        .select()
        .from(messages)
        .where(eq(messages.conversationId, conversation.id))
        .orderBy(asc(messages.createdAt));

      // The most recent assistant message always holds the FULL current
      // task list (every AI reply returns the complete list, not a diff).
      const lastAssistant = [...conversationMessages].reverse().find((m) => m.role === 'assistant');

      if (lastAssistant?.tasks) {
        try {
          const parsedTasks = JSON.parse(lastAssistant.tasks);
          parsedTasks.forEach((task) => {
            allTasks.push({
              ...task,
              conversationId: conversation.id,
              conversationTitle: conversation.title,
            });
          });
        } catch (e) {
          console.error(`Failed to parse tasks for conversation ${conversation.id}`);
        }
      }
    }

    const confirmed = allTasks.filter((t) => !t.needs_confirmation && t.deadline && t.deadline !== 'TBD');
    const needsConfirmation = allTasks.filter((t) => t.needs_confirmation);
    const noDate = allTasks.filter((t) => !t.needs_confirmation && (!t.deadline || t.deadline === 'TBD'));

    return NextResponse.json({ confirmed, needsConfirmation, noDate });
  } catch (error) {
    console.error('Error building calendar:', error);
    return NextResponse.json({ error: 'Failed to load calendar' }, { status: 500 });
  }
}