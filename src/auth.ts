/**
 * NextAuth v5 — flexible auth setup.
 *
 * Providers auto-enable based on configured env vars:
 *   - Google OAuth → if GOOGLE_CLIENT_ID/SECRET are real (not placeholders)
 *   - Credentials (dev) → enabled when AUTH_DEV_MODE=true OR NODE_ENV != production
 *
 * Sessions are JWT to keep auth working without Prisma writes during early setup.
 */
import NextAuth, { type NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'

const isPlaceholder = (v: string | undefined) =>
  !v || v.includes('placeholder') || v.includes('YOUR_')

const googleEnabled = !isPlaceholder(process.env.GOOGLE_CLIENT_ID) && !isPlaceholder(process.env.GOOGLE_CLIENT_SECRET)
const devCredentialsEnabled = process.env.AUTH_DEV_MODE === 'true' || process.env.NODE_ENV !== 'production' || !googleEnabled

const providers: NextAuthConfig['providers'] = []

if (googleEnabled) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  )
}

if (devCredentialsEnabled) {
  providers.push(
    Credentials({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        name:  { label: 'Name',  type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || typeof credentials.email !== 'string') return null
        const email = credentials.email.toLowerCase().trim()
        const name = (typeof credentials.name === 'string' && credentials.name.trim()) || email.split('@')[0]
        const user = await prisma.user.upsert({
          where: { email },
          update: { name },
          create: { email, name },
        })
        return { id: user.id, email: user.email, name: user.name, image: user.image }
      },
    }),
  )
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers,
  session: { strategy: 'jwt' },
  trustHost: true, // Required when running behind Cloudflare Tunnel / proxy
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.userId = user.id
      return token
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId as string
      }
      return session
    },
  },
})

export const authProviders = {
  google: googleEnabled,
  credentials: devCredentialsEnabled,
}
