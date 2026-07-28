import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '../../../lib/db';
import { histories } from '../../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

// POST: Save a history entry
export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { syllabusText, tasks } = await request.json();

    await db.insert(histories).values({
      userId: userId,
      syllabusText: syllabusText,
      tasks: JSON.stringify(tasks),
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving history:', error);
    return NextResponse.json({ error: 'Failed to save history' }, { status: 500 });
  }
}

// GET: Fetch all histories for a user
export async function GET(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await db.select().from(histories).where(eq(histories.userId, userId));

    return NextResponse.json({ histories: result });
  } catch (error) {
    console.error('Error fetching history:', error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}

// PATCH: Rename a history entry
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
      .update(histories)
      .set({ title: title.trim() })
      .where(and(eq(histories.id, id), eq(histories.userId, userId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error renaming history:', error);
    return NextResponse.json({ error: 'Failed to rename history' }, { status: 500 });
  }
}

// DELETE: Delete a history entry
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

    await db
      .delete(histories)
      .where(and(eq(histories.id, id), eq(histories.userId, userId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting history:', error);
    return NextResponse.json({ error: 'Failed to delete history' }, { status: 500 });
  }
}