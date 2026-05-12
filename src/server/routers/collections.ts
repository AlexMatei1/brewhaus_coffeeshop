import { z } from 'zod'
import { router, publicProcedure } from '@/lib/trpc/trpc'

export const collectionsRouter = router({
  list: publicProcedure.query(({ ctx }) =>
    ctx.prisma.collection.findMany({
      orderBy: [{ featured: 'desc' }, { createdAt: 'asc' }],
      include: { _count: { select: { products: true } } },
    }),
  ),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ ctx, input }) =>
      ctx.prisma.collection.findUnique({
        where: { slug: input.slug },
        include: { products: { include: { vendor: true } }, vendor: true },
      }),
    ),
})
