import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '@/lib/trpc/trpc'

export const reviewsRouter = router({
  byProduct: publicProcedure
    .input(z.object({ productId: z.string() }))
    .query(({ ctx, input }) =>
      ctx.prisma.review.findMany({
        where: { productId: input.productId },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, image: true, level: true } } },
      }),
    ),

  create: protectedProcedure
    .input(z.object({ productId: z.string(), rating: z.number().min(1).max(5), body: z.string().min(10).max(2000) }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session!.user!.id!
      const review = await ctx.prisma.review.upsert({
        where: { userId_productId: { userId, productId: input.productId } },
        update: { rating: input.rating, body: input.body },
        create: { userId, productId: input.productId, rating: input.rating, body: input.body },
      })
      // Award 20 XP for first review of a product
      const reason = `review-${input.productId}`
      const existing = await ctx.prisma.xpEvent.findFirst({ where: { userId, reason } })
      if (!existing) {
        await ctx.prisma.xpEvent.create({ data: { userId, amount: 20, reason } })
        await ctx.prisma.user.update({ where: { id: userId }, data: { xp: { increment: 20 } } })
      }
      return review
    }),
})
