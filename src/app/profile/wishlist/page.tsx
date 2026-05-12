'use client'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, CyanButton } from '@/components/ui'
import { ProductCard } from '@/components/ProductCard'

export default function WishlistPage() {
  const { data: session, status } = useSession()
  const { data: items, isLoading } = trpc.wishlist.list.useQuery(undefined, { enabled: status === 'authenticated' })

  if (status === 'loading') {
    return <Container className="py-16"><p className="text-center" style={{ color: 'var(--color-ice-6)' }}>Loading...</p></Container>
  }

  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') redirect('/auth/signin?callbackUrl=/profile/wishlist')
    return null
  }

  return (
    <Container className="py-12">
      <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
        <div>
          <Eyebrow>YOUR WISHLIST</Eyebrow>
          <PageTitle className="mt-3">Saved for later</PageTitle>
        </div>
        <Link href="/profile" className="text-xs tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-7)' }}>
          &larr; Back to profile
        </Link>
      </div>

      {isLoading ? (
        <p className="text-center text-sm" style={{ color: 'var(--color-ice-6)' }}>Loading wishlist...</p>
      ) : !items || items.length === 0 ? (
        <IceCard className="p-12 text-center">
          <div className="text-6xl mb-6 opacity-30">♡</div>
          <p className="text-base mb-6" style={{ color: 'var(--color-ice-7)' }}>Your wishlist is empty.</p>
          <CyanButton href="/shop" size="lg">Browse Shop &rarr;</CyanButton>
        </IceCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (<ProductCard key={item.id} product={item.product} />))}
        </div>
      )}
    </Container>
  )
}
