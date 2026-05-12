'use client'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, IceBadge, CyanButton, Eyebrow, PageTitle, DataLabel } from '@/components/ui'

export default function AdminVendorsPage() {
  const { status } = useSession()
  const utils = trpc.useUtils()
  const pending = trpc.admin.pendingVendors.useQuery(undefined, { enabled: status === 'authenticated', retry: false })
  const approve = trpc.admin.approveVendor.useMutation({ onSuccess: () => { pending.refetch(); utils.admin.stats.invalidate() } })
  const reject = trpc.admin.rejectVendor.useMutation({ onSuccess: () => { pending.refetch(); utils.admin.stats.invalidate() } })

  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') redirect('/auth/signin?callbackUrl=/admin/vendors')
    return null
  }
  if (status === 'loading' || pending.isLoading || (status === 'authenticated' && !pending.data && !pending.error)) {
    return <Container className="py-16"><p className="text-center" style={{ color: 'var(--color-ice-6)' }}>Loading...</p></Container>
  }
  if (pending.error) {
    return (
      <Container size="narrow" className="py-24">
        <IceCard className="p-12 text-center">
          <PageTitle>Admin access required</PageTitle>
        </IceCard>
      </Container>
    )
  }

  return (
    <Container className="py-12">
      <div className="mb-10">
        <Link href="/admin" className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
          &larr; ADMIN
        </Link>
        <Eyebrow className="mt-3">VENDOR APPROVALS</Eyebrow>
        <PageTitle className="mt-3">Pending applications &middot; {pending.data?.length ?? 0}</PageTitle>
      </div>

      {!pending.data || pending.data.length === 0 ? (
        <IceCard className="p-12 text-center">
          <div className="text-4xl mb-4 opacity-30">✓</div>
          <p className="text-sm" style={{ color: 'var(--color-ice-7)' }}>No pending vendor applications. Inbox zero.</p>
        </IceCard>
      ) : (
        <div className="space-y-5">
          {pending.data.map((v) => (
            <IceCard key={v.id} className="p-6">
              <div className="grid md:grid-cols-[auto_1fr_auto] gap-6 items-start">
                <div className="text-5xl">{v.logoEmoji}</div>

                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-10)' }}>{v.name}</h3>
                    <IceBadge variant="amber">PENDING</IceBadge>
                    <IceBadge variant="blue">{v.country}</IceBadge>
                    {v.founded && <IceBadge variant="blue">Est. {v.founded}</IceBadge>}
                  </div>
                  {v.tagline && (
                    <p className="text-xs mb-3" style={{ color: 'var(--color-cyan-glow)', fontFamily: 'var(--font-jetbrains)' }}>{v.tagline}</p>
                  )}
                  <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-ice-7)' }}>{v.bio}</p>

                  {v.signature && v.signature.length > 0 && (
                    <div className="mb-4">
                      <DataLabel>Signature</DataLabel>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {v.signature.map((s) => (<IceBadge key={s} variant="blue">{s}</IceBadge>))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <DataLabel>City</DataLabel>
                      <div className="mt-1" style={{ color: 'var(--color-ice-9)', fontFamily: 'var(--font-jetbrains)' }}>{v.city}</div>
                    </div>
                    <div>
                      <DataLabel>Owner</DataLabel>
                      <div className="mt-1" style={{ color: 'var(--color-ice-9)', fontFamily: 'var(--font-jetbrains)' }}>{v.owner?.email ?? '—'}</div>
                    </div>
                    <div>
                      <DataLabel>Submitted</DataLabel>
                      <div className="mt-1" style={{ color: 'var(--color-ice-9)', fontFamily: 'var(--font-jetbrains)' }}>{new Date(v.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>

                  <details className="mt-4">
                    <summary className="text-xs cursor-pointer tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>READ FULL STORY &rarr;</summary>
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--color-ice-8)' }}>{v.story}</p>
                  </details>
                </div>

                <div className="flex md:flex-col gap-2 min-w-[140px]">
                  <CyanButton onClick={() => approve.mutate({ vendorId: v.id })} disabled={approve.isPending} className="flex-1">
                    ✓ Approve
                  </CyanButton>
                  <button
                    onClick={() => {
                      if (confirm(`Reject ${v.name}?`)) reject.mutate({ vendorId: v.id })
                    }}
                    disabled={reject.isPending}
                    className="px-4 py-2 text-xs tracking-widest uppercase rounded-[2px] transition-colors"
                    style={{
                      fontFamily: 'var(--font-jetbrains)',
                      background: 'transparent',
                      border: '1px solid rgba(255, 107, 122, 0.3)',
                      color: 'var(--color-rose-error)',
                    }}
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            </IceCard>
          ))}
        </div>
      )}
    </Container>
  )
}
