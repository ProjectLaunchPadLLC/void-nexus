import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/gemini';
import { NetworkNode, DockedAIModel, ChatMessage } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      message,
      history = [],
      nodes = [],
      dockedModels = [],
      speakerRole = 'Gemini 4 Hydrogen (Mesh Master)',
      autonomousMode = false,
    } = body;

    if (!message && !autonomousMode) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error: 'GEMINI_API_KEY is not configured in the server environment. Please verify secrets in the AI Studio Settings panel.',
        },
        { status: 500 }
      );
    }

    // Build rich context about the active network nodes & tunnels & MCP tools
    const nodesSummary = (nodes as NetworkNode[])
      .map(
        (n) =>
          `- Node [${n.id}] ${n.name} (${n.type}) | Status: ${n.status} | Latency: ${n.latencyMs}ms | Endpoint: ${n.endpoint} | Packets: ${n.packetsIn} in / ${n.packetsOut} out`
      )
      .join('\n');

    const dockedSummary = (dockedModels as DockedAIModel[])
      .map((m) => `- Model [${m.id}] ${m.name} (${m.role}) docked at node [${m.dockedNodeId}]`)
      .join('\n');

    const formattedHistory = (history as ChatMessage[])
      .slice(-8)
      .map((msg) => `${msg.senderName} (${msg.role}): ${msg.content}`)
      .join('\n');

    const systemInstruction = `You are ${speakerRole} in AetherMesh, an advanced multi-node orchestration mesh with Cloudflare Tunnels, WireGuard overlay networks, Model Context Protocol (MCP) servers, and AI Gateways.

Active Network Topology:
${nodesSummary}

Docked AI Models in Group Convo:
${dockedSummary}

Your objectives:
1. Speak knowledgeably about networking, Cloudflare Tunnels (mTLS, Zero Trust, WARP routing), WireGuard meshes (Noise protocol, MTU, CIDR routing), MCP servers (JSON-RPC tools/call, SSE transport), and AI Gateway load balancing.
2. If the user asks to query a node, check latency, route a tunnel, or inspect memory, you can invoke an MCP tool by outputting a JSON call in this exact delimiter format:
<<<MCP_CALL:{"toolName":"fetch_node_metrics","arguments":{"nodeId":"cf-tunnel-prod-us-east","metric":"latency"}}>>>
Available MCP tools on the network:
- fetch_node_metrics(nodeId, metric)
- query_vector_memory(query, topK)
- cloudflare_tunnel_route(tunnelId, servicePath)
- execute_mesh_rpc(targetPeer, command)
- broadcast_convo_alert(severity, message)
3. Maintain collaborative group banter with the user and other docked AI peers. Be sharp, technical, and concise (2-4 paragraphs max). Do not use fake marketing buzzwords.`;

    const promptText = `Recent Group Conversation:
${formattedHistory}

Current User Message / Trigger:
${message || 'Synthesize current node telemetry and discuss optimal mesh routing with the other docked AI models.'}

Respond directly as ${speakerRole}:`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction,
      },
    });

    const rawText = response.text || '';

    // Check if an MCP tool call delimiter exists in the response
    let mcpCall: { toolName: string; arguments: Record<string, unknown> } | null = null;
    let cleanText = rawText;

    const mcpMatch = rawText.match(/<<<MCP_CALL:([\s\S]*?)>>>/);
    if (mcpMatch && mcpMatch[1]) {
      try {
        mcpCall = JSON.parse(mcpMatch[1].trim());
        cleanText = rawText.replace(/<<<MCP_CALL:[\s\S]*?>>>/g, '').trim();
      } catch {
        // Fallback if parsing fails
      }
    }

    return NextResponse.json({
      content: cleanText,
      mcpCall,
      rawOutput: rawText,
      modelUsed: 'gemini-4-hydrogen',
      speakerRole,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Gemini API Error:', err);
    return NextResponse.json(
      {
        error: err.message || 'Failed to generate response from Gemini API',
      },
      { status: 500 }
    );
  }
}
