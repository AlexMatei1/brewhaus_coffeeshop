/**
 * "CoffeeIllustration" — unique SVG art that represents a product
 * without needing real product photos. Each card looks distinct because the
 * illustration responds to: category, roast level, origin country.
 */

interface Props {
  category: 'BEANS' | 'EQUIPMENT' | 'ACCESSORIES'
  roastLevel?: string | null
  productName?: string
  origin?: string | null
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const ROAST_FILL: Record<string, [string, string]> = {
  LIGHT:        ['#E8D4B5', '#C09F7A'],
  MEDIUM_LIGHT: ['#C09F7A', '#8A6644'],
  MEDIUM:       ['#8A6644', '#5D3F26'],
  MEDIUM_DARK:  ['#5D3F26', '#3D2818'],
  DARK:         ['#3D2818', '#1F1108'],
}

export function CoffeeIllustration({ category, roastLevel, productName, origin, className = '', size = 'md' }: Props) {
  if (category === 'BEANS') return <CoffeeBag roastLevel={roastLevel} productName={productName} origin={origin} className={className} size={size} />
  if (category === 'EQUIPMENT') return <EquipmentIllustration productName={productName} className={className} size={size} />
  return <AccessoryIllustration productName={productName} className={className} size={size} />
}

function CoffeeBag({ roastLevel, productName, origin, className, size }: Omit<Props, 'category'>) {
  const [fill1, fill2] = ROAST_FILL[roastLevel ?? 'MEDIUM'] ?? ROAST_FILL.MEDIUM
  const id = (productName ?? 'p').replace(/\s+/g, '-').slice(0, 16)

  const dimension = size === 'sm' ? 'w-full aspect-square' : size === 'lg' ? 'w-full aspect-square' : 'w-full aspect-square'

  return (
    <div className={`${dimension} ${className} flex items-center justify-center p-6`} style={{ background: 'var(--color-cream-1)' }}>
      <svg viewBox="0 0 200 240" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`bag-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={fill1} />
            <stop offset="100%" stopColor={fill2} />
          </linearGradient>
          <linearGradient id={`shine-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Tin tie at top */}
        <rect x="60" y="20" width="80" height="14" rx="2" fill="#C2B299" opacity="0.7" />
        <line x1="65" y1="27" x2="135" y2="27" stroke="#9A856B" strokeWidth="0.5" strokeDasharray="2 2" />

        {/* Coffee bag (trapezoid shape) */}
        <path
          d="M 50 36 L 150 36 L 162 220 L 38 220 Z"
          fill={`url(#bag-${id})`}
        />

        {/* Side gusset shadow */}
        <path d="M 50 36 L 38 220 L 50 220 Z" fill="rgba(0,0,0,0.08)" />
        <path d="M 150 36 L 162 220 L 150 220 Z" fill="rgba(0,0,0,0.08)" />

        {/* Subtle shine */}
        <rect x="50" y="36" width="100" height="184" fill={`url(#shine-${id})`} />

        {/* Label - cream rectangle */}
        <rect x="62" y="90" width="76" height="68" rx="2" fill="#FAF6EE" stroke="#9A856B" strokeWidth="0.5" />

        {/* Brand stripe on label */}
        <rect x="62" y="90" width="76" height="6" fill="#C2410C" />

        {/* Origin marker */}
        <circle cx="100" cy="115" r="6" fill="none" stroke="#2A1F18" strokeWidth="1" />
        <circle cx="100" cy="115" r="2" fill="#2A1F18" />

        {/* Decorative serif "B" mark */}
        <text x="100" y="142" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14" fill="#2A1F18" fontWeight="600" fontStyle="italic">
          {(origin ?? 'B').slice(0, 3).toUpperCase()}
        </text>

        {/* Bottom data line */}
        <line x1="68" y1="170" x2="132" y2="170" stroke="#9A856B" strokeWidth="0.5" />
        <text x="100" y="180" textAnchor="middle" fontFamily="monospace" fontSize="6" fill="#6F5944" letterSpacing="0.1em">
          BREWHAUS · 250G
        </text>

        {/* Coffee beans scattered around base */}
        <ellipse cx="55" cy="232" rx="6" ry="3.5" fill="#3D2818" transform="rotate(20 55 232)" />
        <line x1="49" y1="232" x2="61" y2="232" stroke="#1F1108" strokeWidth="0.5" transform="rotate(20 55 232)" />
        <ellipse cx="100" cy="234" rx="6" ry="3.5" fill="#3D2818" transform="rotate(-10 100 234)" />
        <line x1="94" y1="234" x2="106" y2="234" stroke="#1F1108" strokeWidth="0.5" transform="rotate(-10 100 234)" />
        <ellipse cx="145" cy="232" rx="6" ry="3.5" fill="#3D2818" transform="rotate(15 145 232)" />
        <line x1="139" y1="232" x2="151" y2="232" stroke="#1F1108" strokeWidth="0.5" transform="rotate(15 145 232)" />
      </svg>
    </div>
  )
}

