'use client'
import { useState } from 'react'
import Link from 'next/link'
import { origins } from '@/data/origins'
import { Container, IceCard, IceBadge, Eyebrow, PageTitle } from '@/components/ui'

export default function OriginsPage() {
  const [active, setActive] = useState(origins[0])

  return (
    <Container className="py-12">
      <div className="mb-10 text-center">
        <Eyebrow>ORIGINS &middot; {origins.length} COUNTRIES</Eyebrow>
        <PageTitle className="mt-3">Where coffee comes from</PageTitle>
        <p className="mt-3 max-w-xl mx-auto text-sm" style={{ color: 'var(--color-ice-7)' }}>
          Click any origin to learn its story, signature flavors, and which Brewhaus coffees come from there.
        </p>
      </div>

      <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
        {/* Map */}
        <IceCard className="p-6">
          <svg viewBox="0 0 1000 500" className="w-full h-auto" aria-label="World coffee belt map">
            <defs>
              <radialGradient id="globe" cx="50%" cy="50%" r="50%">
                <stop offset="0%"  stopColor="#0E4A82" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#031523" stopOpacity="0.6" />
              </radialGradient>
            </defs>
            {/* Coffee belt band */}
            <rect x="0" y="200" width="1000" height="120" fill="url(#globe)" />

            {/* Equator line */}
            <line x1="0" y1="260" x2="1000" y2="260" stroke="#1565A8" strokeOpacity="0.2" strokeDasharray="4 4" />
            <text x="990" y="255" fill="#1E82CC" fontSize="9" textAnchor="end" fontFamily="var(--font-jetbrains)" opacity="0.6">EQUATOR</text>

            {/* Origin pins */}
            {origins.map((o) => {
              const isActive = o.country === active.country
              return (
                <g key={o.country} onClick={() => setActive(o)} style={{ cursor: 'pointer' }}>
                  {isActive && (
                    <circle cx={o.x} cy={o.y} r="20" fill="#00E5FF" opacity="0.15">
                      <animate attributeName="r" from="14" to="24" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <circle cx={o.x} cy={o.y} r={isActive ? '8' : '5'} fill={isActive ? '#00E5FF' : '#4DB8E8'} opacity={isActive ? '1' : '0.7'} stroke="#031523" strokeWidth="1.5" />
                  <text
                    x={o.x}
                    y={o.y - 14}
                    fill={isActive ? '#00E5FF' : '#85D6F5'}
                    fontSize="11"
                    textAnchor="middle"
                    fontFamily="var(--font-jetbrains)"
                    fontWeight={isActive ? '700' : '400'}
                  >
                    {o.country.toUpperCase()}
                  </text>
                </g>
              )
            })}
          </svg>
        </IceCard>

        {/* Detail panel */}
        <IceCard highlight className="p-6">
          <div className="text-5xl mb-4">{active.flag}</div>
          <Eyebrow>{active.region}</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-10)' }}>{active.country}</h2>

          <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--color-ice-7)' }}>{active.story}</p>

          <div className="space-y-4 mb-6">
            <Detail label="Altitude" value={active.altitudeRange} />
            <Detail label="Harvest" value={active.harvestSeason} />
          </div>

          <div className="mb-6">
            <div className="text-[10px] tracking-widest uppercase mb-2" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Signature Flavors</div>
            <div className="flex flex-wrap gap-1">
              {active.signatureFlavors.map((f) => (<IceBadge key={f} variant="blue">{f}</IceBadge>))}
            </div>
          </div>

          <Link
            href={`/shop?q=${encodeURIComponent(active.country)}`}
            className="inline-flex items-center text-xs tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}
          >
            See coffees from {active.country} &rarr;
          </Link>
        </IceCard>
      </div>
    </Container>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>{label}</div>
      <div className="text-sm mt-0.5" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-9)' }}>{value}</div>
    </div>
  )
}
