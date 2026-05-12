import { notFound } from 'next/navigation'
import Link from 'next/link'
import { brewGuides } from '@/data/brew-guides'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, DataLabel, DataValue, OutlineButton } from '@/components/ui'

export async function generateStaticParams() {
  return brewGuides.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = brewGuides.find((g) => g.slug === slug)
  return { title: guide?.title ?? 'Guide' }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = brewGuides.find((g) => g.slug === slug)
  if (!guide) notFound()

  return (
    <Container size="narrow" className="py-12">
      <div className="mb-8 text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
        <Link href="/guides">GUIDES</Link>
        <span className="mx-2">/</span>
        <span style={{ color: 'var(--color-cyan-glow)' }}>{guide.method.toUpperCase()}</span>
      </div>

      {/* Header */}
      <div className="mb-12 text-center">
        <div className="text-7xl mb-6">{guide.hero}</div>
        <div className="flex justify-center gap-2 mb-4">
          <IceBadge variant={guide.difficulty === 'BEGINNER' ? 'cyan' : guide.difficulty === 'INTERMEDIATE' ? 'blue' : 'amber'}>{guide.difficulty}</IceBadge>
          <IceBadge variant="blue">{guide.time}</IceBadge>
          <IceBadge variant="cyan">+{guide.xpReward} XP</IceBadge>
        </div>
        <PageTitle>{guide.title}</PageTitle>
        <p className="mt-4 max-w-xl mx-auto text-base" style={{ color: 'var(--color-ice-7)' }}>{guide.summary}</p>
      </div>

      {/* Specs */}
      <IceCard className="p-6 mb-10">
        <div className="grid grid-cols-3 gap-6">
          <div>
            <DataLabel>Ratio</DataLabel>
            <div className="mt-2"><DataValue className="text-sm">{guide.ratio}</DataValue></div>
          </div>
          <div>
            <DataLabel>Grind</DataLabel>
            <div className="mt-2"><DataValue className="text-sm">{guide.grindSize}</DataValue></div>
          </div>
          <div>
            <DataLabel>Water Temp</DataLabel>
            <div className="mt-2"><DataValue className="text-sm">{guide.waterTemp}</DataValue></div>
          </div>
        </div>
      </IceCard>

      {/* Steps */}
      <Eyebrow>THE METHOD</Eyebrow>
      <div className="mt-4 mb-10 space-y-4">
        {guide.steps.map((step) => (
          <IceCard key={step.step} className="p-6">
            <div className="flex gap-5">
              <div
                className="flex-shrink-0 w-10 h-10 rounded-[2px] flex items-center justify-center text-sm font-bold"
                style={{ background: 'rgba(0, 229, 255, 0.1)', border: '1px solid var(--border-glow)', color: 'var(--color-cyan-glow)', fontFamily: 'var(--font-jetbrains)' }}
              >
                {step.step}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline justify-between mb-2 gap-3 flex-wrap">
                  <h3 className="text-base font-semibold" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>{step.title}</h3>
                  {step.time && (
                    <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>{step.time}</span>
                  )}
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ice-7)' }}>{step.detail}</p>
              </div>
            </div>
          </IceCard>
        ))}
      </div>

      {/* Pro tip */}
      <IceCard highlight className="p-6 mb-10">
        <Eyebrow>PRO TIP</Eyebrow>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--color-ice-9)' }}>{guide.proTip}</p>
      </IceCard>

      {/* Best for */}
      <div className="mb-12">
        <Eyebrow>BEST FOR</Eyebrow>
        <div className="mt-3 flex flex-wrap gap-2">
          {guide.bestFor.map((b) => (<IceBadge key={b} variant="blue">{b}</IceBadge>))}
        </div>
      </div>

      {/* Footer nav */}
      <div className="flex justify-between items-center">
        <OutlineButton href="/guides">&larr; All Guides</OutlineButton>
        <Link href={`/shop?q=${encodeURIComponent(guide.bestFor[0] ?? '')}`} className="text-xs tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
          Shop coffees for this brew &rarr;
        </Link>
      </div>
    </Container>
  )
}
