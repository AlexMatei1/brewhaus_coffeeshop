'use client'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, CyanButton, OutlineButton, DataLabel, DataValue } from '@/components/ui'

export default function VendorDashboardPage() {
  const { status } = useSession()
  const myVendor = trpc.vendors.myVendor.useQuery(undefined, { enabled: status === 'authenticated' })
  const dashboard = trpc.vendor.dashboard.useQuery(undefined, {
    enabled: status === 'authenticated' && myVendor.data?.status === 'APPROVED',
    retry: false,
  })
  const products = trpc.vendor.myProducts.useQuery(undefined, {
    enabled: status === 'authenticated' && myVendor.data?.status === 'APPROVED',
    retry: false,
  })

  if (status === 'loading' || myVendor.isLoading) {
    return <Container className="py-16"><p className="text-center" style={{ color: 'var(--color-ice-6)' }}>Loading dashboard...</p></Container>
  }

  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') redirect('/auth/signin?callbackUrl=/vendor/dashboard')
    return null
  }

  if (!myVendor.data) {
    return (
      <Container size="narrow" className="py-24">
        <IceCard className="p-12 text-center">
          <div className="text-4xl mb-4 opacity-30">🏪</div>
          <PageTitle>You don&apos;t have a vendor account yet</PageTitle>
          <p className="mt-4 mb-8 text-sm" style={{ color: 'var(--color-ice-7)' }}>
            Apply to list your roastery on the Brewhaus marketplace.
          </p>
          <CyanButton href="/vendor/apply" size="lg">Apply Now &rarr;</CyanButton>
        </IceCard>
      </Container>
    )
  }

  if (myVendor.data.status !== 'APPROVED') {
    return (
      <Container size="narrow" className="py-24">
        <IceCard className="p-12 text-center">
          <IceBadge variant={myVendor.data.status === 'PENDING' ? 'amber' : 'rose'} className="mb-6">
            {myVendor.data.status}
          </IceBadge>
          <PageTitle>{myVendor.data.name}</PageTitle>
          <p className="mt-4 mb-8 text-sm" style={{ color: 'var(--color-ice-7)' }}>
            {myVendor.data.status === 'PENDING'
              ? 'Your application is being reviewed. You\'ll be notified within 48 hours.'
              : myVendor.data.status === 'REJECTED'
              ? 'Your application was not approved at this time.'
              : 'Your vendor account is currently suspended.'}
          </p>
          <OutlineButton href="/">&larr; Back to Brewhaus</OutlineButton>
        </IceCard>
      </Container>
    )
  }

  const v = myVendor.data
  const stats = dashboard.data

  return (
    <Container className="py-12">
      <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
        <div>
          <Eyebrow>VENDOR DASHBOARD</Eyebrow>
          <PageTitle className="mt-3 flex items-center gap-3">
            <span>{v.logoEmoji}</span> {v.name}
          </PageTitle>
        </div>
        <div className="flex gap-2">
          <OutlineButton href={`/vendors/${v.slug}`}>View Storefront</OutlineButton>
          <CyanButton href="/vendor/products/new">+ Add Product</CyanButton>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-10">
        <IceCard highlight className="p-6">
          <DataLabel>Products</DataLabel>
          <div className="mt-2 text-4xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>{stats?.productCount ?? '—'}</div>
        </IceCard>
        <IceCard className="p-6">
          <DataLabel>Total Orders</DataLabel>
          <div className="mt-2 text-4xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>{stats?.ordersCount ?? '—'}</div>
        </IceCard>
        <IceCard className="p-6">
          <DataLabel>Commission</DataLabel>
          <div className="mt-2 text-4xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>{(v.commissionRate * 100).toFixed(0)}<span className="text-base ml-1" style={{ color: 'var(--color-ice-6)' }}>%</span></div>
        </IceCard>
      </div>

      <section>
        <div className="flex items-end justify-between mb-6">
          <Eyebrow>YOUR PRODUCTS</Eyebrow>
          <Link href="/vendor/products/new" className="text-xs tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>+ Add new</Link>
        </div>

        {products.isLoading ? (
          <p className="text-sm" style={{ color: 'var(--color-ice-6)' }}>Loading products...</p>
        ) : !products.data || products.data.length === 0 ? (
          <IceCard className="p-12 text-center">
            <p className="text-sm mb-6" style={{ color: 'var(--color-ice-7)' }}>You haven&apos;t listed any products yet.</p>
            <CyanButton href="/vendor/products/new">List your first product &rarr;</CyanButton>
          </IceCard>
        ) : (
          <div className="space-y-3">
            {products.data.map((p) => (
              <IceCard key={p.id} className="p-5 flex items-center gap-4">
                <div className="text-3xl opacity-60">
                  {p.category === 'BEANS' ? '☕' : p.category === 'EQUIPMENT' ? '⚙️' : '🎁'}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/shop/${p.slug}`} className="hover:text-cyan-glow transition-colors">
                    <h3 className="text-base font-medium" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>{p.name}</h3>
                  </Link>
                  <div className="text-[10px] uppercase tracking-widest mt-0.5" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
                    {p.category} &middot; {p.inStock ? `${p.stockCount} in stock` : 'OUT OF STOCK'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>{p.price.toFixed(0)} RON</div>
                </div>
                <Link href={`/vendor/products/${p.id}/edit`} className="text-xs tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>EDIT</Link>
              </IceCard>
            ))}
          </div>
        )}
      </section>
    </Container>
  )
}
