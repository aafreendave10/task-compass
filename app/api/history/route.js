import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '../../../lib/db';
import { histories } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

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