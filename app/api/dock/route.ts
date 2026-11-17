import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_DOCKED_MODELS, INITIAL_NODES } from '@/lib/seedData';

export async function GET() {
  return NextResponse.json({
    status: 'active',
    hub: 'AetherMesh AI Docking Hub',
    totalDockedModels: INITIAL_DOCKED_MODELS.length,
    models: INITIAL_DOCKED_MODELS,
    dockingProtocolsSupported: [
      'OpenAI-compatible (/v1/chat/completions)',
      'Anthropic Messages API (/v1/messages)',
      'Model Context Protocol (JSON-RPC 2.0 SSE)',
      'Direct HTTP/Webhook API',
    ],
    ingressGateways: INITIAL_NODES.filter(
      (n) => n.type === 'ai_gateway' || n.type === 'cloudflare_tunnel'
    ).map((n) => ({ id: n.id, endpoint: n.endpoint, type: n.type })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action = 'test_comms', targetNodeId, payload = {}, modelConfig } = body;

    if (action === 'test_comms') {
      const node = INITIAL_NODES.find((n) => n.id === targetNodeId) || INITIAL_NODES[0];
      const startMs = performance.now();

      // Simulate network hop latency based on node characteristics
      const simulatedHopDelay = node.latencyMs + Math.floor(Math.random() * 5);

      return NextResponse.json({
        success: true,
        nodeId: node.id,
        nodeName: node.name,
        targetEndpoint: node.endpoint,
        protocol: node.protocol,
        httpStatus: 200,
        latencyMs: Math.round(performance.now() - startMs + simulatedHopDelay),
        timestamp: new Date().toISOString(),
        verifiedHandshake: true,
        headers: {
          'content-type': 'application/json',
          'cf-ray': `8f7b${Math.floor(Math.random() * 900000 + 100000)}-iad`,
          'x-mesh-router': node.name,
          'x-mcp-version': '2024-11-05',
          'access-control-allow-origin': '*',
        },
        responsePayload: {
          status: 'ok',
          ingressThroughput: `${(node.packetsIn / 1000).toFixed(1)}k pkts`,
          egressThroughput: `${(node.packetsOut / 1000).toFixed(1)}k pkts`,
          dockingSocket: 'open',
          echoRequest: payload,
        },
      });
    }

    if (action === 'dock_external_model') {
      if (!modelConfig || !modelConfig.name || !modelConfig.modelIdentifier) {
        return NextResponse.json(
          { error: 'Missing required model configuration: name and modelIdentifier are required.' },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Model ${modelConfig.name} [${modelConfig.modelIdentifier}] successfully docked to node ${modelConfig.dockedNodeId || 'ai-gateway-edge-01'}.`,
        dockedId: `ai-custom-${Date.now()}`,
        status: 'docked',
        endpoint: `/api/dock/comms`,
        instructions:
          'Model has joined the routing fabric. It can now dispatch MCP tool calls and participate in the group conversation.',
      });
    }

    return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
