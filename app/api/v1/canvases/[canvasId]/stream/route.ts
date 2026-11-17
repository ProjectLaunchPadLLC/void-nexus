import { NextRequest } from 'next/server';
import { canvasEventEmitter, eventStore } from '@/lib/events/store';
import { CanvasEvent } from '@/lib/events/types';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ canvasId: string }> }
) {
  const { canvasId } = await params;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection event
      const connectMessage = `event: connected\ndata: ${JSON.stringify({
        status: 'connected',
        canvasId,
        timestamp: new Date().toISOString(),
      })}\n\n`;
      controller.enqueue(encoder.encode(connectMessage));

      // Listener for new events posted anywhere on this canvas
      const onEvent = (event: CanvasEvent) => {
        if (event.canvasId === canvasId) {
          const payload = `event: canvas_event\ndata: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(payload));
        }
      };

      canvasEventEmitter.on('event', onEvent);

      // Clean up on disconnect
      req.signal.addEventListener('abort', () => {
        canvasEventEmitter.off('event', onEvent);
        try {
          controller.close();
        } catch {
          // ignore already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
