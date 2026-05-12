'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const links = [
  { href: '/shop',        label: 'Shop' },
  { href: '/auctions',    label: 'Auctions' },
  { href: '/vendors',     label: 'Roasters' },
  { href: '/collections', label: 'Collections' },
  { href: '/quiz',        label: 'Find My Coffee' },
  { href: '/guides',      label: 'Brew Guides' },
]

export function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-md"
      style={{
        background: 'rgba(250, 246, 238, 0.92)',
        borderBottom: '1px solid var(--border-soft)',
      }}
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8 h-14 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <Mark />
          <span
            className="text-[18px] font-semibold tracking-tight"
            style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)' }}
          >
            Brewhaus
          </span>
        </Link>

        {/* Center nav */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + '/')
            return (
              <Link
                key={l.href}
                href={l.href}
                className="px-3.5 py-1.5 text-[13.5px] transition-colors"
                style={{
                  fontFamily: 'var(--font-inter)',
                  color: active ? 'var(--color-terra-700)' : 'var(--ink-2)',
                  fontWeight: active ? 600 : 500,
                }}
              >
                {l.label}
              </Link>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Link
            href="/profile/wishlist"
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-md transition-colors"
            style={{ color: 'var(--ink-2)' }}
            aria-label="Wishlist"
            title="Wishlist"
          >
            <HeartIcon />
          </Link>

          <Link
            href="/cart"
            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 text-[13px] transition-colors rounded-md"
            style={{
              fontFamily: 'var(--font-inter)',
              color: 'var(--ink-1)',
              fontWeight: 500,
            }}
            aria-label="Cart"
          >
            <CartIcon />
            <span>Cart</span>
          </Link>

          <button
            className="md:hidden p-2"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            style={{ color: 'var(--ink-1)' }}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t" style={{ borderColor: 'var(--border-soft)' }}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block px-6 py-3 text-[14px] border-b"
              style={{
                fontFamily: 'var(--font-inter)',
                color: 'var(--ink-1)',
                borderColor: 'var(--border-soft)',
              }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="block px-6 py-3 text-[14px]"
            style={{ fontFamily: 'var(--font-inter)', color: 'var(--color-terra-700)', fontWeight: 600 }}
          >
            Cart →
          </Link>
        </div>
      )}
    </header>
  )
}

function Mark() {
  // Stylized coffee bean / leaf glyph
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="6" ry="9" fill="var(--color-terra-500)" />
      <path d="M12 4 Q12 12 12 20" stroke="var(--color-cream-0)" strokeWidth="1.5" fill="none" />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M2 2h2l.6 3M5 11h7l2-6H4.6M5 11l-1-5.5M5 11l-1 3m9-3l1 3m-7 1.5a.75.75 0 100-1.5.75.75 0 000 1.5zm5 0a.75.75 0 100-1.5.75.75 0 000 1.5z" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 7h16M4 17h16" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
