import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Container, IceCard, CyanButton, OutlineButton, GhostButton, IceBadge, Eyebrow, SectionTitle, PageTitle, Rule, Stamp } from '@/components/ui'
import { ProductCard } from '@/components/ProductCard'
import { CoffeeIllustration } from '@/components/CoffeeIllustration'
import { CountdownTimer } from '@/components/CountdownTimer'

export const dynamic = 'force-dynamic'

async function getHomeData() {
  try {
    const [featured, vendors, collections, auctions] = await Promise.all([
      prisma.product.findMany({
        where: { featured: true, inStock: true, listingType: 'FIXED' },
        include: { vendor: true },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.vendor.findMany({
        where: { status: 'APPROVED' },
        include: { _count: { select: { products: true } } },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.collection.findMany({
        where: { featured: true },
        include: { products: { take: 1, include: { vendor: true } } },
        orderBy: { createdAt: 'asc' },
        take: 3,
      }),
      prisma.auction.findMany({
        where: { status: 'LIVE' },
        include: {
          product: { include: { vendor: true } },
          bids: { orderBy: { amount: 'desc' }, take: 1 },
          _count: { select: { bids: true } },
        },
        orderBy: { endsAt: 'asc' },
        take: 3,
      }),
    ])
    return { featured, vendors, collections, auctions }
  } catch {
    return { featured: [], vendors: [], collections: [], auctions: [] }
  }
}

export default async function HomePage() {
  const { featured, vendors, collections, auctions } = await getHomeData()

  return (
    <>
      {/* ─── HERO ─── editorial, warm, hand-crafted ──────────────────────── */}
      <section className="relative overflow-hidden">
        <Container className="pt-16 md:pt-24 pb-20">
          <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-center">
            <div>
              <Eyebrow className="mb-6">A Marketplace · Specialty Coffee · Est. 2026</Eyebrow>

              <h1
                className="text-[44px] md:text-[64px] lg:text-[76px] leading-[0.98] mb-8"
                style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 500, letterSpacing: '-0.025em' }}
              >
                Coffee with{' '}
                <em style={{ color: 'var(--color-terra-500)', fontStyle: 'italic', fontWeight: 600 }}>
                  a story
                </em>
                ,
                <br />
                from people who{' '}
                <em style={{ fontStyle: 'italic', fontWeight: 500 }}>care</em>.
              </h1>

              <p
                className="text-[17px] md:text-[19px] mb-10 max-w-xl leading-relaxed"
                style={{ color: 'var(--ink-2)' }}
              >
                A curated marketplace of {vendors.length} independent roasters from across Europe.
                Single origins, micro-lots, rare auction beans — all matched to your taste by AI.
              </p>

              <div className="flex flex-wrap gap-3 mb-10">
                <CyanButton href="/quiz" size="lg">Find My Coffee →</CyanButton>
                <OutlineButton href="/shop" size="lg">Browse the shop</OutlineButton>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 text-[13px]" style={{ color: 'var(--ink-3)' }}>
                <span>Trusted by coffee curious folks across</span>
                <span style={{ fontFamily: 'var(--font-fraunces)', fontStyle: 'italic', color: 'var(--color-terra-500)', fontWeight: 600 }}>
                  Romania, Hungary, and the wider EU
                </span>
              </div>
            </div>

            {/* Hero visual: stack of three featured items in editorial collage */}
            <div className="relative hidden lg:block">
              <HeroCollage items={featured.slice(0, 3)} />
            </div>
          </div>

          {/* Featured-in / trust signals strip */}
          <div
            className="mt-16 pt-8 grid grid-cols-3 md:grid-cols-5 gap-4 items-center"
            style={{ borderTop: '1px solid var(--border-soft)' }}
          >
            {[
              ['Direct-trade', 'sourcing'],
              ['AI-matched', 'recommendations'],
              ['Roasted', 'this week'],
              ['Free shipping', 'over 250 RON'],
              ['Brew Master', 'XP system'],
            ].map(([a, b]) => (
              <div key={a} className="text-center">
                <div className="text-[14px]" style={{ color: 'var(--ink-1)', fontFamily: 'var(--font-fraunces)', fontWeight: 600 }}>
                  {a}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {b}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ─── This week's arrivals ─────────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="py-16 md:py-20" style={{ background: 'var(--color-cream-1)' }}>
          <Container>
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <div>
                <Eyebrow>Just landed</Eyebrow>
                <SectionTitle className="mt-3">This week&apos;s arrivals</SectionTitle>
                <p className="mt-2 text-[14px] max-w-md" style={{ color: 'var(--ink-3)' }}>
                  Roasted in the last 7 days. Fresh, peak flavor, fully traceable.
                </p>
              </div>
              <Link href="/shop" className="text-[13px] font-medium hover:underline" style={{ color: 'var(--color-terra-500)' }}>
                Browse all coffees →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featured.map((p) => (<ProductCard key={p.id} product={p} />))}
            </div>
          </Container>
        </section>
      )}

      {/* ─── Live auctions ─────────────────────────────────────────────────── */}
      {auctions.length > 0 && (
        <section className="py-16 md:py-20">
          <Container>
            <div className="grid md:grid-cols-[1fr_2fr] gap-10 mb-10">
              <div>
                <Eyebrow>Live auctions</Eyebrow>
                <SectionTitle className="mt-3">Bid on the rarest lots</SectionTitle>
                <p className="mt-3 text-[14px] leading-relaxed" style={{ color: 'var(--ink-3)' }}>
                  When a roaster lands a tiny lot of something extraordinary — a Geisha micro-batch, a
                  competition Yemeni — we put it up for auction. Time-boxed, transparent, winner pays at close.
                </p>
                <GhostButton href="/auctions" className="mt-6 px-0">View all auctions →</GhostButton>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {auctions.slice(0, 2).map((a) => {
                  const currentBid = a.bids[0]?.amount ?? a.startPrice
                  return (
                    <Link key={a.id} href={`/auctions/${a.product.slug}`} className="block">
                      <IceCard interactive className="p-5 h-full">
                        <div className="flex items-center justify-between mb-4">
                          <IceBadge variant="cyan">Live</IceBadge>
                          <CountdownTimer endsAt={a.endsAt} compact />
                        </div>

                        {a.product.vendor && (
                          <div className="text-[11px] tracking-[0.16em] uppercase mb-1" style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>
                            {a.product.vendor.name}
                          </div>
                        )}
                        <h3
                          className="text-[20px] leading-tight mb-2"
                          style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 500 }}
                        >
                          {a.product.name}
                        </h3>
                        <p className="text-[12px] mb-5" style={{ color: 'var(--ink-3)' }}>
                          {a.product.country}
                        </p>

                        <div className="grid grid-cols-2 gap-4 pt-4" style={{ borderTop: '1px solid var(--border-soft)' }}>
                          <div>
                            <div className="label-mono mb-1">Current bid</div>
                            <div
                              className="text-[20px] leading-none"
                              style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--color-terra-500)', fontWeight: 600 }}
                            >
                              {currentBid.toFixed(0)}{' '}
                              <span className="text-[11px]" style={{ color: 'var(--ink-3)', fontFamily: 'var(--font-jetbrains)' }}>
                                RON
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="label-mono mb-1">Bids placed</div>
                            <div
                              className="text-[20px] leading-none"
                              style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 600 }}
                            >
                              {a._count.bids}
                            </div>
                          </div>
                        </div>
                      </IceCard>
                    </Link>
                  )
                })}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ─── Roasters strip ────────────────────────────────────────────────── */}
      {vendors.length > 0 && (
        <section className="py-16 md:py-20" style={{ background: 'var(--color-cream-1)' }}>
          <Container>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <Eyebrow>Vetted roasters</Eyebrow>
              <SectionTitle className="mt-3">{vendors.length} independent roasters, hand-picked</SectionTitle>
              <p className="mt-3 text-[15px]" style={{ color: 'var(--ink-3)' }}>
                We don&apos;t carry blends from supermarket brands. Every roaster on Brewhaus is a small
                independent team obsessed with sourcing, roasting, and storytelling.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {vendors.map((v) => (
                <Link key={v.id} href={`/vendors/${v.slug}`}>
                  <IceCard interactive className="p-5 text-center h-full flex flex-col items-center justify-center">
                    <div
                      className="text-[15px] mb-1"
                      style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 600 }}
                    >
                      {v.name}
                    </div>
                    <div className="text-[10px] tracking-[0.16em] uppercase" style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-jetbrains)', fontWeight: 600 }}>
                      {v.country}
                    </div>
                    <div className="mt-2 text-[11px]" style={{ color: 'var(--color-terra-500)' }}>
                      {v._count.products} {v._count.products === 1 ? 'product' : 'products'}
                    </div>
                  </IceCard>
                </Link>
              ))}
            </div>
            <div className="mt-10 text-center">
              <OutlineButton href="/vendor/apply">Apply to sell on Brewhaus</OutlineButton>
            </div>
          </Container>
        </section>
      )}

      {/* ─── Collections ───────────────────────────────────────────────────── */}
      {collections.length > 0 && (
        <section className="py-16 md:py-20">
          <Container>
            <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
              <div>
                <Eyebrow>Curated collections</Eyebrow>
                <SectionTitle className="mt-3">Themed selections</SectionTitle>
              </div>
              <Link href="/collections" className="text-[13px] font-medium hover:underline" style={{ color: 'var(--color-terra-500)' }}>
                All collections →
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {collections.map((c) => (
                <Link key={c.id} href={`/collections/${c.slug}`} className="group">
                  <IceCard interactive className="h-full overflow-hidden flex flex-col">
                    {c.products[0] && (
                      <CoffeeIllustration
                        category={c.products[0].category}
                        roastLevel={c.products[0].roastLevel}
                        productName={c.title}
                        origin={c.products[0].country}
                      />
                    )}
                    <div className="p-5 flex flex-col flex-1">
                      <h3
                        className="text-[22px] leading-tight mb-2"
                        style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 500 }}
                      >
                        {c.title}
                      </h3>
                      <p className="text-[14px] leading-relaxed flex-1" style={{ color: 'var(--ink-2)' }}>
                        {c.description}
                      </p>
                      <div className="mt-4 pt-3 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-soft)' }}>
                        <span className="label-mono">Collection</span>
                        <span className="text-[12px] font-medium" style={{ color: 'var(--color-terra-500)' }}>
                          Explore →
                        </span>
                      </div>
                    </div>
                  </IceCard>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ─── How it works ──────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20" style={{ background: 'var(--color-cream-1)' }}>
        <Container>
          <div className="text-center max-w-xl mx-auto mb-14">
            <Eyebrow>How Brewhaus works</Eyebrow>
            <SectionTitle className="mt-3">Three steps to better mornings</SectionTitle>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                num: '01',
                title: 'Take the AI quiz',
                body: 'Five questions about how you brew and what you love. Two minutes. We build your taste profile and match you to coffees from our roasters.',
                cta: 'Start the quiz →',
                href: '/quiz',
              },
              {
                num: '02',
                title: 'Order your matches',
                body: "Your shortlist arrives instantly. Single origin or blend, fresh-roasted, shipped from the roaster's door to yours within 48 hours.",
                cta: 'Browse the shop →',
                href: '/shop',
              },
              {
                num: '03',
                title: 'Brew, rate, level up',
                body: 'Read brew guides, leave reviews, earn Brew XP. Hit Silver tier to unlock subscription perks; hit Gold for early access to auction lots.',
                cta: 'See the guides →',
                href: '/guides',
              },
            ].map((step) => (
              <div key={step.num}>
                <div
                  className="text-[14px] mb-4"
                  style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-terra-500)', fontWeight: 700, letterSpacing: '0.18em' }}
                >
                  {step.num} —
                </div>
                <h3
                  className="text-[24px] leading-tight mb-3"
                  style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 500 }}
                >
                  {step.title}
                </h3>
                <p className="text-[14.5px] leading-relaxed mb-4" style={{ color: 'var(--ink-2)' }}>
                  {step.body}
                </p>
                <Link
                  href={step.href}
                  className="text-[13px] font-medium hover:underline"
                  style={{ color: 'var(--color-terra-500)' }}
                >
                  {step.cta}
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ─── Closing editorial ─────────────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <Container size="narrow">
          <div className="text-center">
            <Stamp className="mb-6">— a note from us —</Stamp>
            <h2
              className="text-[28px] md:text-[40px] leading-tight mb-6"
              style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 500, letterSpacing: '-0.015em' }}
            >
              We started Brewhaus because the best coffee is{' '}
              <em style={{ color: 'var(--color-terra-500)', fontStyle: 'italic' }}>
                impossible to find
              </em>{' '}
              in Romania. So we built the shelf we wanted.
            </h2>
            <p className="text-[15px] mb-8" style={{ color: 'var(--ink-3)' }}>
              Alex Matei · Founder, Ice Legends Enterprises
            </p>
            <CyanButton href="/quiz" size="lg">Find a coffee for you</CyanButton>
          </div>
        </Container>
      </section>
    </>
  )
}

