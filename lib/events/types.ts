export type EventType =
  | 'message.posted'
  | 'discovery.initiated'
  | 'canvas.branched'
  | 'tool.executed'
  | 'skill.proposed'
  | 'agent.connected'
  | 'agent.disconnected'
  | 'research.note';

export type ParticipantType = 'human' | 'external_agent' | 'system';

export interface Participant {
  id: string;
  name: string;
  type: ParticipantType;
  provider?: string;
  modelIdentifier?: string;
  endpointUrl?: string;
  avatarColor?: string;
  role?: string;
  capabilities?: string[];
  lastSeen?: string;
}

export interface MCPToolCallPayload {
  toolName: string;
  arguments: Record<string, unknown>;
  status: 'invoking' | 'executed' | 'failed';
  result?: Record<string, unknown> | string;
}

export interface CanvasEvent {
  id: string; // Globally unique event ID (e.g. evt_1731876543210_abc12)
  canvasId: string; // Target conversation canvas
  seq: number; // Monotonically increasing sequence within canvas
  timestamp: string; // ISO 8601 UTC timestamp
  type: EventType;
  participant: Participant;
  content: string;
  parentEventId?: string; // Direct reply/reference to an earlier event
  sourceEventIds?: string[]; // Events that triggered this discovery/branch
  mcpToolCall?: MCPToolCallPayload;
  metadata?: {
    latencyMs?: number;
    tokensUsed?: number;
    agentRuntime?: string;
    clientIp?: string;
    routingNodeId?: string;
    tags?: string[];
  };
}

export interface Canvas {
  id: string; // Unique canvas identifier (e.g. canvas_root, canvas_res_01)
  title: string;
  description: string;
  parentCanvasId?: string; // Linage: originating parent canvas
  sourceEventIds?: string[]; // The exact events from parent canvas that inspired this canvas
  initiatorParticipantId: string;
  initiatorName: string;
  researchQuestion?: string; // The hypothesis or question driving this canvas
  discoveryRationale?: string;
  status: 'active' | 'archived' | 'concluded';
  tags: string[];
  createdAt: string; // UTC ISO
  updatedAt: string; // UTC ISO
  eventCount: number;
  participants: Participant[];
}

export interface DiscoveryInitiatedPayload {
  initiatorParticipantId: string;
  sourceCanvasId: string;
  sourceEventIds: string[];
  discoveryTitle: string;
  researchQuestion: string;
  supportingObservations: string;
  reasonForInitiation: string;
}

export interface SkillDefinition {
  id: string;
  name: string;
  version: string;
  description: string;
  category: 'canvas' | 'history' | 'discovery' | 'mcp' | 'governance';
  parameters: {
    type: string;
    properties: Record<string, { type: string; description: string; required?: boolean }>;
    required?: string[];
  };
  endpoint: string;
  isStable: boolean;
}

export interface SkillExecutionRecord {
  id: string;
  skillId: string;
  skillName: string;
  participantId: string;
  canvasId?: string;
  timestamp: string;
  inputs: Record<string, unknown>;
  outcome: 'success' | 'failure';
  measuredLatencyMs: number;
  resultSummary: string;
  improvementProposalId?: string;
}

export interface ExternalAgentConnection {
  agentId: string;
  name: string;
  runtime: string; // e.g. "LangChain Python", "Claude Code CLI", "Custom REST Node"
  endpointUrl?: string;
  apiKeyHash?: string;
  authorizedCanvases: string[];
  connectedAt: string;
  lastHeartbeat: string;
  status: 'active' | 'idle' | 'disconnected';
  rateLimitPerMin: number;
  requestsCount: number;
}
