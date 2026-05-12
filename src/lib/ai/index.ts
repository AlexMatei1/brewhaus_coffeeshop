/**
 * AI provider factory — auto-selects based on configured env vars.
 *
 * Chat priority:    Groq (FREE) → Anthropic → OpenAI → Mock
 * Embedding priority: OpenAI → Mock
 *
 * Override with AI_CHAT_PROVIDER / AI_EMBEDDING_PROVIDER env vars.
 *
 * Recommended FREE setup:
 *   GROQ_API_KEY=gsk_...     ← from console.groq.com (free, fast Llama 3.3)
 *   OPENAI_API_KEY=sk-proj... ← only used for embeddings (small cost)
 */
import type { ChatAI, EmbeddingAI } from './types'
import { MockChatAI, MockEmbeddingAI } from './providers/mock'

let chatSingleton: ChatAI | null = null
let embedSingleton: EmbeddingAI | null = null

export async function getChatAI(): Promise<ChatAI> {
  if (chatSingleton) return chatSingleton

  const override = process.env.AI_CHAT_PROVIDER
  const groqKey = process.env.GROQ_API_KEY
  const anthropicKey = process.env.ANTHROPIC_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY

  const useGroq = override === 'groq' || (!override && isValidKey(groqKey, 'gsk_'))
  const useAnthropic = override === 'anthropic' || (!override && !useGroq && isValidKey(anthropicKey, 'sk-ant-'))
  const useOpenAI = override === 'openai' || (!override && !useGroq && !useAnthropic && isValidKey(openaiKey, 'sk-'))

  if (useGroq && groqKey) {
    const { GroqChatAI } = await import('./providers/groq')
    chatSingleton = new GroqChatAI(groqKey, process.env.AI_CHAT_MODEL || 'llama-3.3-70b-versatile')
  } else if (useAnthropic && anthropicKey) {
    const { AnthropicChatAI } = await import('./providers/anthropic')
    chatSingleton = new AnthropicChatAI(anthropicKey, process.env.AI_CHAT_MODEL || 'claude-haiku-4-5')
  } else if (useOpenAI && openaiKey) {
    const { OpenAIChatAI } = await import('./providers/openai')
    chatSingleton = new OpenAIChatAI(openaiKey, process.env.AI_CHAT_MODEL || 'gpt-4o-mini')
  } else {
    chatSingleton = new MockChatAI()
  }
  return chatSingleton
}

export async function getEmbeddingAI(): Promise<EmbeddingAI> {
  if (embedSingleton) return embedSingleton

  const override = process.env.AI_EMBEDDING_PROVIDER
  const openaiKey = process.env.OPENAI_API_KEY

  if (override === 'openai' || (!override && isValidKey(openaiKey, 'sk-'))) {
    if (openaiKey) {
      const { OpenAIEmbeddingAI } = await import('./providers/openai')
      embedSingleton = new OpenAIEmbeddingAI(openaiKey)
      return embedSingleton
    }
  }
  embedSingleton = new MockEmbeddingAI()
  return embedSingleton
}

function isValidKey(key: string | undefined, prefix: string): boolean {
  return !!key && key.startsWith(prefix) && !key.includes('YOUR_KEY_HERE') && !key.includes('placeholder')
}

export type { ChatAI, EmbeddingAI, ChatMessage, TasteProfile, QuizAnswer } from './types'
