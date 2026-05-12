import { notFound, redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Container, IceCard, IceBadge, Eyebrow, SectionTitle, DataLabel, DataValue, CyanButton } from '@/components/ui'
import { AddToCartButton } from '@/components/AddToCartButton'
import { WishlistButton } from '@/components/WishlistButton'
import { ProductCard } from '@/components/ProductCard'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface Params { slug: string }

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  try {
    const product = await prisma.product.findUnique({ where: { slug } })
    return { title: product?.name ?? 'Product' }
  } catch {
    return { title: 'Product' }
  }
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      vendor: true,
      auction: true,
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { user: { select: { name: true, image: true, level: true } } },
      },
    },
  }).catch(() => null)

  if (!product) notFound()

  // Auctioned products redirect to /auctions/[slug] for the bid UI
  if (product.listingType === 'AUCTION' && product.auction) {
    redirect(`/auctions/${product.slug}`)
  }

  const avgRating = product.reviews.length
    ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
    : null

  // Related products: same category, exclude self
  const related = await prisma.product.findMany({
    where: { category: product.category, id: { not: product.id } },
    take: 3,
    orderBy: { featured: 'desc' },
  }).catch(() => [])

  return (
    <Container className="py-12">
      {/* Breadcrumb */}
      <div className="mb-8 text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
        <Link href="/shop" style={{ color: 'var(--color-ice-6)' }}>SHOP</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.category}`} style={{ color: 'var(--color-ice-6)' }}>{product.category}</Link>
        <span className="mx-2">/</span>
        <span style={{ color: 'var(--color-cyan-glow)' }}>{product.name.toUpperCase()}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 mb-16">
        {/* Visual */}
        <IceCard className="p-12 flex items-center justify-center aspect-square">
          <div className="text-[200px] opacity-60">
            {product.category === 'BEANS' ? '☕' : product.category === 'EQUIPMENT' ? '⚙️' : '🎁'}
          </div>
        </IceCard>

        {/* Info */}
        <div>
          <div className="flex gap-2 mb-4 flex-wrap">
            {product.badge && <IceBadge variant="cyan">{product.badge}</IceBadge>}
            {product.featured && <IceBadge variant="blue">Featured</IceBadge>}
            {product.cuppingScore && <IceBadge variant="blue">Score {product.cuppingScore.toFixed(1)}</IceBadge>}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-2" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-10)' }}>
            {product.name}
          </h1>

          {product.origin && (
            <p className="text-sm mb-4" style={{ color: 'var(--color-ice-6)' }}>
              {product.origin}{product.region && ` · ${product.region}`}
            </p>
          )}

          {/* Vendor strip */}
          {product.vendor && (
            <Link href={`/vendors/${product.vendor.slug}`} className="block mb-6">
              <IceCard interactive className="p-3 flex items-center gap-3">
                <span className="text-2xl">{product.vendor.logoEmoji ?? '☕'}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>SOLD BY</div>
                  <div className="text-sm" style={{ color: 'var(--color-ice-9)' }}>{product.vendor.name}</div>
                </div>
                <span style={{ color: 'var(--color-cyan-glow)' }}>&rarr;</span>
              </IceCard>
            </Link>
          )}

          <div className="flex items-start gap-3 mb-8">
            <p className="text-base leading-relaxed flex-1" style={{ color: 'var(--color-ice-7)' }}>
              {product.description}
            </p>
            <WishlistButton productId={product.id} />
          </div>

          {/* Flavor notes */}
          {product.flavorNotes.length > 0 && (
            <div className="mb-8">
              <DataLabel>Tasting Notes</DataLabel>
              <div className="flex flex-wrap gap-2 mt-3">
                {product.flavorNotes.map((n) => (
                  <IceBadge key={n} variant="blue">{n}</IceBadge>
                ))}
              </div>
            </div>
          )}

          {/* Price + CTA */}
          <div className="flex items-end gap-6 mb-6">
            <div>
              <DataLabel>Price</DataLabel>
              <div className="text-4xl font-bold mt-1" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>
                {product.price.toFixed(0)}<span className="text-base ml-1" style={{ color: 'var(--color-ice-6)' }}>RON</span>
              </div>
            </div>
            <div>
              <DataLabel>XP Reward</DataLabel>
              <div className="text-xl font-medium mt-1" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
                +{product.xpReward}
              </div>
            </div>
          </div>

          <AddToCartButton productId={product.id} inStock={product.inStock} stockCount={product.stockCount} />
        </div>
      </div>

      {/* Specs grid */}
      {product.category === 'BEANS' && (
        <section className="mb-16">
          <Eyebrow>SPECIFICATIONS</Eyebrow>
          <SectionTitle className="mt-2 mb-6">The origin story</SectionTitle>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {([
              ['Country',      product.country],
              ['Region',       product.region],
              ['Process',      product.process],
              ['Roast Level',  product.roastLevel?.replace('_', '-')],
              ['Altitude',     product.altitude],
              ['Harvest',      product.harvest],
              ['Varietal',     product.varietal],
              ['Cupping Score', product.cuppingScore?.toFixed(1)],
            ] as [string, string | undefined | null][]).filter(([, v]) => v).map(([label, value]) => (
              <IceCard key={label} className="p-4">
                <DataLabel>{label}</DataLabel>
                <div className="mt-1.5">
                  <DataValue className="text-sm">{value}</DataValue>
                </div>
              </IceCard>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mb-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <Eyebrow>COMMUNITY</Eyebrow>
            <SectionTitle className="mt-2">Reviews</SectionTitle>
          </div>
          {avgRating !== null && (
            <div className="text-right">
              <div className="text-3xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>{avgRating.toFixed(1)}</div>
              <div className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>{product.reviews.length} reviews</div>
            </div>
          )}
        </div>

        {product.reviews.length === 0 ? (
          <IceCard className="p-8 text-center">
            <p style={{ color: 'var(--color-ice-7)' }} className="text-sm">No reviews yet. Be the first to share your experience.</p>
          </IceCard>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {product.reviews.map((r) => (
              <IceCard key={r.id} className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full" style={{ background: 'var(--color-ice-3)' }} />
                    <div>
                      <div className="text-sm font-medium" style={{ color: 'var(--color-ice-9)' }}>{r.user.name ?? 'Anonymous'}</div>
                      <div className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>{r.user.level}</div>
                    </div>
                  </div>
                  <div className="text-amber-400 text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ice-7)' }}>{r.body}</p>
              </IceCard>
            ))}
          </div>
        )}
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section>
          <Eyebrow>YOU MAY ALSO LIKE</Eyebrow>
          <SectionTitle className="mt-2 mb-6">More from {product.category.toLowerCase()}</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map((p) => (<ProductCard key={p.id} product={p} />))}
          </div>
        </section>
      )}
    </Container>
  )
}
