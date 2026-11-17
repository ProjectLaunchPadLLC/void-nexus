import { NextRequest, NextResponse } from 'next/server';
import { eventStore } from '@/lib/events/store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ canvasId: string }> }
) {
  try {
    const { canvasId } = await params;
    const canvas = eventStore.getCanvas(canvasId);

    if (!canvas) {
      return NextResponse.json(
        { success: false, error: `Canvas with ID "${canvasId}" not found` },
        { status: 404 }
      );
    }

    // Also get child canvases branched from this one
    const childBranches = eventStore
      .getCanvases()
      .filter((c) => c.parentCanvasId === canvasId);

    return NextResponse.json({
      success: true,
      canvas,
      childBranches,
      ingressEndpoint: `/api/v1/canvases/${canvasId}/events`,
      streamEndpoint: `/api/v1/canvases/${canvasId}/stream`,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
