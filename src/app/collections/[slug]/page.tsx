import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Container, Eyebrow, PageTitle, OutlineButton, IceCard } from '@/components/ui'
import { ProductCard } from '@/components/ProductCard'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const c = await prisma.collection.findUnique({ where: { slug } })
    return { title: c?.title ?? 'Collection' }
  } catch {
    return { title: 'Collection' }
  }
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: { products: true },
  }).catch(() => null)

  if (!collection) notFound()

  return (
    <Container className="py-12">
      <div className="mb-8 text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
        <Link href="/collections">COLLECTIONS</Link>
        <span className="mx-2">/</span>
        <span style={{ color: 'var(--color-cyan-glow)' }}>{collection.title.toUpperCase()}</span>
      </div>

      <IceCard highlight className="p-12 mb-10 text-center shimmer">
        <div className="text-7xl mb-6">{collection.heroEmoji}</div>
        <Eyebrow>CURATED COLLECTION</Eyebrow>
        <PageTitle className="mt-3">{collection.title}</PageTitle>
        <p className="mt-4 max-w-xl mx-auto text-base" style={{ color: 'var(--color-ice-8)' }}>{collection.description}</p>
      </IceCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {collection.products.map((p) => (<ProductCard key={p.id} product={p} />))}
      </div>

      <div className="mt-12 text-center">
        <OutlineButton href="/collections">&larr; All Collections</OutlineButton>
      </div>
    </Container>
  )
}
