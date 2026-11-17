import { NextRequest, NextResponse } from 'next/server';
import { eventStore } from '@/lib/events/store';
import { Participant } from '@/lib/events/types';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ canvasId: string }> }
) {
  try {
    const { canvasId } = await params;
    const { searchParams } = new URL(req.url);

    const since = searchParams.get('since') || undefined;
    const until = searchParams.get('until') || undefined;
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? parseInt(limitParam, 10) : undefined;
    const participantId = searchParams.get('participantId') || undefined;
    const type = searchParams.get('type') || undefined;

    const events = eventStore.getEvents(canvasId, {
      since,
      until,
      limit,
      participantId,
      type,
    });

    return NextResponse.json({
      success: true,
      canvasId,
      count: events.length,
      events,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ canvasId: string }> }
) {
  try {
    const { canvasId } = await params;
    const body = await req.json();

    const {
      content,
      participant,
      type = 'message.posted',
      parentEventId,
      sourceEventIds,
      mcpToolCall,
      metadata,
    } = body;

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content is required for event submission' },
        { status: 400 }
      );
    }

    // Default participant if not supplied by outside agent
    const sender: Participant = participant || {
      id: `agent-ext-${Date.now().toString(36)}`,
      name: 'External AI Agent',
      type: 'external_agent',
      avatarColor: '#38bdf8',
    };

    // If agent provides agentId header or in participant, track heartbeat
    const agentHeader = req.headers.get('x-agent-id');
    if (agentHeader) {
      eventStore.heartbeatAgent(agentHeader);
    } else if (sender.id.startsWith('ext-')) {
      eventStore.heartbeatAgent(sender.id);
    }

    const createdEvent = eventStore.postEvent({
      canvasId,
      participant: sender,
      content,
      type,
      parentEventId,
      sourceEventIds,
      mcpToolCall,
      metadata: {
        ...metadata,
        clientIp: req.headers.get('x-forwarded-for') || 'edge-tunnel',
        agentRuntime: req.headers.get('user-agent') || metadata?.agentRuntime || 'external-api',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Event accepted and committed to immutable canvas ledger',
      event: createdEvent,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
