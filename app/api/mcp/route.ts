import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_NODES } from '@/lib/seedData';

export async function GET() {
  return NextResponse.json({
    status: 'online',
    protocol: 'mcp-jsonrpc-2.0',
    capabilities: {
      tools: true,
      resources: true,
      prompts: true,
    },
    cluster: 'aethermesh-central',
    endpoints: {
      rpc: '/api/mcp',
      sse: '/api/mcp/sse',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const rpcRequest = await req.json();
    const { jsonrpc = '2.0', method, params, id = 1 } = rpcRequest;

    if (jsonrpc !== '2.0') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        error: { code: -32600, message: 'Invalid Request: jsonrpc must be 2.0' },
      });
    }

    // Method: tools/list
    if (method === 'tools/list') {
      const mcpNode = INITIAL_NODES.find((n) => n.type === 'mcp_server');
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          tools: mcpNode?.mcpConfig?.tools || [],
        },
      });
    }

    // Method: tools/call
    if (method === 'tools/call') {
      const { name, arguments: args = {} } = params || {};

      switch (name) {
        case 'fetch_node_metrics': {
          const targetNodeId = (args.nodeId as string) || 'cf-tunnel-prod-us-east';
          const node =
            INITIAL_NODES.find((n) => n.id === targetNodeId || n.name === targetNodeId) ||
            INITIAL_NODES[0];
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      nodeId: node.id,
                      name: node.name,
                      type: node.type,
                      status: node.status,
                      latencyMs: node.latencyMs + Math.floor(Math.random() * 4) - 2,
                      uptime: `${node.uptimePercent}%`,
                      throughput: {
                        ingressPackets: node.packetsIn,
                        egressPackets: node.packetsOut,
                        dropRate: '0.0001%',
                      },
                      probedAt: new Date().toISOString(),
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          });
        }

        case 'query_vector_memory': {
          const query = (args.query as string) || 'mesh status';
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      query,
                      matchedEmbeddings: [
                        {
                          docId: 'doc-topology-01',
                          similarity: 0.942,
                          snippet:
                            'Cloudflare Tunnel ingress securely terminates mTLS and forwards traffic to 10.240.0.14:8080 over WireGuard overlay 100.64.0.1/24.',
                        },
                        {
                          docId: 'doc-ai-gateways-02',
                          similarity: 0.887,
                          snippet:
                            'AI Universal Gateway performs dynamic token rate-limiting (240 req/min) and round-robin load distribution across docked inference engines.',
                        },
                      ],
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          });
        }

        case 'cloudflare_tunnel_route': {
          const tunnelId = (args.tunnelId as string) || '8f7a9321-cf01-49b2-991b-d12847a9ef33';
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      tunnelId,
                      status: 'active_routed',
                      ingressRule: {
                        hostname: 'ingress.tunnel.aethermesh.internal',
                        service: args.servicePath || 'http://10.240.0.14:8080',
                        warpRouting: true,
                        tlsTermination: 'edge',
                      },
                      certificateExpiry: '2027-04-12T00:00:00Z',
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          });
        }

        case 'execute_mesh_rpc': {
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      status: 'rpc_ack',
                      peer: args.targetPeer,
                      command: args.command,
                      roundTripMs: 6.8,
                      verifiedNoiseHandshake: true,
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          });
        }

        case 'broadcast_convo_alert': {
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      alertStatus: 'broadcast_delivered',
                      severity: args.severity || 'info',
                      message: args.message,
                      recipientsCount: 4,
                      timestamp: new Date().toISOString(),
                    },
                    null,
                    2
                  ),
                },
              ],
            },
          });
        }

        default:
          return NextResponse.json({
            jsonrpc: '2.0',
            id,
            error: { code: -32601, message: `Tool not found: ${name}` },
          });
      }
    }

    // Method: resources/list
    if (method === 'resources/list') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          resources: [
            {
              uri: 'resource://aethermesh/cluster/topology',
              name: 'Cluster Topology Map',
              description: 'Active mesh links, Cloudflare edge connections, and gateway routes',
              mimeType: 'application/json',
            },
            {
              uri: 'resource://aethermesh/tunnels/status',
              name: 'Cloudflare Tunnels Health Ledger',
              description: 'Ingress metrics, Zero Trust policies, and certificate renewal states',
              mimeType: 'application/json',
            },
          ],
        },
      });
    }

    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Unknown method: ${method}` },
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: `Parse error: ${error.message}` },
    });
  }
}
