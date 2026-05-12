'use client'
import { use } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Container, Eyebrow, PageTitle } from '@/components/ui'
import { VendorProductForm } from '@/components/VendorProductForm'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { status } = useSession()
  const product = trpc.vendor.productById.useQuery({ id }, { enabled: status === 'authenticated', retry: false })

  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') redirect('/auth/signin?callbackUrl=/vendor/dashboard')
    return null
  }
  if (product.isLoading) {
    return <Container className="py-16"><p className="text-center" style={{ color: 'var(--color-ice-6)' }}>Loading...</p></Container>
  }
  if (product.error || !product.data) {
    return <Container className="py-16"><p className="text-center" style={{ color: 'var(--color-rose-error)' }}>Product not found or you don&apos;t have access.</p></Container>
  }

  return (
    <Container size="narrow" className="py-12">
      <div className="mb-10">
        <Eyebrow>VENDOR &middot; EDIT PRODUCT</Eyebrow>
        <PageTitle className="mt-3">{product.data.name}</PageTitle>
      </div>
      <VendorProductForm initial={product.data} />
    </Container>
  )
}
