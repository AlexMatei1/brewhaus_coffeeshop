'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'

export function WishlistButton({ productId, size = 'md' }: { productId: string; size?: 'sm' | 'md' }) {
  const { data: session } = useSession()
  const router = useRouter()
  const utils = trpc.useUtils()
  const enabled = !!session?.user
  const { data: inWishlist } = trpc.wishlist.isInWishlist.useQuery({ productId }, { enabled })
  const toggle = trpc.wishlist.toggle.useMutation({
    onSuccess: () => {
      utils.wishlist.isInWishlist.invalidate({ productId })
      utils.wishlist.list.invalidate()
    },
  })

  function onClick(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!session?.user) {
      router.push('/auth/signin?callbackUrl=' + encodeURIComponent(window.location.pathname))
      return
    }
    toggle.mutate({ productId })
  }

  const isActive = enabled && inWishlist
  const sz = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10'

  return (
    <button
      onClick={onClick}
      disabled={toggle.isPending}
      className={`${sz} rounded-full flex items-center justify-center transition-all backdrop-blur-sm`}
      style={{
        background: isActive ? 'var(--color-terra-500)' : 'rgba(255, 254, 249, 0.92)',
        border: `1px solid ${isActive ? 'var(--color-terra-500)' : 'var(--border-default)'}`,
        color: isActive ? 'var(--color-cream-0)' : 'var(--color-espresso-2)',
        boxShadow: '0 1px 4px rgba(74, 56, 41, 0.12)',
      }}
      aria-label={isActive ? 'Remove from wishlist' : 'Save to wishlist'}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill={isActive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
      </svg>
    </button>
  )
}