function EquipmentIllustration({ productName, className, size }: Omit<Props, 'category' | 'roastLevel' | 'origin'>) {
  const dimension = size === 'sm' ? 'w-full aspect-square' : 'w-full aspect-square'
  const lower = (productName ?? '').toLowerCase()

  // Different shapes per equipment type
  const isV60 = /v60|dripper|chemex|pour/.test(lower)
  const isAeroPress = /aeropress/.test(lower)
  const isGrinder = /grinder|comandante/.test(lower)
  const isKettle = /kettle/.test(lower)
  const isScale = /scale|acaia/.test(lower)

  return (
    <div className={`${dimension} ${className} flex items-center justify-center p-6`} style={{ background: 'var(--color-cream-1)' }}>
      <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
        {isV60 && (
          <>
            <path d="M 60 60 L 140 60 L 110 140 L 90 140 Z" fill="#C2B299" stroke="#2A1F18" strokeWidth="2" />
            <ellipse cx="100" cy="60" rx="40" ry="6" fill="#9A856B" stroke="#2A1F18" strokeWidth="1.5" />
            <path d="M 95 145 L 105 145 L 102 160 L 98 160 Z" fill="#2A1F18" />
            <line x1="70" y1="70" x2="100" y2="135" stroke="#6F5944" strokeWidth="0.5" />
            <line x1="100" y1="70" x2="100" y2="135" stroke="#6F5944" strokeWidth="0.5" />
            <line x1="130" y1="70" x2="100" y2="135" stroke="#6F5944" strokeWidth="0.5" />
          </>
        )}
        {isAeroPress && (
          <>
            <rect x="75" y="40" width="50" height="120" rx="4" fill="#9A856B" stroke="#2A1F18" strokeWidth="2" />
            <rect x="80" y="20" width="40" height="25" rx="2" fill="#2A1F18" />
            <line x1="75" y1="80" x2="125" y2="80" stroke="#2A1F18" strokeWidth="1" />
            <line x1="75" y1="100" x2="125" y2="100" stroke="#2A1F18" strokeWidth="1" />
            <line x1="75" y1="120" x2="125" y2="120" stroke="#2A1F18" strokeWidth="1" />
            <line x1="75" y1="140" x2="125" y2="140" stroke="#2A1F18" strokeWidth="1" />
            <ellipse cx="100" cy="170" rx="32" ry="6" fill="#3D2818" />
          </>
        )}
        {isGrinder && (
          <>
            <rect x="65" y="60" width="70" height="100" rx="4" fill="#3D2818" stroke="#1F1108" strokeWidth="2" />
            <rect x="80" y="30" width="40" height="35" rx="3" fill="#5D3F26" stroke="#1F1108" strokeWidth="1.5" />
            <circle cx="100" cy="35" r="6" fill="#1F1108" />
            <rect x="70" y="100" width="60" height="50" rx="2" fill="#2A1F18" />
            <text x="100" y="135" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" fill="#FAF6EE" fontWeight="700">CMD</text>
          </>
        )}
        {isKettle && (
          <>
            <ellipse cx="100" cy="110" rx="45" ry="50" fill="#C2B299" stroke="#2A1F18" strokeWidth="2" />
            <ellipse cx="100" cy="65" rx="20" ry="6" fill="#9A856B" stroke="#2A1F18" strokeWidth="1.5" />
            <path d="M 130 80 Q 165 75 165 100 Q 165 110 155 110" fill="none" stroke="#2A1F18" strokeWidth="2" />
            <path d="M 60 100 Q 35 95 35 75 L 35 60" fill="none" stroke="#2A1F18" strokeWidth="2" />
            <line x1="100" y1="58" x2="100" y2="50" stroke="#2A1F18" strokeWidth="1.5" />
          </>
        )}
        {isScale && (
          <>
            <rect x="40" y="100" width="120" height="70" rx="4" fill="#2A1F18" stroke="#1F1108" strokeWidth="2" />
            <rect x="40" y="100" width="120" height="20" rx="4" fill="#3D2818" />
            <text x="100" y="148" textAnchor="middle" fontFamily="monospace" fontSize="20" fill="#C2410C" fontWeight="700" letterSpacing="0.1em">18.0g</text>
            <ellipse cx="100" cy="100" rx="50" ry="6" fill="#5D3F26" />
            <line x1="50" y1="160" x2="150" y2="160" stroke="#1F1108" strokeWidth="0.5" />
          </>
        )}
        {!isV60 && !isAeroPress && !isGrinder && !isKettle && !isScale && (
          <>
            <rect x="60" y="60" width="80" height="100" rx="6" fill="#9A856B" stroke="#2A1F18" strokeWidth="2" />
            <text x="100" y="115" textAnchor="middle" fontFamily="Georgia, serif" fontSize="36" fill="#FAF6EE" fontWeight="600">⌖</text>
          </>
        )}
      </svg>
    </div>
  )
}

