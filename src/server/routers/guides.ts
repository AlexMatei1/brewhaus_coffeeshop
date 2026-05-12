import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '@/lib/trpc/trpc'
import { brewGuides } from '@/data/brew-guides'

export const guidesRouter = router({
  list: publicProcedure.query(() => brewGuides.map((g) => ({ slug: g.slug, title: g.title, method: g.method, summary: g.summary, difficulty: g.difficulty, time: g.time, xpReward: g.xpReward }))),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ input }) => brewGuides.find((g) => g.slug === input.slug) ?? null),

  markRead: protectedProcedure
    .input(z.object({ slug: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const guide = brewGuides.find((g) => g.slug === input.slug)
      if (!guide) return { xpAwarded: 0 }
      const userId = ctx.session!.user!.id!
      const reason = `guide-${input.slug}`
      const existing = await ctx.prisma.xpEvent.findFirst({ where: { userId, reason } })
      if (existing) return { xpAwarded: 0 }
      await ctx.prisma.xpEvent.create({
        data: { userId, amount: guide.xpReward, reason },
      })
      await ctx.prisma.user.update({ where: { id: userId }, data: { xp: { increment: guide.xpReward } } })
      return { xpAwarded: guide.xpReward }
    }),
})
