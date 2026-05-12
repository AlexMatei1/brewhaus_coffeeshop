'use client'
import Link from 'next/link'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, CyanButton, OutlineButton, IceBadge, Eyebrow, PageTitle, DataLabel } from '@/components/ui'

export default function CartPage() {
  const { data, isLoading } = trpc.cart.get.useQuery()
  const utils = trpc.useUtils()
  const setQty = trpc.cart.setQuantity.useMutation({ onSuccess: () => utils.cart.get.invalidate() })
  const remove = trpc.cart.removeItem.useMutation({ onSuccess: () => utils.cart.get.invalidate() })
  const clear = trpc.cart.clear.useMutation({ onSuccess: () => utils.cart.get.invalidate() })

  if (isLoading) {
    return (
      <Container className="py-16">
        <div className="animate-pulse text-center text-sm" style={{ color: 'var(--color-ice-6)' }}>Loading cart...</div>
      </Container>
    )
  }

  const items = data?.items ?? []
  const subtotal = data?.subtotal ?? 0
  const shipping = subtotal > 250 ? 0 : 25
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <Container size="narrow" className="py-24">
        <div className="text-center">
          <div className="text-6xl mb-6 opacity-30">🧊</div>
          <PageTitle>Your cart is empty</PageTitle>
          <p className="mt-3 mb-8 text-sm" style={{ color: 'var(--color-ice-7)' }}>Browse the catalog or take the AI quiz to find your match.</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <CyanButton href="/shop" size="lg">Browse Shop &rarr;</CyanButton>
            <OutlineButton href="/quiz" size="lg">Take AI Quiz</OutlineButton>
          </div>
        </div>
      </Container>
    )
  }

  return (
    <Container className="py-12">
      <div className="mb-10">
        <Eyebrow>CART &middot; {data?.count} {data?.count === 1 ? 'ITEM' : 'ITEMS'}</Eyebrow>
        <PageTitle className="mt-3">Your selection</PageTitle>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-3">
          {items.map((item) => (
            <IceCard key={item.id} className="p-5 flex items-center gap-5">
              <div className="text-4xl opacity-60 flex-shrink-0">
                {item.product.category === 'BEANS' ? '☕' : item.product.category === 'EQUIPMENT' ? '⚙️' : '🎁'}
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/shop/${item.product.slug}`} className="block">
                  <h3 className="text-base font-medium mb-1 hover:text-cyan-glow transition-colors" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>{item.product.name}</h3>
                </Link>
                <p className="text-xs" style={{ color: 'var(--color-ice-6)' }}>
                  {item.product.origin || item.product.category}
                </p>
              </div>

              <div className="flex items-center rounded-[2px]" style={{ border: '1px solid rgba(21, 101, 168, 0.4)' }}>
                <button onClick={() => setQty.mutate({ productId: item.productId, quantity: Math.max(0, item.quantity - 1) })} className="px-3 py-2 text-ice-8 hover:text-cyan-glow">−</button>
                <span className="px-3 text-sm font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>{item.quantity}</span>
                <button onClick={() => setQty.mutate({ productId: item.productId, quantity: item.quantity + 1 })} className="px-3 py-2 text-ice-8 hover:text-cyan-glow">+</button>
              </div>

              <div className="text-right min-w-[80px]">
                <div className="text-base font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>
                  {(item.product.price * item.quantity).toFixed(0)}
                </div>
                <div className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>RON</div>
              </div>

              <button onClick={() => remove.mutate({ productId: item.productId })} className="text-ice-6 hover:text-rose-400 transition-colors" aria-label="Remove">
                ✕
              </button>
            </IceCard>
          ))}

          <button onClick={() => clear.mutate()} className="text-xs tracking-widest uppercase mt-4" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
            Clear cart
          </button>
        </div>

        {/* Summary */}
        <aside>
          <IceCard className="p-6 sticky top-20">
            <h3 className="text-sm tracking-widest uppercase mb-6" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Order Summary</h3>

            <div className="space-y-3 mb-6">
              <Row label="Subtotal" value={`${subtotal.toFixed(0)} RON`} />
              <Row label="Shipping" value={shipping === 0 ? 'FREE' : `${shipping.toFixed(0)} RON`} highlight={shipping === 0} />
              {shipping > 0 && (
                <p className="text-[10px]" style={{ color: 'var(--color-ice-6)' }}>
                  Free shipping over 250 RON. Add {(250 - subtotal).toFixed(0)} RON more.
                </p>
              )}
            </div>

            <div className="pt-4 mb-6" style={{ borderTop: '1px solid var(--border-default)' }}>
              <div className="flex items-center justify-between">
                <span className="text-sm tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-9)' }}>Total</span>
                <span className="text-2xl font-bold" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}>{total.toFixed(0)}<span className="text-xs ml-1" style={{ color: 'var(--color-ice-6)' }}>RON</span></span>
              </div>
            </div>

            <CyanButton href="/checkout" size="lg" className="w-full">
              Checkout &rarr;
            </CyanButton>

            <p className="mt-4 text-[10px] text-center tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
              Demo mode &middot; Stripe not configured
            </p>
          </IceCard>
        </aside>
      </div>
    </Container>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span style={{ color: 'var(--color-ice-7)' }}>{label}</span>
      <span style={{ color: highlight ? 'var(--color-cyan-glow)' : 'var(--color-ice-9)', fontFamily: 'var(--font-jetbrains)' }}>{value}</span>
    </div>
  )
}
