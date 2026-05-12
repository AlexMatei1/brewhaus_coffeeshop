import { z } from 'zod'
import { router, adminProcedure } from '@/lib/trpc/trpc'
import { TRPCError } from '@trpc/server'

export const adminRouter = router({
  pendingVendors: adminProcedure.query(async ({ ctx }) => {
    return ctx.prisma.vendor.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      include: { owner: { select: { name: true, email: true } } },
    })
  }),

  approveVendor: adminProcedure
    .input(z.object({ vendorId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const vendor = await ctx.prisma.vendor.update({
        where: { id: input.vendorId },
        data: { status: 'APPROVED', approvedAt: new Date() },
      })
      // Promote the owner user to VENDOR role
      if (vendor.ownerUserId) {
        await ctx.prisma.user.update({
          where: { id: vendor.ownerUserId },
          data: { role: 'VENDOR' },
        })
      }
      return vendor
    }),

  rejectVendor: adminProcedure
    .input(z.object({ vendorId: z.string(), reason: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.vendor.update({
        where: { id: input.vendorId },
        data: { status: 'REJECTED' },
      })
    }),

  stats: adminProcedure.query(async ({ ctx }) => {
    const [vendors, products, orders, users, pendingVendors] = await Promise.all([
      ctx.prisma.vendor.count({ where: { status: 'APPROVED' } }),
      ctx.prisma.product.count(),
      ctx.prisma.order.count(),
      ctx.prisma.user.count(),
      ctx.prisma.vendor.count({ where: { status: 'PENDING' } }),
    ])
    return { vendors, products, orders, users, pendingVendors }
  }),
})
