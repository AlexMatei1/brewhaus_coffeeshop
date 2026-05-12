import Link from 'next/link'

export function Footer() {
  return (
    <footer className="relative z-10 mt-20" style={{ borderTop: '1px solid var(--border-soft)', background: 'var(--color-cream-1)' }}>
      <div className="mx-auto max-w-6xl px-6 md:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
                <ellipse cx="12" cy="12" rx="6" ry="9" fill="var(--color-terra-500)" />
                <path d="M12 4 Q12 12 12 20" stroke="var(--color-cream-0)" strokeWidth="1.5" fill="none" />
              </svg>
              <span
                className="text-[20px] font-semibold tracking-tight"
                style={{ fontFamily: 'var(--font-fraunces)', color: 'var(--ink-1)' }}
              >
                Brewhaus
              </span>
            </div>
            <p className="text-[14px] leading-relaxed mb-4" style={{ color: 'var(--ink-2)' }}>
              A marketplace for specialty coffee.
              <br />
              Roaster-direct, AI-curated, community-driven.
            </p>
            <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
              Cluj-Napoca, Romania · Est. 2026
            </p>
          </div>

          <FooterColumn
            title="Shop"
            links={[
              { href: '/shop', label: 'All Coffees' },
              { href: '/shop?category=BEANS', label: 'Single Origin' },
              { href: '/auctions', label: 'Live Auctions' },
              { href: '/collections', label: 'Collections' },
            ]}
          />
          <FooterColumn
            title="Marketplace"
            links={[
              { href: '/vendors', label: 'Roasters' },
              { href: '/vendor/apply', label: 'Sell on Brewhaus' },
              { href: '/vendor/dashboard', label: 'Vendor Login' },
            ]}
          />
          <FooterColumn
            title="Discover"
            links={[
              { href: '/quiz', label: 'Find My Coffee' },
              { href: '/origins', label: 'Origins Map' },
              { href: '/guides', label: 'Brew Guides' },
              { href: '/profile', label: 'Account' },
            ]}
          />
        </div>

        <div
          className="pt-6 flex flex-col md:flex-row items-center justify-between gap-3"
          style={{ borderTop: '1px solid var(--border-soft)' }}
        >
          <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
            © 2026 Ice Legends Enterprises · alexmatei@icelegends.cloud
          </p>
          <div className="flex items-center gap-4 text-[12px]" style={{ color: 'var(--ink-muted)' }}>
            <Link href="/about" style={{ color: 'inherit' }}>About</Link>
            <Link href="/terms" style={{ color: 'inherit' }}>Terms</Link>
            <Link href="/privacy" style={{ color: 'inherit' }}>Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <div
        className="text-[10px] tracking-[0.18em] uppercase mb-4"
        style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-terra-500)', fontWeight: 600 }}
      >
        {title}
      </div>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-[13px] hover:underline" style={{ color: 'var(--ink-2)' }}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
