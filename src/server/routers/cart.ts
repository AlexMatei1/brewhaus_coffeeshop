import { z } from 'zod'
import { router, publicProcedure } from '@/lib/trpc/trpc'

export const cartRouter = router({
  get: publicProcedure.query(async ({ ctx }) => {
    const items = await ctx.prisma.cartItem.findMany({
      where: { sessionId: ctx.sessionId },
      include: { product: true },
    })
    const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
    return { items, subtotal, count: items.reduce((s, i) => s + i.quantity, 0) }
  }),

  addItem: publicProcedure
    .input(z.object({ productId: z.string(), quantity: z.number().min(1).default(1) }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.cartItem.upsert({
        where: { sessionId_productId: { sessionId: ctx.sessionId, productId: input.productId } },
        update: { quantity: { increment: input.quantity } },
        create: { sessionId: ctx.sessionId, productId: input.productId, quantity: input.quantity },
      })
    }),

  setQuantity: publicProcedure
    .input(z.object({ productId: z.string(), quantity: z.number().min(0) }))
    .mutation(async ({ ctx, input }) => {
      if (input.quantity === 0) {
        await ctx.prisma.cartItem.delete({
          where: { sessionId_productId: { sessionId: ctx.sessionId, productId: input.productId } },
        }).catch(() => {})
        return { ok: true }
      }
      return ctx.prisma.cartItem.update({
        where: { sessionId_productId: { sessionId: ctx.sessionId, productId: input.productId } },
        data: { quantity: input.quantity },
      })
    }),

  removeItem: publicProcedure
    .input(z.object({ productId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.cartItem.delete({
        where: { sessionId_productId: { sessionId: ctx.sessionId, productId: input.productId } },
      }).catch(() => {})
      return { ok: true }
    }),

  clear: publicProcedure.mutation(async ({ ctx }) => {
    await ctx.prisma.cartItem.deleteMany({ where: { sessionId: ctx.sessionId } })
    return { ok: true }
  }),
})
