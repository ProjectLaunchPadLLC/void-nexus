import { AdapterRegistry } from '@/lib/adapters/AdapterRegistry';
import { ChatMessage } from '@/lib/adapters/types';
import {
  Participant,
  DispatchMode,
  DispatchRequest,
  ParticipantResponse,
  DispatchResult,
} from './orchestratorTypes';

export class ConversationOrchestrator {
  constructor(private adapterRegistry: AdapterRegistry) {}

  async dispatch(request: DispatchRequest): Promise<DispatchResult> {
    const startTime = Date.now();
    const { mode, targets } = this.resolveModeAndTargets(request);

    let responses: ParticipantResponse[] = [];

    switch (mode) {
      case 'direct':
        responses = await this.executeDirect(request, targets);
        break;
      case 'broadcast':
        responses = await this.executeBroadcast(request, targets);
        break;
      case 'sequential':
        responses = await this.executeSequential(request, targets);
        break;
    }

    return {
      conversationId: request.conversationId,
      mode,
      responses,
      totalDurationMs: Date.now() - startTime,
    };
  }

  private resolveModeAndTargets(request: DispatchRequest): {
    mode: DispatchMode;
    targets: Participant[];
  } {
    const activeParticipants = request.participants.filter((p) => p.status === 'active');

    if (activeParticipants.length === 0) {
      throw new Error('No active participants available in conversation');
    }

    if (request.overrideMode) {
      let targets = activeParticipants;
      if (request.targetIds && request.targetIds.length > 0) {
        targets = activeParticipants.filter((p) => request.targetIds!.includes(p.id));
      }
      return { mode: request.overrideMode, targets };
    }

    const prompt = request.prompt;

    if (/@all\b/i.test(prompt)) {
      return { mode: 'broadcast', targets: activeParticipants };
    }

    if (/@roundtable\b/i.test(prompt) || /@sequence\b/i.test(prompt)) {
      return { mode: 'sequential', targets: activeParticipants };
    }

    const mentionedTargets = activeParticipants.filter(
      (p) =>
        new RegExp(`@${p.name}\\b`, 'i').test(prompt) ||
        new RegExp(`@${p.provider}\\b`, 'i').test(prompt)
    );

    if (mentionedTargets.length === 1) {
      return { mode: 'direct', targets: mentionedTargets };
    } else if (mentionedTargets.length > 1) {
      return { mode: 'broadcast', targets: mentionedTargets };
    }

    return { mode: 'broadcast', targets: activeParticipants };
  }

  private async executeDirect(
    request: DispatchRequest,
    targets: Participant[]
  ): Promise<ParticipantResponse[]> {
    const target = targets[0];
    const res = await this.invokeParticipant(
      target,
      request.prompt,
      request.history,
      request.tools,
      request.timeoutMs
    );
    return [res];
  }

  private async executeBroadcast(
    request: DispatchRequest,
    targets: Participant[]
  ): Promise<ParticipantResponse[]> {
    const promises = targets.map((participant) =>
      this.invokeParticipant(
        participant,
        request.prompt,
        request.history,
        request.tools,
        request.timeoutMs
      )
    );

    const results = await Promise.allSettled(promises);

    return results.map((res, idx) => {
      if (res.status === 'fulfilled') {
        return res.value;
      } else {
        const target = targets[idx];
        const error = res.reason as Error;
        return {
          participantId: target.id,
          participantName: target.name,
          provider: target.provider,
          model: target.model,
          status: 'failed',
          error: error?.message || 'Execution error during broadcast',
          latencyMs: 0,
        };
      }
    });
  }

  private async executeSequential(
    request: DispatchRequest,
    targets: Participant[]
  ): Promise<ParticipantResponse[]> {
    const responses: ParticipantResponse[] = [];
    const accumulatorHistory = [...request.history];
    let currentPrompt = request.prompt;

    for (const participant of targets) {
      const result = await this.invokeParticipant(
        participant,
        currentPrompt,
        accumulatorHistory,
        request.tools,
        request.timeoutMs
      );

      responses.push(result);

      if (result.status === 'success' && result.content) {
        accumulatorHistory.push({
          role: 'user',
          content: currentPrompt,
        });
        accumulatorHistory.push({
          role: 'assistant',
          name: participant.name,
          content: result.content,
        });

        currentPrompt = `Review and build upon the previous response from @${participant.name}.`;
      }
    }

    return responses;
  }

  private async invokeParticipant(
    participant: Participant,
    prompt: string,
    history: Array<{ role: 'user' | 'assistant' | 'system'; content: string; name?: string }>,
    tools?: unknown[],
    timeoutMs: number = 30000
  ): Promise<ParticipantResponse> {
    const startTime = Date.now();

    try {
      const adapter = this.adapterRegistry.get(participant.provider);

      const messages: ChatMessage[] = [
        ...history.map((h) => ({
          role: h.role,
          content: h.content,
          name: h.name,
        })),
        { role: 'user', content: prompt },
      ];

      const modelReq = {
        config: {
          model: participant.model,
          apiKey: participant.apiKey,
          endpoint: participant.endpoint,
          systemPrompt: participant.systemPrompt,
          temperature: participant.temperature,
          maxTokens: participant.maxTokens,
          timeoutMs,
        },
        messages,
        tools,
      };

      const response = await adapter.generate(modelReq);

      return {
        participantId: participant.id,
        participantName: participant.name,
        provider: participant.provider,
        model: response.model,
        status: 'success',
        content: response.content,
        toolCalls: response.toolCalls,
        latencyMs: response.latencyMs,
      };
    } catch (err: unknown) {
      const error = err as Error;
      const isTimeout = error.name === 'TimeoutError' || error.message?.includes('timeout');
      return {
        participantId: participant.id,
        participantName: participant.name,
        provider: participant.provider,
        model: participant.model,
        status: isTimeout ? 'timeout' : 'failed',
        error: error.message || 'Unknown error during participant execution',
        latencyMs: Date.now() - startTime,
      };
    }
  }
}
