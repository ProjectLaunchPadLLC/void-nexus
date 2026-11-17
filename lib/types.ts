export type NodeType =
  | 'cloudflare_tunnel'
  | 'wireguard_mesh'
  | 'mcp_server'
  | 'ai_gateway'
  | 'edge_worker';

export type NodeStatus = 'online' | 'degraded' | 'syncing' | 'offline';

export interface MCPToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, { type: string; description: string }>;
    required?: string[];
  };
}

export interface NetworkNode {
  id: string;
  name: string;
  type: NodeType;
  status: NodeStatus;
  endpoint: string;
  protocol: string;
  latencyMs: number;
  uptimePercent: number;
  packetsIn: number;
  packetsOut: number;
  lastPing: string;
  region: string;
  // Type-specific metadata
  tunnelConfig?: {
    tunnelId: string;
    hostname: string;
    originService: string;
    zeroTrustPolicy: string;
    warpRouting: boolean;
  };
  meshConfig?: {
    meshIp: string;
    listenPort: number;
    peerCount: number;
    mtu: number;
    keepaliveSec: number;
  };
  mcpConfig?: {
    jsonRpcVersion: string;
    ssePath: string;
    tools: MCPToolDefinition[];
  };
  gatewayConfig?: {
    rateLimitPerMin: number;
    cachingEnabled: boolean;
    failoverEndpoint: string;
    routingStrategy: 'lowest_latency' | 'round_robin' | 'cost_optimized';
  };
}

export interface DockedAIModel {
  id: string;
  name: string;
  provider: 'google' | 'anthropic' | 'openai' | 'deepseek' | 'meta' | 'custom';
  modelIdentifier: string;
  dockedNodeId: string; // The node this AI routes through
  role: string;
  status: 'docked' | 'active_transmitting' | 'standby' | 'disconnected';
  endpointUrl: string;
  apiKeyHeaderName: string;
  isRealGenAI?: boolean;
  systemPrompt: string;
  avatarColor: string;
  latencyMs: number;
  totalCalls: number;
}

export interface MCPToolCallPayload {
  toolName: string;
  arguments: Record<string, unknown>;
  status: 'invoking' | 'executed' | 'failed';
  result?: Record<string, unknown> | string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderType: 'human' | 'docked_ai' | 'mesh_gateway' | 'mcp_system';
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  dockedNodeName?: string;
  modelIdentifier?: string;
  mcpToolCall?: MCPToolCallPayload;
  avatarColor?: string;
}

export interface ApiCommsTestResult {
  nodeId: string;
  targetEndpoint: string;
  httpStatus: number;
  latencyMs: number;
  timestamp: string;
  responsePayload: Record<string, unknown>;
  headers: Record<string, string>;
}
