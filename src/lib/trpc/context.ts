import { cookies } from 'next/headers'
import { randomUUID } from 'crypto'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import type { Context } from './trpc'

const ANON_COOKIE = 'brewhaus_session'

export async function createContext(): Promise<Context> {
  const session = await auth()
  const cookieStore = await cookies()
  let sessionId = cookieStore.get(ANON_COOKIE)?.value
  if (!sessionId) {
    sessionId = randomUUID()
    // Note: cookies cannot be set in a tRPC context outside route handlers.
    // The cart UI will set this client-side on first interaction.
  }
  return { session, sessionId, prisma }
}
