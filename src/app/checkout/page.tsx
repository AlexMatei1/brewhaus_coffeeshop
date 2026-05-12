import { Container, IceCard, IceBadge, Eyebrow, PageTitle, CyanButton, OutlineButton } from '@/components/ui'

export default function CheckoutPage() {
  return (
    <Container size="narrow" className="py-24">
      <div className="text-center mb-10">
        <IceBadge variant="amber" className="mb-6">DEMO MODE</IceBadge>
        <PageTitle>Checkout coming soon</PageTitle>
        <p className="mt-4 text-sm" style={{ color: 'var(--color-ice-7)' }}>
          Stripe integration is wired up but not configured.<br />
          Add your <code className="font-mono text-cyan-glow">STRIPE_SECRET_KEY</code> to enable payments.
        </p>
      </div>

      <IceCard className="p-8">
        <Eyebrow>WHAT&apos;S READY</Eyebrow>
        <ul className="mt-4 space-y-3 text-sm" style={{ color: 'var(--color-ice-8)' }}>
          <li className="flex items-start gap-3">
            <span style={{ color: 'var(--color-cyan-glow)' }}>✓</span>
            <span>Cart with session-based persistence</span>
          </li>
          <li className="flex items-start gap-3">
            <span style={{ color: 'var(--color-cyan-glow)' }}>✓</span>
            <span>Order schema (Order + OrderItem) in PostgreSQL</span>
          </li>
          <li className="flex items-start gap-3">
            <span style={{ color: 'var(--color-cyan-glow)' }}>✓</span>
            <span>Stripe webhook handler endpoint stub</span>
          </li>
          <li className="flex items-start gap-3">
            <span style={{ color: 'var(--color-amber-warn)' }}>○</span>
            <span>Add Stripe keys to <code className="font-mono">.env</code> to activate</span>
          </li>
        </ul>

        <div className="mt-8 flex gap-3">
          <CyanButton href="/cart" size="lg" className="flex-1">&larr; Back to Cart</CyanButton>
          <OutlineButton href="/shop" size="lg">Continue Shopping</OutlineButton>
        </div>
      </IceCard>
    </Container>
  )
}
