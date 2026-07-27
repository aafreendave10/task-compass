import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request) {
  try {
    const { syllabusText } = await request.json();

    if (!syllabusText || syllabusText.length < 10) {
      return NextResponse.json(
        { error: 'Please paste a valid syllabus (at least 10 characters).' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are an academic scheduling assistant. 
Your ONLY job is to extract ALL assignments, readings, quizzes, and tasks from the syllabus text provided.

Rules:
1. Extract EVERY task you find. Do not skip any.
2. If you find a due date, use it. If you are unsure about a due date, mark it as "TBD" in the deadline field.
3. For each task, include:
   - "title": Short description of the task
   - "deadline": Day of week or "TBD"
   - "priority": High (due in 1-2 days), Medium (due in 3-4 days), Low (due in 5+ days or no date)
   - "estimated_minutes": Estimate how long it might take, or 0 if unknown
4. If you find NO tasks, return an empty "tasks" array.
5. Return ONLY valid JSON. No other text.`;

    console.log('Sending to Groq...');

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: syllabusText },
    ],
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    const aiReply = response.choices[0].message.content;
    console.log('AI Reply:', aiReply);

    let jsonData;
    try {
      jsonData = JSON.parse(aiReply);
    } catch (parseError) {
      console.error('Failed to parse JSON:', aiReply);
      return NextResponse.json(
        { error: 'AI returned invalid data. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json(jsonData);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}