'use client'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { Container, Eyebrow, PageTitle } from '@/components/ui'
import { VendorProductForm } from '@/components/VendorProductForm'

export default function NewProductPage() {
  const { status } = useSession()
  if (status === 'unauthenticated') {
    if (typeof window !== 'undefined') redirect('/auth/signin?callbackUrl=/vendor/products/new')
    return null
  }
  return (
    <Container size="narrow" className="py-12">
      <div className="mb-10">
        <Eyebrow>VENDOR &middot; NEW PRODUCT</Eyebrow>
        <PageTitle className="mt-3">List a new product</PageTitle>
      </div>
      <VendorProductForm />
    </Container>
  )
}
