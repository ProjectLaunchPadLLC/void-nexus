import {
  ModelAdapter,
  ModelConfig,
  ModelRequest,
  ModelResponse,
  ConnectionVerification,
} from './types';

export class OllamaAdapter implements ModelAdapter {
  readonly provider = 'ollama';

  async verifyConnection(config: ModelConfig): Promise<ConnectionVerification> {
    const startTime = Date.now();
    const endpoint = config.endpoint || 'http://localhost:11434/api/tags';

    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        signal: AbortSignal.timeout(config.timeoutMs || 4000),
      });

      const latencyMs = Date.now() - startTime;
      if (!response.ok) {
        return {
          ok: false,
          provider: this.provider,
          latencyMs,
          error: `HTTP ${response.status}: Local Ollama daemon unreachable`,
        };
      }

      return { ok: true, provider: this.provider, latencyMs };
    } catch (err: unknown) {
      const error = err as Error;
      return {
        ok: false,
        provider: this.provider,
        latencyMs: Date.now() - startTime,
        error: error.message || 'Ollama connection failed (is ollama running locally?)',
      };
    }
  }

  async generate(request: ModelRequest): Promise<ModelResponse> {
    const startTime = Date.now();
    const { config, messages } = request;
    const endpoint = config.endpoint || 'http://localhost:11434/v1/chat/completions';

    const payload = {
      model: config.model || 'llama3',
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      temperature: config.temperature ?? 0.7,
      stream: false,
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(config.timeoutMs || 30000),
    });

    const latencyMs = Date.now() - startTime;
    if (!response.ok) {
      throw new Error(`Ollama local API error [${response.status}]: ${await response.text()}`);
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message || data.message;

    return {
      provider: this.provider,
      model: config.model || 'llama3',
      content: message?.content || '',
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens || 0,
            completionTokens: data.usage.completion_tokens || 0,
            totalTokens: data.usage.total_tokens || 0,
          }
        : undefined,
      latencyMs,
    };
  }
}
