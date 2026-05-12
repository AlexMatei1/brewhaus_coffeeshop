import Link from 'next/link'
import { brewGuides } from '@/data/brew-guides'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle } from '@/components/ui'

export default function GuidesPage() {
  return (
    <Container className="py-12">
      <div className="mb-12">
        <Eyebrow>BREW GUIDES &middot; {brewGuides.length} METHODS</Eyebrow>
        <PageTitle className="mt-3">Master every method</PageTitle>
        <p className="mt-3 max-w-xl text-sm" style={{ color: 'var(--color-ice-7)' }}>
          Step-by-step guides written by certified Q-graders. Read each guide to earn XP and unlock the Brew Master badge.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {brewGuides.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`}>
            <IceCard interactive className="p-6 h-full flex flex-col">
              <div className="text-5xl mb-4">{g.hero}</div>

              <div className="flex flex-wrap gap-2 mb-3">
                <IceBadge variant={g.difficulty === 'BEGINNER' ? 'cyan' : g.difficulty === 'INTERMEDIATE' ? 'blue' : 'amber'}>
                  {g.difficulty}
                </IceBadge>
                <IceBadge variant="blue">{g.time}</IceBadge>
              </div>

              <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>{g.title}</h3>
              <p className="text-sm leading-relaxed mb-5 flex-1" style={{ color: 'var(--color-ice-7)' }}>{g.summary}</p>

              <div className="pt-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-default)' }}>
                <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>+{g.xpReward} XP</span>
                <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-7)' }}>READ &rarr;</span>
              </div>
            </IceCard>
          </Link>
        ))}
      </div>
    </Container>
  )
}
