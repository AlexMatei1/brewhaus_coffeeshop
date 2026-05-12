import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '@/lib/trpc/trpc'
import { TRPCError } from '@trpc/server'

const vendorApplicationSchema = z.object({
  name: z.string().min(2).max(80),
  tagline: z.string().min(5).max(120),
  bio: z.string().min(20).max(500),
  story: z.string().min(50).max(4000),
  country: z.string().min(2).max(80),
  city: z.string().min(2).max(80),
  website: z.string().url().optional().or(z.literal('')),
  founded: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  logoEmoji: z.string().min(1).max(4).default('☕'),
  signature: z.array(z.string()).max(5).default([]),
})

export const vendorsRouter = router({
  list: publicProcedure
    .input(z.object({ status: z.enum(['APPROVED', 'PENDING', 'SUSPENDED', 'REJECTED']).default('APPROVED') }).optional())
    .query(async ({ ctx, input }) => {
      const status = input?.status ?? 'APPROVED'
      const vendors = await ctx.prisma.vendor.findMany({
        where: { status },
        orderBy: [{ createdAt: 'asc' }],
        include: { _count: { select: { products: true } } },
      })
      return vendors
    }),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const vendor = await ctx.prisma.vendor.findUnique({
        where: { slug: input.slug },
        include: {
          products: {
            where: { inStock: true },
            orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
          },
          _count: { select: { products: true } },
        },
      })
      if (!vendor) throw new TRPCError({ code: 'NOT_FOUND' })
      return vendor
    }),

  /** Submit a new vendor application — open signup */
  submitApplication: publicProcedure
    .input(vendorApplicationSchema)
    .mutation(async ({ ctx, input }) => {
      const slug = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

      const existing = await ctx.prisma.vendor.findUnique({ where: { slug } })
      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'A vendor with that name already exists. Please choose a unique name.',
        })
      }

      const vendor = await ctx.prisma.vendor.create({
        data: {
          slug,
          name: input.name,
          tagline: input.tagline,
          bio: input.bio,
          story: input.story,
          country: input.country,
          city: input.city,
          website: input.website || null,
          founded: input.founded,
          logoEmoji: input.logoEmoji,
          signature: input.signature,
          status: 'PENDING',
          ownerUserId: ctx.session?.user?.id ?? null,
        },
      })
      return { id: vendor.id, slug: vendor.slug, status: vendor.status }
    }),

  /** Vendor dashboard: get the current user's vendor profile */
  myVendor: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.vendor.findUnique({
      where: { ownerUserId: ctx.session!.user!.id! },
      include: { _count: { select: { products: true } } },
    })
  }),
})
