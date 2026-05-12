import OpenAI from 'openai'
import type { ChatAI, EmbeddingAI, ChatMessage } from '../types'

export class OpenAIChatAI implements ChatAI {
  readonly name = 'openai'
  private client: OpenAI
  private model: string

  constructor(apiKey: string, model = 'gpt-4o-mini') {
    this.client = new OpenAI({ apiKey })
    this.model = model
  }

  async complete(messages: ChatMessage[], options?: { maxTokens?: number; temperature?: number }): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages,
      max_tokens: options?.maxTokens ?? 1024,
      temperature: options?.temperature ?? 0.7,
    })
    return response.choices[0]?.message?.content ?? ''
  }

  async completeJSON<T>(messages: ChatMessage[], schemaHint: string): Promise<T> {
    const system = messages.find((m) => m.role === 'system')?.content ?? ''
    const augmented: ChatMessage[] = [
      { role: 'system', content: `${system}\n\nRespond with valid JSON matching: ${schemaHint}` },
      ...messages.filter((m) => m.role !== 'system'),
    ]
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: augmented,
      response_format: { type: 'json_object' },
      temperature: 0.3,
    })
    const text = response.choices[0]?.message?.content ?? '{}'
    return JSON.parse(text) as T
  }
}

export class OpenAIEmbeddingAI implements EmbeddingAI {
  readonly name = 'openai'
  readonly dimensions = 1536
  private client: OpenAI
  private model: string

  constructor(apiKey: string, model = 'text-embedding-3-small') {
    this.client = new OpenAI({ apiKey })
    this.model = model
  }

  async embed(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: this.model,
      input: text,
    })
    return response.data[0].embedding
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({
      model: this.model,
      input: texts,
    })
    return response.data.map((d) => d.embedding)
  }
}
