import { ChatMessage } from '@/lib/adapters/types';

export interface Participant {
  id: string;
  name: string;
  provider: string; // 'google', 'ollama', 'openai', 'anthropic'
  model: string;
  systemPrompt?: string;
  apiKey?: string;
  endpoint?: string;
  temperature?: number;
  maxTokens?: number;
  status: 'active' | 'disabled' | 'degraded';
}

export type DispatchMode = 'direct' | 'broadcast' | 'sequential';

export interface DispatchRequest {
  conversationId: string;
  prompt: string;
  history: Array<{ role: 'user' | 'assistant' | 'system'; content: string; name?: string }>;
  participants: Participant[];
  overrideMode?: DispatchMode;
  targetIds?: string[];
  tools?: unknown[];
  timeoutMs?: number;
}

export interface ParticipantResponse {
  participantId: string;
  participantName: string;
  provider: string;
  model: string;
  status: 'success' | 'failed' | 'timeout';
  content?: string;
  toolCalls?: Array<{ id: string; name: string; arguments: Record<string, unknown> }>;
  error?: string;
  latencyMs: number;
}

export interface DispatchResult {
  conversationId: string;
  mode: DispatchMode;
  responses: ParticipantResponse[];
  totalDurationMs: number;
}
