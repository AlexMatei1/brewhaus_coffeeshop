import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle } from '@/components/ui'

export const dynamic = 'force-dynamic'

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    orderBy: [{ featured: 'desc' }, { createdAt: 'asc' }],
    include: { _count: { select: { products: true } } },
  }).catch(() => [])

  return (
    <Container className="py-12">
      <div className="mb-12">
        <Eyebrow>CURATED COLLECTIONS</Eyebrow>
        <PageTitle className="mt-3">Themed selections</PageTitle>
        <p className="mt-3 max-w-xl text-sm" style={{ color: 'var(--color-ice-7)' }}>
          Hand-picked groupings to help you discover. From African journeys to home barista starter packs.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {collections.map((c) => (
          <Link key={c.id} href={`/collections/${c.slug}`}>
            <IceCard interactive highlight={c.featured} className="p-8 h-full flex flex-col">
              <div className="text-6xl mb-4">{c.heroEmoji}</div>
              {c.featured && <IceBadge variant="cyan" className="mb-3 self-start">FEATURED</IceBadge>}
              <h3 className="text-xl font-bold mb-3" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>{c.title}</h3>
              <p className="text-sm leading-relaxed mb-5 flex-1" style={{ color: 'var(--color-ice-7)' }}>{c.description}</p>
              <div className="pt-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-default)' }}>
                <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>{c._count.products} ITEMS</span>
                <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>EXPLORE &rarr;</span>
              </div>
            </IceCard>
          </Link>
        ))}
      </div>
    </Container>
  )
}
