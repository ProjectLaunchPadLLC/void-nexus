export interface ModelConfig {
  model: string;
  endpoint?: string;
  apiKey?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  timeoutMs?: number;
}

export interface ConnectionVerification {
  ok: boolean;
  provider: string;
  latencyMs: number;
  error?: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  toolCallId?: string;
}

export interface ModelRequest {
  config: ModelConfig;
  messages: ChatMessage[];
  tools?: unknown[];
}

export interface ModelResponse {
  provider: string;
  model: string;
  content: string;
  toolCalls?: Array<{
    id: string;
    name: string;
    arguments: Record<string, unknown>;
  }>;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  latencyMs: number;
}

export interface ModelAdapter {
  readonly provider: string;
  verifyConnection(config: ModelConfig): Promise<ConnectionVerification>;
  generate(request: ModelRequest): Promise<ModelResponse>;
}
