import { eventStore } from '@/lib/events/store';
import { AdapterRegistry } from '@/lib/adapters/AdapterRegistry';
import { GoogleAdapter } from '@/lib/adapters/GoogleAdapter';
import { OllamaAdapter } from '@/lib/adapters/OllamaAdapter';

describe('AetherMesh Core Substrate & Model Adapters', () => {
  test('Event store initializes canvases and monotonic sequences', () => {
    const canvases = eventStore.getCanvases();
    expect(canvases.length).toBeGreaterThan(0);

    const rootCanvas = eventStore.getCanvas('canvas-root-main');
    expect(rootCanvas).toBeDefined();

    const events = eventStore.getEvents('canvas-root-main');
    expect(events.length).toBeGreaterThan(0);
    expect(events[0].seq).toBe(1);
  });

  test('AdapterRegistry registers Google and Ollama adapters correctly', () => {
    const registry = new AdapterRegistry();
    expect(registry.has('google')).toBe(true);
    expect(registry.has('ollama')).toBe(true);

    const googleAdapter = registry.get('google');
    expect(googleAdapter).toBeInstanceOf(GoogleAdapter);
    expect(googleAdapter.provider).toBe('google');

    const ollamaAdapter = registry.get('ollama');
    expect(ollamaAdapter).toBeInstanceOf(OllamaAdapter);
    expect(ollamaAdapter.provider).toBe('ollama');
  });

  test('AdapterRegistry throws error for unknown provider', () => {
    const registry = new AdapterRegistry();
    expect(() => registry.get('unknown-llm-provider')).toThrow(
      "No adapter registered for provider 'unknown-llm-provider'"
    );
  });

  test('Event store appends events in the current isolate with monotonically increasing sequence numbers', () => {
    const canvasId = 'canvas-root-main';
    const beforeCount = eventStore.getEvents(canvasId).length;

    const newEvt = eventStore.postEvent({
      canvasId,
      participant: {
        id: 'test-unit-runner',
        name: 'Unit Test Runner',
        type: 'human',
      },
      content: 'Automated verification test suite message entry.',
    });

    expect(newEvt).toBeDefined();
    expect(newEvt.seq).toBe(beforeCount + 1);

    const afterEvents = eventStore.getEvents(canvasId);
    expect(afterEvents.length).toBe(beforeCount + 1);
    expect(afterEvents[afterEvents.length - 1].content).toContain('Automated verification');
  });

  test('Skill execution ledger records telemetry evidence', () => {
    const record = eventStore.recordSkillExecution({
      skillId: 'canvas.read_history',
      skillName: 'canvas.read_history',
      participantId: 'test-agent',
      canvasId: 'canvas-root-main',
      inputs: { limit: 10 },
      outcome: 'success',
      measuredLatencyMs: 14,
      resultSummary: 'Retrieved history successfully in test',
    });

    expect(record.id).toBeDefined();
    expect(record.measuredLatencyMs).toBe(14);
    expect(record.outcome).toBe('success');
  });
});
