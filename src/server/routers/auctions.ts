import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '@/lib/trpc/trpc'
import { TRPCError } from '@trpc/server'

export const auctionsRouter = router({
  list: publicProcedure
    .input(z.object({ status: z.enum(['LIVE', 'SCHEDULED', 'ENDED']).default('LIVE') }).optional())
    .query(async ({ ctx, input }) => {
      const status = input?.status ?? 'LIVE'
      const auctions = await ctx.prisma.auction.findMany({
        where: { status },
        include: {
          product: { include: { vendor: true } },
          _count: { select: { bids: true } },
        },
        orderBy: { endsAt: 'asc' },
      })
      // Compute current bid for each
      const withCurrent = await Promise.all(
        auctions.map(async (a) => {
          const top = await ctx.prisma.bid.findFirst({
            where: { auctionId: a.id },
            orderBy: { amount: 'desc' },
          })
          return { ...a, currentBid: top?.amount ?? a.startPrice, bidCount: a._count.bids }
        }),
      )
      return withCurrent
    }),

  byProductSlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const product = await ctx.prisma.product.findUnique({
        where: { slug: input.slug },
        include: {
          vendor: true,
          auction: {
            include: {
              bids: {
                orderBy: [{ amount: 'desc' }, { createdAt: 'desc' }],
                take: 20,
                include: { user: { select: { name: true, image: true, level: true } } },
              },
            },
          },
        },
      })
      if (!product?.auction) return null
      const top = product.auction.bids[0]
      return {
        ...product.auction,
        product,
        currentBid: top?.amount ?? product.auction.startPrice,
        topBidder: top?.user ?? null,
      }
    }),

  placeBid: protectedProcedure
    .input(z.object({ auctionId: z.string(), amount: z.number().positive() }))
    .mutation(async ({ ctx, input }) => {
      const auction = await ctx.prisma.auction.findUnique({
        where: { id: input.auctionId },
      })
      if (!auction) throw new TRPCError({ code: 'NOT_FOUND' })
      if (auction.status !== 'LIVE') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Auction is not live' })
      }
      if (new Date() > auction.endsAt) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Auction has ended' })
      }
      const top = await ctx.prisma.bid.findFirst({
        where: { auctionId: auction.id },
        orderBy: { amount: 'desc' },
      })
      const minBid = (top?.amount ?? auction.startPrice) + auction.bidIncrement
      if (input.amount < minBid) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Minimum bid is ${minBid.toFixed(0)} RON`,
        })
      }
      const bid = await ctx.prisma.bid.create({
        data: {
          auctionId: auction.id,
          userId: ctx.session!.user!.id!,
          amount: input.amount,
        },
      })
      return { ok: true, bid, minNextBid: input.amount + auction.bidIncrement }
    }),
})
