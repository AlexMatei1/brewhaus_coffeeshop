import Link from 'next/link'
import { IceBadge } from './ui'
import { WishlistButton } from './WishlistButton'
import { CoffeeIllustration } from './CoffeeIllustration'

export interface ProductCardData {
  id: string
  name: string
  slug: string
  price: number
  category: 'BEANS' | 'EQUIPMENT' | 'ACCESSORIES'
  origin?: string | null
  country?: string | null
  roastLevel?: string | null
  cuppingScore?: number | null
  flavorNotes: string[]
  badge?: string | null
  inStock: boolean
  stockCount: number
  listingType?: 'FIXED' | 'AUCTION'
  vendor?: { slug: string; name: string; logoEmoji?: string | null } | null
}

const ROAST_LABEL: Record<string, string> = {
  LIGHT: 'Light',
  MEDIUM_LIGHT: 'Medium-Light',
  MEDIUM: 'Medium',
  MEDIUM_DARK: 'Medium-Dark',
  DARK: 'Dark',
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const lowStock = product.inStock && product.stockCount > 0 && product.stockCount <= 25
  const isAuction = product.listingType === 'AUCTION'
  const href = isAuction ? `/auctions/${product.slug}` : `/shop/${product.slug}`

  return (
    <Link href={href} className="group block h-full">
      <article
        className="paper-card paper-card-hover h-full flex flex-col overflow-hidden"
        style={{ background: 'var(--bg-elev-1)' }}
      >
        {/* Illustration */}
        <div className="relative">
          <CoffeeIllustration
            category={product.category}
            roastLevel={product.roastLevel}
            productName={product.name}
            origin={product.country ?? product.origin}
          />

          {/* Wishlist button - top right */}
          <div className="absolute top-3 right-3 z-10">
            <WishlistButton productId={product.id} size="sm" />
          </div>

          {/* Cupping score stamp - top left, like a passport stamp */}
          {product.cuppingScore && (
            <div className="absolute top-3 left-3">
              <div
                className="flex flex-col items-center justify-center w-12 h-12 rounded-full text-center"
                style={{
                  border: '1.5px solid var(--color-stamp-red)',
                  color: 'var(--color-stamp-red)',
                  transform: 'rotate(-8deg)',
                  background: 'rgba(250, 246, 238, 0.85)',
                }}
              >
                <div className="text-[14px] font-bold leading-none" style={{ fontFamily: 'var(--font-fraunces)' }}>
                  {product.cuppingScore.toFixed(1)}
                </div>
                <div className="text-[7px] tracking-widest uppercase mt-0.5" style={{ fontFamily: 'var(--font-jetbrains)' }}>
                  CUP
                </div>
              </div>
            </div>
          )}

          {/* Badge ribbon - bottom left of illustration */}
          {(isAuction || product.badge) && (
            <div className="absolute bottom-3 left-3 flex gap-1.5">
              {isAuction && <IceBadge variant="cyan">Live Auction</IceBadge>}
              {product.badge && !isAuction && <IceBadge variant="amber">{product.badge}</IceBadge>}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          {/* Vendor (small caps) */}
          {product.vendor && (
            <div
              className="text-[11px] tracking-[0.16em] uppercase mb-1.5"
              style={{ fontFamily: 'var(--font-inter)', color: 'var(--ink-muted)', fontWeight: 600 }}
            >
              {product.vendor.name}
            </div>
          )}

          {/* Name */}
          <h3
            className="text-[19px] leading-[1.15] mb-1 transition-colors group-hover:text-[color:var(--color-terra-700)]"
            style={{
              fontFamily: 'var(--font-fraunces)',
              color: 'var(--ink-1)',
              fontWeight: 500,
              letterSpacing: '-0.005em',
            }}
          >
            {product.name}
          </h3>

          {/* Origin / category subline */}
          <p className="text-[13px] mb-4" style={{ color: 'var(--ink-3)' }}>
            {product.origin || product.country || product.category.toLowerCase()}
            {product.roastLevel && ROAST_LABEL[product.roastLevel] && ` · ${ROAST_LABEL[product.roastLevel]} Roast`}
          </p>

          {/* Flavor notes (only for beans, displayed as italic serif) */}
          {product.flavorNotes.length > 0 && (
            <p
              className="text-[13px] italic mb-4 line-clamp-2"
              style={{ color: 'var(--ink-2)', fontFamily: 'var(--font-fraunces)' }}
            >
              "{product.flavorNotes.slice(0, 4).join(', ')}"
            </p>
          )}

          {/* Price footer */}
          <div
            className="mt-auto pt-4 flex items-baseline justify-between"
            style={{ borderTop: '1px solid var(--border-soft)' }}
          >
            <div>
              {isAuction && (
                <div className="text-[10px] tracking-[0.16em] uppercase mb-0.5" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--ink-muted)' }}>
                  Starting at
                </div>
              )}
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-[22px] leading-none"
                  style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)', fontWeight: 600 }}
                >
                  {product.price.toFixed(0)}
                </span>
                <span className="text-[12px]" style={{ color: 'var(--ink-3)', fontFamily: 'var(--font-jetbrains)' }}>
                  RON
                </span>
                {lowStock && !isAuction && (
                  <span
                    className="text-[10px] ml-2 italic"
                    style={{ color: 'var(--color-burgundy)', fontFamily: 'var(--font-fraunces)' }}
                  >
                    only {product.stockCount} left
                  </span>
                )}
              </div>
            </div>
            <span
              className="text-[12px] transition-colors group-hover:translate-x-0.5"
              style={{ color: 'var(--color-terra-500)', fontWeight: 600 }}
            >
              {isAuction ? 'Bid →' : 'View →'}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
