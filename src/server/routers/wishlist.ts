import { z } from 'zod'
import { router, protectedProcedure } from '@/lib/trpc/trpc'

export const wishlistRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const items = await ctx.prisma.wishlist.findMany({
      where: { userId: ctx.session!.user!.id! },
      include: { product: { include: { vendor: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return items
  }),

  toggle: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session!.user!.id!
      const existing = await ctx.prisma.wishlist.findUnique({
        where: { userId_productId: { userId, productId: input.productId } },
      })
      if (existing) {
        await ctx.prisma.wishlist.delete({ where: { id: existing.id } })
        return { added: false }
      }
      await ctx.prisma.wishlist.create({ data: { userId, productId: input.productId } })
      return { added: true }
    }),

  isInWishlist: protectedProcedure
    .input(z.object({ productId: z.string() }))
    .query(async ({ ctx, input }) => {
      const found = await ctx.prisma.wishlist.findUnique({
        where: { userId_productId: { userId: ctx.session!.user!.id!, productId: input.productId } },
      })
      return !!found
    }),
})
