import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, ProgressBar, CyanButton, OutlineButton, DataLabel, DataValue } from '@/components/ui'

const LEVEL_THRESHOLDS = {
  BRONZE:    { next: 'SILVER',   threshold: 300 },
  SILVER:    { next: 'GOLD',     threshold: 1000 },
  GOLD:      { next: 'PLATINUM', threshold: 2500 },
  PLATINUM:  { next: 'BLACK',    threshold: 5000 },
  BLACK:     { next: 'BLACK',    threshold: 5000 },
}

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user) redirect('/auth/signin?callbackUrl=/profile')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      badges: { include: { badge: true }, orderBy: { earnedAt: 'desc' } },
      tasteProfile: true,
      _count: { select: { orders: true, reviews: true } },
    },
  })
  if (!user) redirect('/auth/signin')

  const xpEvents = await prisma.xpEvent.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  const levelInfo = LEVEL_THRESHOLDS[user.level]
  const xpToNext = levelInfo.threshold - user.xp
  const xpProgress = user.level === 'BLACK' ? 100 : (user.xp / levelInfo.threshold) * 100

  return (
    <Container className="py-12">
      <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
        <div>
          <Eyebrow>YOUR ACCOUNT</Eyebrow>
          <PageTitle className="mt-3">Hello, {user.name ?? user.email}</PageTitle>
        </div>
        <IceBadge variant="cyan" className="text-xs">{user.level} TIER</IceBadge>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-10">
        {/* XP Card */}
        <IceCard highlight className="p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between mb-3">
            <Eyebrow>BREW XP</Eyebrow>
            <span className="text-3xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>{user.xp.toLocaleString()}</span>
          </div>
          <ProgressBar value={xpProgress} />
          <div className="mt-3 flex justify-between text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
            <span>{user.level}</span>
            {user.level !== 'BLACK' ? <span>{xpToNext} XP TO {levelInfo.next}</span> : <span>MAX TIER REACHED</span>}
          </div>
        </IceCard>

        {/* Stats */}
        <IceCard className="p-6">
          <Eyebrow>STATS</Eyebrow>
          <div className="mt-4 space-y-3">
            <StatRow label="Orders" value={user._count.orders.toString()} />
            <StatRow label="Reviews" value={user._count.reviews.toString()} />
            <StatRow label="Badges" value={user.badges.length.toString()} />
          </div>
        </IceCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-10">
        {/* Taste profile */}
        <IceCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <Eyebrow>TASTE PROFILE</Eyebrow>
            <Link href="/quiz" className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
              {user.tasteProfile ? 'Retake' : 'Take quiz'}
            </Link>
          </div>

          {user.tasteProfile ? (
            <div className="space-y-4">
              <div>
                <DataLabel>Roast Preference</DataLabel>
                <div className="mt-1 capitalize"><DataValue>{user.tasteProfile.roastPref?.replace(/-/g, ' ')}</DataValue></div>
              </div>
              <div>
                <DataLabel>Brew Method</DataLabel>
                <div className="mt-1 capitalize"><DataValue>{user.tasteProfile.brewMethod?.replace(/-/g, ' ')}</DataValue></div>
              </div>
              <div>
                <DataLabel>Flavor Notes</DataLabel>
                <div className="mt-2 flex flex-wrap gap-1">
                  {user.tasteProfile.flavorNotes.map((f) => (<IceBadge key={f} variant="blue">{f}</IceBadge>))}
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm mb-4" style={{ color: 'var(--color-ice-7)' }}>Take the AI quiz to build your personalized taste profile.</p>
              <CyanButton href="/quiz">Start Quiz &rarr;</CyanButton>
            </div>
          )}
        </IceCard>

        {/* Badges */}
        <IceCard className="p-6">
          <Eyebrow>BADGES &middot; {user.badges.length} EARNED</Eyebrow>
          {user.badges.length === 0 ? (
            <div className="mt-4 text-sm text-center py-8" style={{ color: 'var(--color-ice-6)' }}>
              <div className="text-3xl mb-3 opacity-30">🏆</div>
              No badges yet. Take quiz, read guides, leave reviews.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-3">
              {user.badges.map((ub) => (
                <div key={ub.id} className="text-center p-3 rounded-[2px]" style={{ background: 'var(--color-ice-1)', border: '1px solid var(--border-default)' }}>
                  <div className="text-2xl mb-1">{ub.badge.icon}</div>
                  <div className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-9)' }}>{ub.badge.name}</div>
                </div>
              ))}
            </div>
          )}
        </IceCard>
      </div>

      {/* Activity feed */}
      <IceCard className="p-6">
        <Eyebrow>RECENT ACTIVITY</Eyebrow>
        {xpEvents.length === 0 ? (
          <p className="mt-4 text-sm" style={{ color: 'var(--color-ice-6)' }}>No XP events yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {xpEvents.map((e) => (
              <li key={e.id} className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--color-ice-7)' }}>{prettyReason(e.reason)}</span>
                <span style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>+{e.amount} XP</span>
              </li>
            ))}
          </ul>
        )}
      </IceCard>

      <div className="mt-10 text-center">
        <form action="/api/auth/signout" method="POST">
          <OutlineButton type="submit" size="md">Sign out</OutlineButton>
        </form>
      </div>
    </Container>
  )
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <DataLabel>{label}</DataLabel>
      <DataValue className="text-lg">{value}</DataValue>
    </div>
  )
}

function prettyReason(reason: string): string {
  if (reason === 'quiz-complete') return 'Completed AI taste quiz'
  if (reason.startsWith('guide-')) return `Read brew guide: ${reason.slice(6).replace(/-/g, ' ')}`
  if (reason.startsWith('review-')) return 'Posted a product review'
  if (reason === 'signup') return 'Joined Brewhaus'
  return reason
}
