import Anthropic from '@anthropic-ai/sdk'
import type { ChatAI, ChatMessage } from '../types'

export class AnthropicChatAI implements ChatAI {
  readonly name = 'anthropic'
  private client: Anthropic
  private model: string

  constructor(apiKey: string, model = 'claude-haiku-4-5') {
    this.client = new Anthropic({ apiKey })
    this.model = model
  }

  async complete(messages: ChatMessage[], options?: { maxTokens?: number; temperature?: number }): Promise<string> {
    const system = messages.find((m) => m.role === 'system')?.content
    const rest = messages.filter((m) => m.role !== 'system').map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: options?.maxTokens ?? 1024,
      temperature: options?.temperature ?? 0.7,
      ...(system ? { system } : {}),
      messages: rest,
    })

    const block = response.content[0]
    return block.type === 'text' ? block.text : ''
  }

  async completeJSON<T>(messages: ChatMessage[], schemaHint: string): Promise<T> {
    const systemBase = messages.find((m) => m.role === 'system')?.content ?? ''
    const augmentedSystem = `${systemBase}\n\nIMPORTANT: Respond ONLY with valid JSON matching this schema: ${schemaHint}. No markdown fences, no commentary.`
    const userMessages = messages.filter((m) => m.role !== 'system')
    const text = await this.complete([{ role: 'system', content: augmentedSystem }, ...userMessages], { temperature: 0.3 })
    return extractJSON<T>(text)
  }
}

function extractJSON<T>(text: string): T {
  const trimmed = text.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/)
  const candidate = fenced ? fenced[1].trim() : trimmed
  try {
    return JSON.parse(candidate) as T
  } catch {
    const first = candidate.indexOf('{')
    const last = candidate.lastIndexOf('}')
    if (first !== -1 && last !== -1) {
      return JSON.parse(candidate.slice(first, last + 1)) as T
    }
    throw new Error(`AI did not return valid JSON: ${text.slice(0, 200)}`)
  }
}
