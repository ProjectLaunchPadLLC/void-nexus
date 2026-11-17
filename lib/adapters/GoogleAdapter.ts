import {
  ModelAdapter,
  ModelConfig,
  ModelRequest,
  ModelResponse,
  ConnectionVerification,
} from './types';

export class GoogleAdapter implements ModelAdapter {
  readonly provider = 'google';

  async verifyConnection(config: ModelConfig): Promise<ConnectionVerification> {
    const startTime = Date.now();
    const apiKey = config.apiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        ok: false,
        provider: this.provider,
        latencyMs: 0,
        error: 'Missing Google Gemini API Key',
      };
    }

    try {
      // Use standard lightweight Gemini 4 Hydrogen ping test
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${config.model || 'gemini-4-hydrogen'}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'ping' }] }] }),
          signal: AbortSignal.timeout(config.timeoutMs || 5000),
        }
      );

      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        return {
          ok: false,
          provider: this.provider,
          latencyMs,
          error: `HTTP ${res.status}: ${await res.text()}`,
        };
      }

      return { ok: true, provider: this.provider, latencyMs };
    } catch (err: unknown) {
      const error = err as Error;
      return {
        ok: false,
        provider: this.provider,
        latencyMs: Date.now() - startTime,
        error: error.message || 'Connection timeout or network failure',
      };
    }
  }

  async generate(request: ModelRequest): Promise<ModelResponse> {
    const startTime = Date.now();
    const { config, messages } = request;
    const apiKey = config.apiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) throw new Error('Google Gemini API Key is required');

    const modelName = config.model || 'gemini-4-hydrogen';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    // Format chat messages into Gemini contents structure
    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const payload: Record<string, unknown> = {
      contents,
    };

    if (config.systemPrompt) {
      payload.systemInstruction = {
        parts: [{ text: config.systemPrompt }],
      };
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(config.timeoutMs || 30000),
    });

    const latencyMs = Date.now() - startTime;
    if (!response.ok) {
      throw new Error(`Google Gemini API error [${response.status}]: ${await response.text()}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const textContent = candidate?.content?.parts?.[0]?.text || '';

    return {
      provider: this.provider,
      model: modelName,
      content: textContent,
      usage: data.usageMetadata
        ? {
            promptTokens: data.usageMetadata.promptTokenCount || 0,
            completionTokens: data.usageMetadata.candidatesTokenCount || 0,
            totalTokens: data.usageMetadata.totalTokenCount || 0,
          }
        : undefined,
      latencyMs,
    };
  }
}
