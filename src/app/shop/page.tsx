import { prisma } from '@/lib/prisma'
import { Container, Eyebrow, PageTitle, IceCard, IceBadge } from '@/components/ui'
import { ProductCard } from '@/components/ProductCard'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface SearchParams {
  category?: string
  roast?: string
  q?: string
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams
  const products = await getProducts(params)
  const categories: [string | undefined, string][] = [[undefined, 'All'], ['BEANS', 'Beans'], ['EQUIPMENT', 'Equipment'], ['ACCESSORIES', 'Accessories']]
  const roasts: [string | undefined, string][] = [[undefined, 'Any'], ['LIGHT', 'Light'], ['MEDIUM_LIGHT', 'Medium-Light'], ['MEDIUM', 'Medium'], ['MEDIUM_DARK', 'Medium-Dark'], ['DARK', 'Dark']]

  return (
    <Container className="py-16">
      <div className="mb-12">
        <Eyebrow>SHOP &middot; THE FULL CATALOG</Eyebrow>
        <div className="flex items-end justify-between mt-3 flex-wrap gap-4">
          <PageTitle>Specialty marketplace</PageTitle>
          <span className="text-sm" style={{ color: 'var(--color-ice-6)', fontFamily: 'var(--font-jetbrains)' }}>
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        {/* Filters sidebar */}
        <aside className="space-y-6">
          <IceCard className="p-5">
            <FilterGroup
              title="Category"
              options={categories}
              activeValue={params.category}
              paramKey="category"
              currentParams={params}
            />
          </IceCard>
          <IceCard className="p-5">
            <FilterGroup
              title="Roast Level"
              options={roasts}
              activeValue={params.roast}
              paramKey="roast"
              currentParams={params}
            />
          </IceCard>
          <IceCard className="p-5">
            <div className="text-[10px] tracking-widest uppercase mb-3" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Search</div>
            <form action="/shop">
              {params.category && <input type="hidden" name="category" value={params.category} />}
              {params.roast && <input type="hidden" name="roast" value={params.roast} />}
              <input
                name="q"
                defaultValue={params.q}
                placeholder="Origin, flavor, name..."
                className="w-full px-3 py-2 rounded-[2px] text-sm outline-none"
                style={{
                  background: 'var(--color-ice-1)',
                  border: '1px solid rgba(21, 101, 168, 0.4)',
                  color: 'var(--color-ice-9)',
                  fontFamily: 'var(--font-rajdhani)',
                }}
              />
            </form>
          </IceCard>
        </aside>

        {/* Product grid */}
        <div>
          {products.length === 0 ? (
            <IceCard className="p-12 text-center">
              <div className="text-4xl mb-4 opacity-30">❄</div>
              <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-orbitron)', color: 'var(--color-ice-9)' }}>No products match those filters.</h3>
              <p className="text-sm mb-6" style={{ color: 'var(--color-ice-6)' }}>Try widening your search.</p>
              <Link href="/shop" className="text-sm uppercase tracking-widest" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Reset filters &rarr;</Link>
            </IceCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((p) => (<ProductCard key={p.id} product={p} />))}
            </div>
          )}
        </div>
      </div>
    </Container>
  )
}

async function getProducts(params: SearchParams) {
  try {
    return await prisma.product.findMany({
      where: {
        ...(params.category ? { category: params.category as 'BEANS' | 'EQUIPMENT' | 'ACCESSORIES' } : {}),
        ...(params.roast ? { roastLevel: params.roast as 'LIGHT' | 'MEDIUM_LIGHT' | 'MEDIUM' | 'MEDIUM_DARK' | 'DARK' } : {}),
        ...(params.q
          ? {
              OR: [
                { name: { contains: params.q, mode: 'insensitive' as const } },
                { description: { contains: params.q, mode: 'insensitive' as const } },
                { country: { contains: params.q, mode: 'insensitive' as const } },
                { flavorNotes: { hasSome: [params.q.toLowerCase()] } },
              ],
            }
          : {}),
      },
      include: { vendor: true },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    })
  } catch {
    return []
  }
}

function FilterGroup({
  title,
  options,
  activeValue,
  paramKey,
  currentParams,
}: {
  title: string
  options: [string | undefined, string][]
  activeValue?: string
  paramKey: string
  currentParams: SearchParams
}) {
  function buildHref(value: string | undefined) {
    const next: Record<string, string> = { ...currentParams } as Record<string, string>
    if (value === undefined) delete next[paramKey]
    else next[paramKey] = value
    const qs = new URLSearchParams(next).toString()
    return qs ? `/shop?${qs}` : '/shop'
  }
  return (
    <div>
      <div className="text-[10px] tracking-widest uppercase mb-3" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>{title}</div>
      <div className="space-y-1">
        {options.map(([value, label]) => {
          const active = (value ?? '') === (activeValue ?? '')
          return (
            <Link
              key={label}
              href={buildHref(value)}
              className="flex items-center justify-between px-2 py-1.5 text-sm rounded-[2px] transition-colors"
              style={{
                color: active ? 'var(--color-cyan-glow)' : 'var(--color-ice-7)',
                background: active ? 'rgba(0, 229, 255, 0.08)' : 'transparent',
              }}
            >
              {label}
              {active && <span>✓</span>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
