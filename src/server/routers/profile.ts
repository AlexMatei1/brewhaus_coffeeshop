import { router, protectedProcedure } from '@/lib/trpc/trpc'

export const profileRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session!.user!.id!
    const user = await ctx.prisma.user.findUnique({
      where: { id: userId },
      include: {
        badges: { include: { badge: true }, orderBy: { earnedAt: 'desc' } },
        tasteProfile: true,
        _count: { select: { orders: true, reviews: true } },
      },
    })
    if (!user) throw new Error('User not found')

    const xpEvents = await ctx.prisma.xpEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    return {
      ...user,
      xpEvents,
      orderCount: user._count.orders,
      reviewCount: user._count.reviews,
    }
  }),
})
