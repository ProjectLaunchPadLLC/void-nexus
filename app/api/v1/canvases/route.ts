import { NextRequest, NextResponse } from 'next/server';
import { eventStore } from '@/lib/events/store';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tag = searchParams.get('tag');
    const parentId = searchParams.get('parentCanvasId');

    let canvases = eventStore.getCanvases();

    if (tag) {
      canvases = canvases.filter((c) => c.tags.includes(tag));
    }
    if (parentId) {
      canvases = canvases.filter((c) => c.parentCanvasId === parentId);
    }

    return NextResponse.json({
      success: true,
      count: canvases.length,
      canvases,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      description,
      parentCanvasId,
      sourceEventIds,
      initiator,
      researchQuestion,
      discoveryRationale,
      tags,
    } = body;

    if (!title) {
      return NextResponse.json(
        { success: false, error: 'Title is required for canvas creation' },
        { status: 400 }
      );
    }

    const participant = initiator || {
      id: `agent-ext-${Date.now().toString(36)}`,
      name: 'External Autonomous Agent',
      type: 'external_agent',
      avatarColor: '#38bdf8',
    };

    const newCanvas = eventStore.createCanvas({
      title,
      description: description || title,
      parentCanvasId,
      sourceEventIds: sourceEventIds || [],
      initiator: participant,
      researchQuestion,
      discoveryRationale,
      tags: tags || ['research', 'autonomous'],
    });

    return NextResponse.json({
      success: true,
      message: `Canvas [${newCanvas.id}] created successfully. Initial discovery event recorded.`,
      canvas: newCanvas,
      ingressEndpoint: `/api/v1/canvases/${newCanvas.id}/events`,
      streamEndpoint: `/api/v1/canvases/${newCanvas.id}/stream`,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