interface FeaturedItem {
  id: string
  name: string
  slug: string
  category: 'BEANS' | 'EQUIPMENT' | 'ACCESSORIES'
  roastLevel?: string | null
  country?: string | null
  origin?: string | null
  vendor?: { name: string } | null
}

function HeroCollage({ items }: { items: FeaturedItem[] }) {
  if (items.length === 0) return null
  return (
    <div className="relative h-[480px]">
      {/* Back card */}
      {items[1] && (
        <div
          className="absolute top-0 right-0 w-[60%] h-[280px] paper-card overflow-hidden"
          style={{ transform: 'rotate(3deg)', boxShadow: '0 12px 32px rgba(74, 56, 41, 0.12)' }}
        >
          <CoffeeIllustration category={items[1].category} roastLevel={items[1].roastLevel} productName={items[1].name} origin={items[1].country} />
        </div>
      )}
      {/* Middle card */}
      {items[2] && (
        <div
          className="absolute bottom-0 left-0 w-[55%] h-[260px] paper-card overflow-hidden"
          style={{ transform: 'rotate(-4deg)', boxShadow: '0 12px 32px rgba(74, 56, 41, 0.12)' }}
        >
          <CoffeeIllustration category={items[2].category} roastLevel={items[2].roastLevel} productName={items[2].name} origin={items[2].country} />
        </div>
      )}
      {/* Front card */}
      <div
        className="absolute top-[80px] left-[20%] w-[70%] h-[320px] paper-card overflow-hidden"
        style={{ transform: 'rotate(-1deg)', boxShadow: '0 16px 40px rgba(74, 56, 41, 0.16)' }}
      >
        <CoffeeIllustration category={items[0].category} roastLevel={items[0].roastLevel} productName={items[0].name} origin={items[0].country} />
      </div>
    </div>
  )
}
