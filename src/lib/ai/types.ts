/**
 * Pluggable AI provider contracts.
 * Swap providers by setting env vars — no code changes needed.
 */

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export interface ChatAI {
  readonly name: string
  complete(messages: ChatMessage[], options?: { maxTokens?: number; temperature?: number }): Promise<string>
  completeJSON<T>(messages: ChatMessage[], schemaHint: string): Promise<T>
}

export interface EmbeddingAI {
  readonly name: string
  readonly dimensions: number
  embed(text: string): Promise<number[]>
  embedBatch(texts: string[]): Promise<number[][]>
}

/* ─── Domain types ──────────────────────────────────────────────────────── */

export interface QuizAnswer {
  questionIndex: number
  question: string
  answer: string
}

export interface TasteProfile {
  flavorNotes: string[]
  roastPref: string
  brewMethod: string
  summary: string
}
