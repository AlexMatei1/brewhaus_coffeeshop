'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { IceCard, CyanButton, OutlineButton, Eyebrow, IceBadge } from '@/components/ui'

type RoastLevel = 'LIGHT' | 'MEDIUM_LIGHT' | 'MEDIUM' | 'MEDIUM_DARK' | 'DARK'
type Category = 'BEANS' | 'EQUIPMENT' | 'ACCESSORIES'

export interface ProductFormInitial {
  id?: string
  name?: string
  slug?: string
  description?: string
  price?: number
  category?: Category
  origin?: string | null
  country?: string | null
  region?: string | null
  process?: string | null
  roastLevel?: string | null
  altitude?: string | null
  harvest?: string | null
  varietal?: string | null
  cuppingScore?: number | null
  flavorNotes?: string[]
  inStock?: boolean
  stockCount?: number
  xpReward?: number
  badge?: string | null
}

export function VendorProductForm({ initial }: { initial?: ProductFormInitial }) {
  const router = useRouter()
  const isEdit = !!initial?.id

  const [form, setForm] = useState({
    name:         initial?.name ?? '',
    slug:         initial?.slug ?? '',
    description:  initial?.description ?? '',
    price:        initial?.price ?? 0,
    category:     (initial?.category ?? 'BEANS') as Category,
    origin:       initial?.origin ?? '',
    country:      initial?.country ?? '',
    region:       initial?.region ?? '',
    process:      initial?.process ?? '',
    roastLevel:   (initial?.roastLevel ?? '') as RoastLevel | '',
    altitude:     initial?.altitude ?? '',
    harvest:      initial?.harvest ?? '',
    varietal:     initial?.varietal ?? '',
    cuppingScore: initial?.cuppingScore ?? 0,
    flavorNotesString: (initial?.flavorNotes ?? []).join(', '),
    inStock:      initial?.inStock ?? true,
    stockCount:   initial?.stockCount ?? 100,
    xpReward:     initial?.xpReward ?? 30,
    badge:        initial?.badge ?? '',
  })

  const create = trpc.vendor.createProduct.useMutation({
    onSuccess: () => router.push('/vendor/dashboard'),
  })
  const update = trpc.vendor.updateProduct.useMutation({
    onSuccess: () => router.push('/vendor/dashboard'),
  })
  const remove = trpc.vendor.deleteProduct.useMutation({
    onSuccess: () => router.push('/vendor/dashboard'),
  })

  function autoSlug(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const data = {
      name: form.name,
      slug: form.slug || autoSlug(form.name),
      description: form.description,
      price: Number(form.price),
      category: form.category,
      origin: form.origin || undefined,
      country: form.country || undefined,
      region: form.region || undefined,
      process: form.process || undefined,
      roastLevel: form.roastLevel || undefined,
      altitude: form.altitude || undefined,
      harvest: form.harvest || undefined,
      varietal: form.varietal || undefined,
      cuppingScore: Number(form.cuppingScore) || undefined,
      flavorNotes: form.flavorNotesString.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
      inStock: form.inStock,
      stockCount: Number(form.stockCount),
      xpReward: Number(form.xpReward),
      badge: form.badge || undefined,
    }
    if (isEdit && initial?.id) {
      update.mutate({ id: initial.id, data })
    } else {
      create.mutate(data)
    }
  }

  const error = create.error || update.error

  return (
    <form onSubmit={onSubmit}>
      <IceCard className="p-8 mb-6 space-y-6">
        <Eyebrow>BASICS</Eyebrow>
        <div className="grid md:grid-cols-[2fr_1fr] gap-4">
          <Field label="Product name" required>
            <input
              required
              value={form.name}
              onChange={(e) => {
                const name = e.target.value
                setForm({ ...form, name, slug: form.slug || autoSlug(name) })
              }}
              className="vinput"
              placeholder="e.g. Yirgacheffe Misty Valley"
            />
          </Field>
          <Field label="Category" required>
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className="vinput">
              <option value="BEANS">Beans</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="ACCESSORIES">Accessories</option>
            </select>
          </Field>
        </div>
        <Field label="URL slug" required hint="Lowercase letters, numbers, dashes only">
          <input
            required
            pattern="[a-z0-9-]+"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="vinput"
            placeholder="yirgacheffe-misty-valley"
          />
        </Field>
        <Field label="Description" required>
          <textarea
            required
            rows={4}
            maxLength={4000}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="vinput"
            placeholder="Describe the coffee — origin story, taste, what makes it special."
          />
        </Field>
        <div className="grid md:grid-cols-3 gap-4">
          <Field label="Price (RON)" required>
            <input type="number" required min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} className="vinput" />
          </Field>
          <Field label="Stock count">
            <input type="number" min="0" value={form.stockCount} onChange={(e) => setForm({ ...form, stockCount: parseInt(e.target.value) || 0 })} className="vinput" />
          </Field>
          <Field label="XP reward">
            <input type="number" min="0" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: parseInt(e.target.value) || 0 })} className="vinput" />
          </Field>
        </div>
        <Field label="In stock?">
          <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-ice-9)' }}>
            <input type="checkbox" checked={form.inStock} onChange={(e) => setForm({ ...form, inStock: e.target.checked })} />
            Available for purchase
          </label>
        </Field>
      </IceCard>

      {form.category === 'BEANS' && (
        <IceCard className="p-8 mb-6 space-y-6">
          <Eyebrow>COFFEE SPECIFICATIONS</Eyebrow>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Origin (display name)"><input value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} className="vinput" placeholder="e.g. Ethiopia" /></Field>
            <Field label="Country"><input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="vinput" placeholder="Ethiopia" /></Field>
            <Field label="Region"><input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className="vinput" placeholder="Yirgacheffe" /></Field>
            <Field label="Process"><input value={form.process} onChange={(e) => setForm({ ...form, process: e.target.value })} className="vinput" placeholder="Washed / Natural / Honey" /></Field>
            <Field label="Roast level">
              <select value={form.roastLevel} onChange={(e) => setForm({ ...form, roastLevel: e.target.value as RoastLevel | '' })} className="vinput">
                <option value="">— Select —</option>
                <option value="LIGHT">Light</option>
                <option value="MEDIUM_LIGHT">Medium-Light</option>
                <option value="MEDIUM">Medium</option>
                <option value="MEDIUM_DARK">Medium-Dark</option>
                <option value="DARK">Dark</option>
              </select>
            </Field>
            <Field label="Altitude"><input value={form.altitude} onChange={(e) => setForm({ ...form, altitude: e.target.value })} className="vinput" placeholder="2,100m" /></Field>
            <Field label="Harvest date"><input value={form.harvest} onChange={(e) => setForm({ ...form, harvest: e.target.value })} className="vinput" placeholder="Nov 2025" /></Field>
            <Field label="Varietal"><input value={form.varietal} onChange={(e) => setForm({ ...form, varietal: e.target.value })} className="vinput" placeholder="Heirloom" /></Field>
            <Field label="Cupping score (0-100)"><input type="number" min="0" max="100" step="0.1" value={form.cuppingScore} onChange={(e) => setForm({ ...form, cuppingScore: parseFloat(e.target.value) || 0 })} className="vinput" /></Field>
            <Field label="Badge (optional)"><input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="vinput" placeholder="NEW / RARE / BESTSELLER" /></Field>
          </div>
          <Field label="Flavor notes" hint="Comma-separated, lowercase. e.g. jasmine, bergamot, lemon">
            <input value={form.flavorNotesString} onChange={(e) => setForm({ ...form, flavorNotesString: e.target.value })} className="vinput" placeholder="jasmine, bergamot, lemon" />
            {form.flavorNotesString && (
              <div className="mt-2 flex flex-wrap gap-1">
                {form.flavorNotesString.split(',').map((n) => n.trim()).filter(Boolean).map((n) => (
                  <IceBadge key={n} variant="blue">{n}</IceBadge>
                ))}
              </div>
            )}
          </Field>
        </IceCard>
      )}

      {error && (
        <IceCard className="p-4 mb-6" style={{ background: 'rgba(255, 107, 122, 0.1)', borderColor: 'rgba(255, 107, 122, 0.3)' }}>
          <p className="text-sm" style={{ color: 'var(--color-rose-error)' }}>{error.message}</p>
        </IceCard>
      )}

      <div className="flex gap-3 items-center">
        <CyanButton type="submit" size="lg" disabled={create.isPending || update.isPending}>
          {create.isPending || update.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
        </CyanButton>
        <OutlineButton href="/vendor/dashboard">Cancel</OutlineButton>
        {isEdit && initial?.id && (
          <button
            type="button"
            onClick={() => {
              if (confirm('Permanently delete this product?')) {
                remove.mutate({ id: initial.id! })
              }
            }}
            className="ml-auto text-xs tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-rose-error)' }}
          >
            DELETE PRODUCT
          </button>
        )}
      </div>

      <style jsx>{`
        :global(.vinput) {
          width: 100%;
          padding: 0.65rem 0.85rem;
          background: var(--color-ice-1);
          border: 1px solid rgba(21, 101, 168, 0.4);
          color: var(--color-ice-9);
          font-family: var(--font-rajdhani);
          font-size: 0.9rem;
          outline: none;
          border-radius: 2px;
          transition: border-color 0.15s;
        }
        :global(.vinput:focus) { border-color: var(--color-cyan-glow); }
      `}</style>
    </form>
  )
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[10px] tracking-widest uppercase mb-1.5" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
        {label} {required && <span className="text-rose-400">*</span>}
      </div>
      {children}
      {hint && <p className="text-[10px] mt-1" style={{ color: 'var(--color-ice-6)' }}>{hint}</p>}
    </label>
  )
}
