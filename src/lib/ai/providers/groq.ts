/**
 * Groq provider — FREE tier with Llama 3.3 70B, very fast (~600 tokens/sec).
 * Sign up at console.groq.com → API Keys → set GROQ_API_KEY in .env
 *
 * Uses the OpenAI-compatible endpoint (no extra SDK needed).
 */
import type { ChatAI, ChatMessage } from '../types'

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1'

export class GroqChatAI implements ChatAI {
  readonly name = 'groq'
  private apiKey: string
  private model: string

  constructor(apiKey: string, model = 'llama-3.3-70b-versatile') {
    this.apiKey = apiKey
    this.model = model
  }

  async complete(
    messages: ChatMessage[],
    options?: { maxTokens?: number; temperature?: number },
  ): Promise<string> {
    const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: options?.maxTokens ?? 1024,
        temperature: options?.temperature ?? 0.7,
      }),
    })

    if (!res.ok) {
      throw new Error(`Groq API error ${res.status}: ${await res.text()}`)
    }

    const data = await res.json()
    return data.choices?.[0]?.message?.content ?? ''
  }

  async completeJSON<T>(messages: ChatMessage[], schemaHint: string): Promise<T> {
    const system = messages.find((m) => m.role === 'system')?.content ?? ''
    const augmented: ChatMessage[] = [
      {
        role: 'system',
        content: `${system}\n\nRespond with valid JSON matching: ${schemaHint}. No prose, no markdown fences.`,
      },
      ...messages.filter((m) => m.role !== 'system'),
    ]

    const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: augmented,
        response_format: { type: 'json_object' },
        temperature: 0.3,
      }),
    })

    if (!res.ok) {
      throw new Error(`Groq API error ${res.status}: ${await res.text()}`)
    }

    const data = await res.json()
    const text = data.choices?.[0]?.message?.content ?? '{}'
    return JSON.parse(text) as T
  }
}
