import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '@/lib/trpc/trpc'
import { TRPCError } from '@trpc/server'

export const productsRouter = router({
  list: publicProcedure
    .input(
      z.object({
        category: z.enum(['BEANS', 'EQUIPMENT', 'ACCESSORIES']).optional(),
        featured: z.boolean().optional(),
        search: z.string().optional(),
        roastLevel: z.enum(['LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK']).optional(),
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const items = await ctx.prisma.product.findMany({
        where: {
          ...(input.category ? { category: input.category } : {}),
          ...(input.featured !== undefined ? { featured: input.featured } : {}),
          ...(input.roastLevel ? { roastLevel: input.roastLevel } : {}),
          ...(input.search
            ? {
                OR: [
                  { name: { contains: input.search, mode: 'insensitive' as const } },
                  { description: { contains: input.search, mode: 'insensitive' as const } },
                  { country: { contains: input.search, mode: 'insensitive' as const } },
                ],
              }
            : {}),
        },
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        take: input.limit + 1,
        ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
      })
      const nextCursor = items.length > input.limit ? items.pop()!.id : undefined
      return { items, nextCursor }
    }),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const product = await ctx.prisma.product.findUnique({
        where: { slug: input.slug },
        include: {
          reviews: {
            orderBy: { createdAt: 'desc' },
            take: 10,
            include: { user: { select: { name: true, image: true, level: true } } },
          },
        },
      })
      if (!product) throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' })
      const avgRating = product.reviews.length
        ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
        : null
      return { ...product, avgRating, reviewCount: product.reviews.length }
    }),

  featured: publicProcedure.query(async ({ ctx }) => {
    return ctx.prisma.product.findMany({
      where: { featured: true, inStock: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })
  }),

  recommendations: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(10).default(6) }))
    .query(async ({ ctx, input }) => {
      // Vector similarity recommendations require the user has a taste profile.
      const profile = await ctx.prisma.tasteProfile.findUnique({
        where: { userId: ctx.session!.user!.id! },
      })
      if (!profile) {
        // Fallback: return featured products
        return ctx.prisma.product.findMany({
          where: { inStock: true },
          orderBy: { featured: 'desc' },
          take: input.limit,
        })
      }
      // Match products by flavor note overlap (works even without embeddings)
      const products = await ctx.prisma.product.findMany({
        where: {
          inStock: true,
          flavorNotes: { hasSome: profile.flavorNotes },
          ...(profile.roastPref ? { roastLevel: mapRoastPref(profile.roastPref) } : {}),
        },
        take: input.limit,
        orderBy: { featured: 'desc' },
      })
      if (products.length >= input.limit) return products
      const fill = await ctx.prisma.product.findMany({
        where: { inStock: true, id: { notIn: products.map((p) => p.id) } },
        take: input.limit - products.length,
      })
      return [...products, ...fill]
    }),
})

function mapRoastPref(pref: string | null): 'LIGHT' | 'MEDIUM_LIGHT' | 'MEDIUM' | 'MEDIUM_DARK' | 'DARK' | undefined {
  switch (pref) {
    case 'light':         return 'LIGHT'
    case 'medium-light':  return 'MEDIUM_LIGHT'
    case 'medium':        return 'MEDIUM'
    case 'medium-dark':   return 'MEDIUM_DARK'
    case 'dark':          return 'DARK'
    default:              return undefined
  }
}
