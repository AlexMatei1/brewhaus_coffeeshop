'use client'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle, DataLabel } from '@/components/ui'

export default function AdminHomePage() {
  const { status } = useSession()
  const stats = trpc.admin.stats.useQuery(undefined, { enabled: status === 'authenticated', retry: false })

  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') redirect('/auth/signin?callbackUrl=/admin')
    return null
  }
  if (status === 'loading' || stats.isLoading || !stats.data) {
    return <Container className="py-16"><p className="text-center" style={{ color: 'var(--color-ice-6)' }}>Loading...</p></Container>
  }
  if (stats.error) {
    return (
      <Container size="narrow" className="py-24">
        <IceCard className="p-12 text-center">
          <PageTitle>Admin access required</PageTitle>
          <p className="mt-4 text-sm" style={{ color: 'var(--color-ice-7)' }}>
            Your account doesn&apos;t have admin permissions.
            <br />
            Set <code className="font-mono text-cyan-glow">role = &apos;ADMIN&apos;</code> in the User table to access this area.
          </p>
        </IceCard>
      </Container>
    )
  }

  const s = stats.data!

  return (
    <Container className="py-12">
      <div className="mb-10">
        <Eyebrow>ADMIN CONSOLE</Eyebrow>
        <PageTitle className="mt-3">Platform overview</PageTitle>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <Stat label="Vendors" value={s.vendors} />
        <Stat label="Products" value={s.products} />
        <Stat label="Orders" value={s.orders} />
        <Stat label="Users" value={s.users} />
        <Stat label="Pending" value={s.pendingVendors} highlight={s.pendingVendors > 0} />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <Link href="/admin/vendors">
          <IceCard interactive highlight={s.pendingVendors > 0} className="p-8">
            <div className="text-3xl mb-3">🏪</div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>Vendor Approvals</h3>
              {s.pendingVendors > 0 && <IceBadge variant="amber">{s.pendingVendors} PENDING</IceBadge>}
            </div>
            <p className="text-sm" style={{ color: 'var(--color-ice-7)' }}>Review and approve new roaster applications.</p>
          </IceCard>
        </Link>
      </div>
    </Container>
  )
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <IceCard highlight={highlight} className="p-5">
      <DataLabel>{label}</DataLabel>
      <div className="mt-2 text-3xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: highlight ? 'var(--color-cyan-glow)' : 'var(--color-ice-10)' }}>{value}</div>
    </IceCard>
  )
}
