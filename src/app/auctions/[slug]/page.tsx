'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, CyanButton, OutlineButton, DataLabel, DataValue } from '@/components/ui'
import { CountdownTimer } from '@/components/CountdownTimer'
import { notFound } from 'next/navigation'

export default function AuctionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const { data: session } = useSession()
  const utils = trpc.useUtils()
  const { data: auction, isLoading, refetch } = trpc.auctions.byProductSlug.useQuery(
    { slug },
    { refetchInterval: 5000 },  // poll every 5s for live updates
  )
  const [bidAmount, setBidAmount] = useState<number | ''>('')
  const placeBid = trpc.auctions.placeBid.useMutation({
    onSuccess: () => {
      refetch()
      utils.auctions.list.invalidate()
      setBidAmount('')
    },
  })

  if (isLoading) {
    return (
      <Container className="py-16">
        <p className="text-center text-sm" style={{ color: 'var(--color-ice-6)' }}>Loading auction...</p>
      </Container>
    )
  }

  if (!auction) notFound()

  const minBid = auction.currentBid + auction.bidIncrement
  const ended = new Date(auction.endsAt) < new Date()

  return (
    <Container className="py-12">
      <div className="mb-8 text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
        <Link href="/auctions">AUCTIONS</Link>
        <span className="mx-2">/</span>
        <span style={{ color: 'var(--color-cyan-glow)' }}>{auction.product.name.toUpperCase()}</span>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 mb-10">
        {/* Visual */}
        <div>
          <IceCard className="p-12 flex items-center justify-center aspect-square mb-4">
            <div className="text-[200px] opacity-60">{auction.product.category === 'BEANS' ? '☕' : '🎁'}</div>
          </IceCard>
          {auction.product.vendor && (
            <Link href={`/vendors/${auction.product.vendor.slug}`}>
              <IceCard interactive className="p-4 flex items-center gap-3">
                <span className="text-2xl">{auction.product.vendor.logoEmoji}</span>
                <div className="flex-1">
                  <div className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>SOLD BY</div>
                  <div className="text-sm" style={{ color: 'var(--color-ice-9)' }}>{auction.product.vendor.name}</div>
                </div>
                <span style={{ color: 'var(--color-cyan-glow)' }}>&rarr;</span>
              </IceCard>
            </Link>
          )}
        </div>

        {/* Bid panel */}
        <div>
          <div className="flex flex-wrap gap-2 mb-4">
            <IceBadge variant="cyan">{ended ? 'ENDED' : 'LIVE AUCTION'}</IceBadge>
            <IceBadge variant="blue">{auction.product.country}</IceBadge>
            {auction.product.cuppingScore && <IceBadge variant="blue">SCORE {auction.product.cuppingScore.toFixed(1)}</IceBadge>}
          </div>

          <PageTitle>{auction.product.name}</PageTitle>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--color-ice-7)' }}>{auction.product.description}</p>

          {/* Live bid panel */}
          <IceCard highlight className="mt-8 p-6 shimmer">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <DataLabel>Current Bid</DataLabel>
                <div className="text-3xl font-bold mt-1" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>
                  {auction.currentBid.toFixed(0)}<span className="text-sm ml-1" style={{ color: 'var(--color-ice-6)' }}>RON</span>
                </div>
                {auction.topBidder && (
                  <div className="text-[10px] mt-1" style={{ color: 'var(--color-ice-6)' }}>
                    Top: {auction.topBidder.name ?? 'Anonymous'}
                  </div>
                )}
              </div>
              <div>
                <DataLabel>Min Next Bid</DataLabel>
                <div className="text-3xl font-bold mt-1" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
                  {minBid.toFixed(0)}<span className="text-sm ml-1" style={{ color: 'var(--color-ice-6)' }}>RON</span>
                </div>
                <div className="text-[10px] mt-1" style={{ color: 'var(--color-ice-6)' }}>
                  +{auction.bidIncrement} RON increments
                </div>
              </div>
            </div>

            <div className="mb-6">
              <CountdownTimer endsAt={auction.endsAt} />
            </div>

            {ended ? (
              <OutlineButton disabled className="w-full" size="lg">Auction Ended</OutlineButton>
            ) : !session?.user ? (
              <CyanButton href={`/auth/signin?callbackUrl=/auctions/${slug}`} size="lg" className="w-full">
                Sign in to Bid
              </CyanButton>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (typeof bidAmount === 'number') {
                    placeBid.mutate({ auctionId: auction.id, amount: bidAmount })
                  }
                }}
                className="space-y-3"
              >
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={minBid}
                    step={auction.bidIncrement}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder={`${minBid.toFixed(0)} or more`}
                    className="flex-1 px-4 py-3 outline-none rounded-[2px]"
                    style={{
                      background: 'var(--color-ice-1)',
                      border: '1px solid rgba(21, 101, 168, 0.4)',
                      color: 'var(--color-ice-10)',
                      fontFamily: 'var(--font-jetbrains)',
                      fontSize: '1.1rem',
                    }}
                  />
                  <CyanButton type="submit" size="lg" disabled={placeBid.isPending}>
                    {placeBid.isPending ? 'Bidding...' : 'Place Bid'}
                  </CyanButton>
                </div>
                {placeBid.error && (
                  <p className="text-sm" style={{ color: 'var(--color-rose-error)' }}>{placeBid.error.message}</p>
                )}
              </form>
            )}
          </IceCard>
        </div>
      </div>

      {/* Bid history */}
      <section>
        <Eyebrow>BID HISTORY &middot; {auction.bids.length} BIDS</Eyebrow>
        {auction.bids.length === 0 ? (
          <IceCard className="mt-4 p-8 text-center">
            <p className="text-sm" style={{ color: 'var(--color-ice-7)' }}>No bids yet. Be the first.</p>
          </IceCard>
        ) : (
          <div className="mt-4 space-y-2">
            {auction.bids.map((b, i) => (
              <IceCard key={b.id} className="p-4 flex items-center justify-between" highlight={i === 0}>
                <div className="flex items-center gap-3">
                  {i === 0 && <IceBadge variant="cyan">TOP BID</IceBadge>}
                  <div>
                    <div className="text-sm" style={{ color: 'var(--color-ice-9)' }}>{b.user.name ?? 'Anonymous'}</div>
                    <div className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
                      {new Date(b.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: i === 0 ? 'var(--color-cyan-glow)' : 'var(--color-ice-9)' }}>
                  {b.amount.toFixed(0)}<span className="text-xs ml-1" style={{ color: 'var(--color-ice-6)' }}>RON</span>
                </div>
              </IceCard>
            ))}
          </div>
        )}
      </section>
    </Container>
  )
}
