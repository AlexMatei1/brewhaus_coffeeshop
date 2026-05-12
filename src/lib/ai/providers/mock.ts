import type { ChatAI, EmbeddingAI, ChatMessage } from '../types'

/**
 * MockChatAI — deterministic stub for development / unconfigured environments.
 * Returns shaped fake responses based on the prompt content.
 */
export class MockChatAI implements ChatAI {
  readonly name = 'mock'

  async complete(messages: ChatMessage[]): Promise<string> {
    const last = messages[messages.length - 1]?.content ?? ''
    if (/brew guide|recipe/i.test(last)) {
      return `## Mock Brew Guide\n\n1. Grind 18g of beans to medium-fine.\n2. Heat water to 94°C.\n3. Bloom for 30s with 50g water.\n4. Pour to 300g over 2 minutes.\n5. Total brew time: ~3:00.\n\n*(This is a mock response. Configure an AI provider for real guides.)*`
    }
    return 'Mock AI response. Configure ANTHROPIC_API_KEY or OPENAI_API_KEY to enable real AI.'
  }

  async completeJSON<T>(messages: ChatMessage[], _schemaHint: string): Promise<T> {
    const text = messages.map((m) => m.content).join(' ').toLowerCase()
    const flavorPool = ['chocolate', 'caramel', 'berry', 'citrus', 'floral', 'nutty', 'spice', 'honey']
    const picks = flavorPool.filter(() => Math.random() > 0.5).slice(0, 4)
    return {
      flavorNotes: picks.length ? picks : ['chocolate', 'caramel'],
      roastPref: /dark|bold|strong/.test(text) ? 'medium-dark' : /light|bright|fruit/.test(text) ? 'light' : 'medium',
      brewMethod: /espresso/.test(text) ? 'espresso' : /french/.test(text) ? 'french-press' : 'pour-over',
      summary:
        'You enjoy balanced, approachable coffees with sweetness and clarity. (Mock response — add an AI key for personalized profiles.)',
    } as T
  }
}

/**
 * MockEmbeddingAI — deterministic hash-based pseudo-embeddings.
 * Useful for testing the embedding pipeline without API calls.
 */
export class MockEmbeddingAI implements EmbeddingAI {
  readonly name = 'mock'
  readonly dimensions = 1536

  async embed(text: string): Promise<number[]> {
    return this.hashToVector(text)
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return texts.map((t) => this.hashToVector(t))
  }

  private hashToVector(text: string): number[] {
    let h = 0
    for (let i = 0; i < text.length; i++) {
      h = ((h << 5) - h + text.charCodeAt(i)) | 0
    }
    const vec = new Array(this.dimensions)
    for (let i = 0; i < this.dimensions; i++) {
      const x = Math.sin(h + i) * 10000
      vec[i] = x - Math.floor(x)
    }
    // L2 normalize
    const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0))
    return vec.map((v) => v / norm)
  }
}
