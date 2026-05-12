/**
 * Vendor-side procedures: own dashboard, own product CRUD.
 * Different from `vendors.ts` (which is public-facing).
 */
import { z } from 'zod'
import { router, vendorProcedure } from '@/lib/trpc/trpc'
import { TRPCError } from '@trpc/server'

const productInputSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and dashes only'),
  description: z.string().min(20).max(4000),
  price: z.number().positive().max(100000),
  category: z.enum(['BEANS', 'EQUIPMENT', 'ACCESSORIES']),
  origin: z.string().optional(),
  country: z.string().optional(),
  region: z.string().optional(),
  process: z.string().optional(),
  roastLevel: z.enum(['LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK']).optional(),
  altitude: z.string().optional(),
  harvest: z.string().optional(),
  varietal: z.string().optional(),
  cuppingScore: z.number().min(0).max(100).optional(),
  flavorNotes: z.array(z.string()).max(8),
  inStock: z.boolean().default(true),
  stockCount: z.number().int().min(0).max(100000).default(100),
  xpReward: z.number().int().min(0).max(500).default(30),
  badge: z.string().optional(),
})

export const vendorRouter = router({
  dashboard: vendorProcedure.query(async ({ ctx }) => {
    const [productCount, ordersCount] = await Promise.all([
      ctx.prisma.product.count({ where: { vendorId: ctx.vendor.id } }),
      ctx.prisma.orderItem.count({ where: { product: { vendorId: ctx.vendor.id } } }),
    ])
    return { vendor: ctx.vendor, productCount, ordersCount }
  }),

  myProducts: vendorProcedure.query(async ({ ctx }) => {
    return ctx.prisma.product.findMany({
      where: { vendorId: ctx.vendor.id },
      orderBy: { createdAt: 'desc' },
    })
  }),

  productById: vendorProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const product = await ctx.prisma.product.findUnique({ where: { id: input.id } })
      if (!product || product.vendorId !== ctx.vendor.id) {
        throw new TRPCError({ code: 'NOT_FOUND' })
      }
      return product
    }),

  createProduct: vendorProcedure
    .input(productInputSchema)
    .mutation(async ({ ctx, input }) => {
      const exists = await ctx.prisma.product.findUnique({ where: { slug: input.slug } })
      if (exists) {
        throw new TRPCError({ code: 'CONFLICT', message: 'A product with that slug already exists' })
      }
      return ctx.prisma.product.create({
        data: { ...input, vendorId: ctx.vendor.id },
      })
    }),

  updateProduct: vendorProcedure
    .input(z.object({ id: z.string(), data: productInputSchema.partial() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.prisma.product.findUnique({ where: { id: input.id } })
      if (!existing || existing.vendorId !== ctx.vendor.id) {
        throw new TRPCError({ code: 'NOT_FOUND' })
      }
      return ctx.prisma.product.update({ where: { id: input.id }, data: input.data })
    }),

  deleteProduct: vendorProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.prisma.product.findUnique({ where: { id: input.id } })
      if (!existing || existing.vendorId !== ctx.vendor.id) {
        throw new TRPCError({ code: 'NOT_FOUND' })
      }
      await ctx.prisma.product.delete({ where: { id: input.id } })
      return { ok: true }
    }),
})
