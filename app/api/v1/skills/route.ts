import { NextResponse } from 'next/server';
import { eventStore } from '@/lib/events/store';

export async function GET() {
  try {
    const skills = eventStore.getSkills();
    return NextResponse.json({
      success: true,
      count: skills.length,
      skills,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
