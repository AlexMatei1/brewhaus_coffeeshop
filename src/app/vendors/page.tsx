import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, CyanButton, OutlineButton } from '@/components/ui'

export const dynamic = 'force-dynamic'

export default async function VendorsPage() {
  const vendors = await prisma.vendor.findMany({
    where: { status: 'APPROVED' },
    include: { _count: { select: { products: true } } },
    orderBy: { createdAt: 'asc' },
  }).catch(() => [])

  return (
    <Container className="py-12">
      <div className="mb-12 flex items-end justify-between flex-wrap gap-4">
        <div>
          <Eyebrow>ROASTERS &middot; {vendors.length} ON THE PLATFORM</Eyebrow>
          <PageTitle className="mt-3">Meet our roasters</PageTitle>
          <p className="mt-3 max-w-xl text-sm" style={{ color: 'var(--color-ice-7)' }}>
            Every coffee in Brewhaus comes from a vetted specialty roaster. Click any roaster to see their story and full catalog.
          </p>
        </div>
        <OutlineButton href="/vendor/apply">List your roastery &rarr;</OutlineButton>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vendors.map((v) => (
          <Link key={v.id} href={`/vendors/${v.slug}`}>
            <IceCard interactive className="p-6 h-full flex flex-col">
              <div className="text-5xl mb-4">{v.logoEmoji ?? '☕'}</div>

              <div className="flex flex-wrap gap-2 mb-3">
                <IceBadge variant="blue">{v.country}</IceBadge>
                {v.founded && <IceBadge variant="blue">Est. {v.founded}</IceBadge>}
                {v._count.products > 0 && (
                  <IceBadge variant="cyan">{v._count.products} {v._count.products === 1 ? 'product' : 'products'}</IceBadge>
                )}
              </div>

              <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>{v.name}</h3>
              {v.tagline && (
                <p className="text-xs mb-3" style={{ color: 'var(--color-cyan-glow)', fontFamily: 'var(--font-jetbrains)' }}>{v.tagline}</p>
              )}
              <p className="text-sm leading-relaxed mb-5 flex-1" style={{ color: 'var(--color-ice-7)' }}>{v.bio}</p>

              {v.signature && v.signature.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {v.signature.slice(0, 3).map((s) => (<IceBadge key={s} variant="blue">{s}</IceBadge>))}
                </div>
              )}

              <div className="pt-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-default)' }}>
                <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>{v.city}</span>
                <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>VISIT &rarr;</span>
              </div>
            </IceCard>
          </Link>
        ))}
      </div>

      {vendors.length === 0 && (
        <IceCard className="p-12 text-center">
          <div className="text-4xl mb-4 opacity-30">🏪</div>
          <p className="text-sm" style={{ color: 'var(--color-ice-7)' }}>No approved vendors yet.</p>
          <CyanButton href="/vendor/apply" className="mt-6">Be the first to apply &rarr;</CyanButton>
        </IceCard>
      )}
    </Container>
  )
}
