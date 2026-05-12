'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { CyanButton, OutlineButton, IceBadge } from './ui'

export function AddToCartButton({ productId, inStock, stockCount }: { productId: string; inStock: boolean; stockCount: number }) {
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const router = useRouter()
  const utils = trpc.useUtils()
  const addItem = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      utils.cart.get.invalidate()
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    },
  })

  if (!inStock) {
    return (
      <div>
        <OutlineButton disabled className="w-full" size="lg">
          Out of stock
        </OutlineButton>
        <p className="mt-2 text-xs" style={{ color: 'var(--color-ice-6)' }}>
          We&apos;ll be back with this lot soon.
        </p>
      </div>
    )
  }

  async function onAdd() {
    setAdding(true)
    try {
      await addItem.mutateAsync({ productId, quantity: qty })
    } finally {
      setAdding(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div
          className="flex items-center rounded-[2px]"
          style={{ border: '1px solid rgba(21, 101, 168, 0.4)' }}
        >
          <button
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="px-3 py-2.5 text-ice-8 hover:text-cyan-glow transition-colors"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span
            className="px-4 text-sm font-bold min-w-[2.5rem] text-center"
            style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-10)' }}
          >
            {qty}
          </span>
          <button
            onClick={() => setQty(Math.min(stockCount, qty + 1))}
            className="px-3 py-2.5 text-ice-8 hover:text-cyan-glow transition-colors"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <CyanButton onClick={onAdd} disabled={adding} size="lg" className="flex-1">
          {adding ? 'Adding...' : added ? '✓ Added to cart' : `Add to Cart`}
        </CyanButton>
      </div>

      {added && (
        <div className="mt-2 flex items-center gap-2">
          <IceBadge variant="cyan">✓ Added</IceBadge>
          <button
            onClick={() => router.push('/cart')}
            className="text-xs tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}
          >
            View cart &rarr;
          </button>
        </div>
      )}
    </div>
  )
}
