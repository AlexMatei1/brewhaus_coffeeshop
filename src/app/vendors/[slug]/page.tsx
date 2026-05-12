import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, SectionTitle, DataLabel, DataValue, OutlineButton } from '@/components/ui'
import { ProductCard } from '@/components/ProductCard'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const vendor = await prisma.vendor.findUnique({ where: { slug } })
    return { title: vendor?.name ?? 'Roaster' }
  } catch {
    return { title: 'Roaster' }
  }
}

export default async function VendorDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const vendor = await prisma.vendor.findUnique({
    where: { slug },
    include: {
      products: {
        where: { inStock: true },
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      },
    },
  }).catch(() => null)

  if (!vendor || vendor.status !== 'APPROVED') notFound()

  return (
    <Container className="py-12">
      <div className="mb-8 text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
        <Link href="/vendors">ROASTERS</Link>
        <span className="mx-2">/</span>
        <span style={{ color: 'var(--color-cyan-glow)' }}>{vendor.name.toUpperCase()}</span>
      </div>

      {/* Hero */}
      <IceCard highlight className="p-8 md:p-12 mb-10 shimmer">
        <div className="grid md:grid-cols-[auto_1fr] gap-8 items-start">
          <div className="text-7xl md:text-8xl">{vendor.logoEmoji ?? '☕'}</div>

          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              <IceBadge variant="cyan">VERIFIED ROASTER</IceBadge>
              <IceBadge variant="blue">{vendor.country}</IceBadge>
              {vendor.founded && <IceBadge variant="blue">Established {vendor.founded}</IceBadge>}
            </div>

            <PageTitle>{vendor.name}</PageTitle>
            {vendor.tagline && (
              <p className="mt-3 text-lg" style={{ color: 'var(--color-cyan-glow)', fontFamily: 'var(--font-jetbrains)' }}>{vendor.tagline}</p>
            )}
            <p className="mt-6 text-base leading-relaxed" style={{ color: 'var(--color-ice-8)' }}>{vendor.bio}</p>

            {vendor.signature && vendor.signature.length > 0 && (
              <div className="mt-6">
                <DataLabel>Specialty</DataLabel>
                <div className="mt-2 flex flex-wrap gap-2">
                  {vendor.signature.map((s) => (<IceBadge key={s} variant="blue">{s}</IceBadge>))}
                </div>
              </div>
            )}
          </div>
        </div>
      </IceCard>

      {/* Specs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <IceCard className="p-4">
          <DataLabel>Based In</DataLabel>
          <div className="mt-1.5"><DataValue className="text-sm">{vendor.city}, {vendor.country}</DataValue></div>
        </IceCard>
        <IceCard className="p-4">
          <DataLabel>Founded</DataLabel>
          <div className="mt-1.5"><DataValue className="text-sm">{vendor.founded ?? '—'}</DataValue></div>
        </IceCard>
        <IceCard className="p-4">
          <DataLabel>Products</DataLabel>
          <div className="mt-1.5"><DataValue className="text-sm">{vendor.products.length}</DataValue></div>
        </IceCard>
        <IceCard className="p-4">
          <DataLabel>Website</DataLabel>
          <div className="mt-1.5">
            {vendor.website ? (
              <a href={vendor.website.startsWith('http') ? vendor.website : `https://${vendor.website}`} target="_blank" rel="noopener" className="text-sm hover:text-cyan-glow transition-colors" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-9)' }}>
                {vendor.website.replace(/^https?:\/\//, '')} &rarr;
              </a>
            ) : (
              <DataValue className="text-sm">—</DataValue>
            )}
          </div>
        </IceCard>
      </div>

      {/* Story */}
      {vendor.story && (
        <section className="mb-16">
          <Eyebrow>THE STORY</Eyebrow>
          <SectionTitle className="mt-2 mb-6">How {vendor.name} began</SectionTitle>
          <IceCard className="p-8">
            <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--color-ice-8)' }}>
              {vendor.story}
            </p>
          </IceCard>
        </section>
      )}

      {/* Products */}
      <section>
        <Eyebrow>CATALOG &middot; {vendor.products.length} {vendor.products.length === 1 ? 'PRODUCT' : 'PRODUCTS'}</Eyebrow>
        <SectionTitle className="mt-2 mb-6">From the {vendor.name} catalog</SectionTitle>

        {vendor.products.length === 0 ? (
          <IceCard className="p-8 text-center">
            <p className="text-sm" style={{ color: 'var(--color-ice-7)' }}>No products listed yet.</p>
          </IceCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vendor.products.map((p) => (<ProductCard key={p.id} product={p} />))}
          </div>
        )}
      </section>

      <div className="mt-16 text-center">
        <OutlineButton href="/vendors">&larr; All Roasters</OutlineButton>
      </div>
    </Container>
  )
}
