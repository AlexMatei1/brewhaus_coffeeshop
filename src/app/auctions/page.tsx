'use client'
import Link from 'next/link'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, OutlineButton } from '@/components/ui'
import { CountdownTimer } from '@/components/CountdownTimer'

export default function AuctionsPage() {
  const { data: auctions, isLoading } = trpc.auctions.list.useQuery({ status: 'LIVE' })

  return (
    <Container className="py-12">
      <div className="mb-12">
        <Eyebrow>LIVE AUCTIONS &middot; RARE LOTS</Eyebrow>
        <PageTitle className="mt-3">Bid on the unobtainable</PageTitle>
        <p className="mt-3 max-w-xl text-sm" style={{ color: 'var(--color-ice-7)' }}>
          Limited release Geisha, ancient Yemeni heritage, micro-lot competition coffees.
          Bidding is open to anyone — winners pay at close.
        </p>
      </div>

      {isLoading ? (
        <p className="text-center text-sm py-12" style={{ color: 'var(--color-ice-6)' }}>Loading live auctions...</p>
      ) : !auctions || auctions.length === 0 ? (
        <IceCard className="p-12 text-center">
          <div className="text-4xl mb-4 opacity-30">🔨</div>
          <p className="text-sm" style={{ color: 'var(--color-ice-7)' }}>No auctions running right now. Check back soon.</p>
          <OutlineButton href="/shop" className="mt-6">Browse fixed-price shop &rarr;</OutlineButton>
        </IceCard>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {auctions.map((a) => (
            <Link key={a.id} href={`/auctions/${a.product.slug}`}>
              <IceCard interactive highlight className="p-6 h-full flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex flex-wrap gap-2">
                    <IceBadge variant="cyan">LIVE</IceBadge>
                    {a.product.vendor && (<IceBadge variant="blue">{a.product.vendor.name}</IceBadge>)}
                  </div>
                  <div className="text-5xl">{a.product.category === 'BEANS' ? '☕' : '🎁'}</div>
                </div>

                <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-10)' }}>{a.product.name}</h3>
                <p className="text-xs mb-5" style={{ color: 'var(--color-ice-6)' }}>{a.product.origin || a.product.country}</p>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <div className="text-[10px] tracking-widest uppercase mb-1" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Current Bid</div>
                    <div className="text-2xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>
                      {a.currentBid.toFixed(0)}
                      <span className="text-xs ml-1" style={{ color: 'var(--color-ice-6)' }}>RON</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-widest uppercase mb-1" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Bids</div>
                    <div className="text-2xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-9)' }}>{a.bidCount}</div>
                  </div>
                </div>

                <CountdownTimer endsAt={a.endsAt} />

                <div className="mt-5 pt-4 text-right" style={{ borderTop: '1px solid var(--border-default)' }}>
                  <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>VIEW & BID &rarr;</span>
                </div>
              </IceCard>
            </Link>
          ))}
        </div>
      )}
    </Container>
  )
}
