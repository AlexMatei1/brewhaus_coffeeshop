import { initTRPC, TRPCError } from '@trpc/server'
import superjson from 'superjson'
import { ZodError } from 'zod'
import type { Session } from 'next-auth'
import { prisma } from '@/lib/prisma'

export interface Context {
  session: Session | null
  sessionId: string  // browser session cookie for anonymous cart
  prisma: typeof prisma
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    }
  },
})

export const router = t.router
export const publicProcedure = t.procedure
export const middleware = t.middleware

const authed = middleware(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Sign in required' })
  }
  return next({ ctx: { ...ctx, user: ctx.session.user } })
})

const adminGuard = middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Sign in required' })
  }
  const user = await ctx.prisma.user.findUnique({ where: { id: ctx.session.user.id }, select: { role: true } })
  if (user?.role !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' })
  }
  return next({ ctx: { ...ctx, user: ctx.session.user } })
})

const vendorGuard = middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Sign in required' })
  }
  const vendor = await ctx.prisma.vendor.findUnique({
    where: { ownerUserId: ctx.session.user.id },
  })
  if (!vendor) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'You do not own a vendor account' })
  }
  if (vendor.status !== 'APPROVED') {
    throw new TRPCError({ code: 'FORBIDDEN', message: `Your vendor account is ${vendor.status.toLowerCase()}` })
  }
  return next({ ctx: { ...ctx, user: ctx.session.user, vendor } })
})

export const protectedProcedure = t.procedure.use(authed)
export const adminProcedure = t.procedure.use(adminGuard)
export const vendorProcedure = t.procedure.use(vendorGuard)
