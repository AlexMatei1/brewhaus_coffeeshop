import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '@/lib/trpc/trpc'
import { getChatAI, getEmbeddingAI } from '@/lib/ai'
import { tasteProfileSystemPrompt, tasteProfileUserPrompt } from '@/lib/ai/prompts'
import type { TasteProfile } from '@/lib/ai/types'
import { quizQuestions } from '@/data/quiz-questions'

export const quizRouter = router({
  getQuestions: publicProcedure.query(() => quizQuestions),

  /** Anonymous preview — generates a profile but does not save. */
  preview: publicProcedure
    .input(
      z.object({
        answers: z.array(
          z.object({
            questionIndex: z.number(),
            question: z.string(),
            answer: z.string(),
          }),
        ).min(1),
      }),
    )
    .mutation(async ({ input }) => {
      const ai = await getChatAI()
      const profile = await ai.completeJSON<TasteProfile>(
        [
          { role: 'system', content: tasteProfileSystemPrompt() },
          { role: 'user', content: tasteProfileUserPrompt(input.answers) },
        ],
        '{ flavorNotes: string[], roastPref: string, brewMethod: string, summary: string }',
      )
      return { profile, providerUsed: ai.name }
    }),

  /** Authenticated submit — saves profile, awards XP, returns recommendations metadata. */
  submit: protectedProcedure
    .input(
      z.object({
        answers: z.array(
          z.object({
            questionIndex: z.number(),
            question: z.string(),
            answer: z.string(),
          }),
        ).min(5),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const ai = await getChatAI()
      const profile = await ai.completeJSON<TasteProfile>(
        [
          { role: 'system', content: tasteProfileSystemPrompt() },
          { role: 'user', content: tasteProfileUserPrompt(input.answers) },
        ],
        '{ flavorNotes: string[], roastPref: string, brewMethod: string, summary: string }',
      )

      const embedder = await getEmbeddingAI()
      const profileText = `${profile.summary} flavors: ${profile.flavorNotes.join(', ')} roast: ${profile.roastPref} brew: ${profile.brewMethod}`
      const vector = await embedder.embed(profileText)

      const userId = ctx.session!.user!.id!

      await ctx.prisma.tasteProfile.upsert({
        where: { userId },
        update: {
          answers: input.answers,
          flavorNotes: profile.flavorNotes,
          roastPref: profile.roastPref,
          brewMethod: profile.brewMethod,
        },
        create: {
          userId,
          answers: input.answers,
          flavorNotes: profile.flavorNotes,
          roastPref: profile.roastPref,
          brewMethod: profile.brewMethod,
        },
      })

      // Write embedding via raw SQL because Prisma doesn't support vector type natively.
      await ctx.prisma.$executeRawUnsafe(
        `UPDATE taste_profiles SET embedding = $1::vector WHERE "userId" = $2`,
        `[${vector.join(',')}]`,
        userId,
      )

      // Award 50 XP for quiz completion (only first time)
      const existingEvent = await ctx.prisma.xpEvent.findFirst({
        where: { userId, reason: 'quiz-complete' },
      })
      let xpAwarded = 0
      let leveledUp = false
      let newLevel = 'BRONZE'

      if (!existingEvent) {
        xpAwarded = 50
        await ctx.prisma.xpEvent.create({
          data: { userId, amount: xpAwarded, reason: 'quiz-complete' },
        })
        const user = await ctx.prisma.user.update({
          where: { id: userId },
          data: { xp: { increment: xpAwarded } },
        })
        const targetLevel = levelForXp(user.xp)
        if (targetLevel !== user.level) {
          leveledUp = true
          await ctx.prisma.user.update({ where: { id: userId }, data: { level: targetLevel } })
        }
        newLevel = targetLevel
      } else {
        const user = await ctx.prisma.user.findUnique({ where: { id: userId } })
        newLevel = user?.level ?? 'BRONZE'
      }

      return { profile, providerUsed: ai.name, xpAwarded, leveledUp, newLevel }
    }),
})

function levelForXp(xp: number): 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'BLACK' {
  if (xp >= 5000) return 'BLACK'
  if (xp >= 2500) return 'PLATINUM'
  if (xp >= 1000) return 'GOLD'
  if (xp >= 300)  return 'SILVER'
  return 'BRONZE'
}