function AccessoryIllustration({ productName, className, size }: Omit<Props, 'category' | 'roastLevel' | 'origin'>) {
  const dimension = size === 'sm' ? 'w-full aspect-square' : 'w-full aspect-square'
  const lower = (productName ?? '').toLowerCase()
  const isMug = /mug|cup/.test(lower)

  return (
    <div className={`${dimension} ${className} flex items-center justify-center p-6`} style={{ background: 'var(--color-cream-1)' }}>
      <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
        {isMug ? (
          <>
            <path d="M 60 70 L 60 160 Q 60 170 70 170 L 130 170 Q 140 170 140 160 L 140 70 Z" fill="#FAF6EE" stroke="#2A1F18" strokeWidth="2" />
            <ellipse cx="100" cy="70" rx="40" ry="6" fill="#3D2818" />
            <ellipse cx="100" cy="70" rx="40" ry="6" fill="none" stroke="#2A1F18" strokeWidth="2" />
            <path d="M 140 90 Q 165 90 165 115 Q 165 140 140 140" fill="none" stroke="#2A1F18" strokeWidth="2" />
            <text x="100" y="125" textAnchor="middle" fontFamily="Georgia, serif" fontSize="18" fill="#C2410C" fontWeight="600" fontStyle="italic">B</text>
          </>
        ) : (
          <>
            <rect x="50" y="60" width="100" height="80" rx="6" fill="#C2B299" stroke="#2A1F18" strokeWidth="2" />
            <line x1="50" y1="80" x2="150" y2="80" stroke="#2A1F18" strokeWidth="1" />
            <text x="100" y="115" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14" fill="#2A1F18" fontWeight="600">{(productName ?? 'BREWHAUS').slice(0, 12)}</text>
          </>
        )}
      </svg>
    </div>
  )
}
