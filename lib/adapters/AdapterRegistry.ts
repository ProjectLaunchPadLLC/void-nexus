import { ModelAdapter } from './types';
import { GoogleAdapter } from './GoogleAdapter';
import { OllamaAdapter } from './OllamaAdapter';

export class AdapterRegistry {
  private adapters = new Map<string, ModelAdapter>();

  constructor() {
    // Register free & cheap core providers by default
    this.register(new GoogleAdapter());
    this.register(new OllamaAdapter());
  }

  register(adapter: ModelAdapter): void {
    this.adapters.set(adapter.provider.toLowerCase(), adapter);
  }

  get(provider: string): ModelAdapter {
    const adapter = this.adapters.get(provider.toLowerCase());
    if (!adapter) {
      throw new Error(`No adapter registered for provider '${provider}'`);
    }
    return adapter;
  }

  has(provider: string): boolean {
    return this.adapters.has(provider.toLowerCase());
  }
}

export const globalAdapterRegistry = new AdapterRegistry();
