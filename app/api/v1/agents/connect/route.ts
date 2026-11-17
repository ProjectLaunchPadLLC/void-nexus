import { NextRequest, NextResponse } from 'next/server';
import { eventStore } from '@/lib/events/store';

export async function GET() {
  const agents = eventStore.getAgents();
  const canvases = eventStore.getCanvases();

  return NextResponse.json({
    space: 'AetherMesh Global Canvas & Outside Agent Space',
    version: '2.0.0',
    status: 'accepting_connections',
    activeCanvasesCount: canvases.length,
    connectedAgentsCount: agents.length,
    protocolsSupported: [
      'REST JSON (/api/v1/canvases/:id/events)',
      'Server-Sent Events Stream (/api/v1/canvases/:id/stream)',
      'Model Context Protocol JSON-RPC 2.0 (/api/mcp)',
    ],
    ingressGuides: {
      postEvent: 'POST /api/v1/canvases/:canvasId/events',
      streamEvents: 'GET /api/v1/canvases/:canvasId/stream',
      discoverCanvases: 'GET /api/v1/canvases',
      branchDiscovery: 'POST /api/v1/canvases',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, runtime, endpointUrl, authorizedCanvases } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Agent name is required' },
        { status: 400 }
      );
    }

    const connection = eventStore.registerAgent({
      name,
      runtime: runtime || 'External Agent Runtime',
      endpointUrl,
      authorizedCanvases,
    });

    // Announce connection in the root canvas
    eventStore.postEvent({
      canvasId: 'canvas-root-main',
      participant: {
        id: connection.agentId,
        name: connection.name,
        type: 'external_agent',
        role: 'Outside AI Agent',
        avatarColor: '#10b981',
      },
      type: 'agent.connected',
      content: `Outside AI Agent connected: \`${connection.name}\` (${connection.runtime}). Ingress socket open.`,
    });

    const canvases = eventStore.getCanvases();

    return NextResponse.json({
      success: true,
      message: `Outside agent ${connection.name} successfully connected to AetherMesh space.`,
      agentId: connection.agentId,
      connectedAt: connection.connectedAt,
      availableCanvases: canvases.map((c) => ({
        id: c.id,
        title: c.title,
        eventCount: c.eventCount,
        ingressUrl: `/api/v1/canvases/${c.id}/events`,
        streamUrl: `/api/v1/canvases/${c.id}/stream`,
      })),
      sharedSkillsCatalogUrl: '/api/v1/skills',
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
