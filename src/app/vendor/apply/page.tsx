'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Container, IceCard, CyanButton, IceBadge, Eyebrow, PageTitle } from '@/components/ui'

const SIGNATURE_OPTIONS = [
  'single origin', 'direct trade', 'micro-lot', 'organic', 'fair trade',
  'light roasts', 'medium roasts', 'dark roasts', 'espresso blends',
  'African origins', 'Latin America', 'Asia Pacific', 'Yemen exclusive',
  'auction lots', 'rare cultivars', 'cooperatives', 'transparent pricing',
]

export default function VendorApplyPage() {
  const router = useRouter()
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    name: '',
    tagline: '',
    bio: '',
    story: '',
    country: 'Romania',
    city: '',
    website: '',
    founded: new Date().getFullYear() - 1,
    logoEmoji: '☕',
    signature: [] as string[],
  })

  const apply = trpc.vendors.submitApplication.useMutation({
    onSuccess: (res) => {
      setSubmitted(true)
      setTimeout(() => router.push(`/vendors`), 4000)
    },
  })

  function toggleSignature(s: string) {
    setForm((f) => ({
      ...f,
      signature: f.signature.includes(s) ? f.signature.filter((x) => x !== s) : f.signature.length < 5 ? [...f.signature, s] : f.signature,
    }))
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    apply.mutate({
      ...form,
      website: form.website || undefined,
      founded: form.founded || undefined,
    })
  }

  if (submitted) {
    return (
      <Container size="narrow" className="py-24">
        <IceCard highlight className="p-12 text-center shimmer">
          <div className="text-6xl mb-6">✓</div>
          <PageTitle>Application received</PageTitle>
          <p className="mt-4 mb-6 text-sm" style={{ color: 'var(--color-ice-7)' }}>
            We&apos;ll review your roastery profile within 48 hours and email you when you&apos;re approved.
          </p>
          <p className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
            Redirecting to vendor directory...
          </p>
        </IceCard>
      </Container>
    )
  }

  return (
    <Container size="narrow" className="py-12">
      <div className="mb-10">
        <Eyebrow>VENDOR APPLICATION &middot; OPEN SIGNUP</Eyebrow>
        <PageTitle className="mt-3">List your roastery on Brewhaus</PageTitle>
        <p className="mt-3 text-sm" style={{ color: 'var(--color-ice-7)' }}>
          Specialty coffee roasters can apply to list their products on Brewhaus.
          Approval typically within 48 hours. Default commission 15%.
        </p>
      </div>

      <form onSubmit={onSubmit}>
        <IceCard className="p-8 mb-6 space-y-6">
          <Eyebrow>ABOUT YOUR ROASTERY</Eyebrow>

          <Field label="Roastery name" required>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Stardust Roasters"
              className="input"
            />
          </Field>

          <Field label="Tagline (one line)" required>
            <input
              required
              maxLength={120}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Bucharest specialty since 2018"
              className="input"
            />
          </Field>

          <Field label="Logo emoji">
            <input
              maxLength={4}
              value={form.logoEmoji}
              onChange={(e) => setForm({ ...form, logoEmoji: e.target.value })}
              placeholder="☕"
              className="input w-24 text-2xl text-center"
            />
          </Field>

          <Field label="Short bio (under 500 characters)" required>
            <textarea
              required
              maxLength={500}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="A 2-3 sentence pitch about your roastery."
              rows={3}
              className="input"
            />
            <Counter current={form.bio.length} max={500} />
          </Field>

          <Field label="Your full story" required>
            <textarea
              required
              maxLength={4000}
              value={form.story}
              onChange={(e) => setForm({ ...form, story: e.target.value })}
              placeholder="Where you started, how you source, your roasting philosophy. Show us who you are."
              rows={8}
              className="input"
            />
            <Counter current={form.story.length} max={4000} />
          </Field>
        </IceCard>

        <IceCard className="p-8 mb-6 space-y-6">
          <Eyebrow>LOCATION & DETAILS</Eyebrow>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Country" required>
              <input
                required
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="input"
              />
            </Field>

            <Field label="City" required>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Bucharest"
                className="input"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Year founded">
              <input
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                value={form.founded}
                onChange={(e) => setForm({ ...form, founded: parseInt(e.target.value) || new Date().getFullYear() })}
                className="input"
              />
            </Field>

            <Field label="Website (optional)">
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://..."
                className="input"
              />
            </Field>
          </div>
        </IceCard>

        <IceCard className="p-8 mb-6">
          <Eyebrow>SIGNATURE STYLE &middot; PICK UP TO 5</Eyebrow>
          <div className="mt-4 flex flex-wrap gap-2">
            {SIGNATURE_OPTIONS.map((s) => {
              const active = form.signature.includes(s)
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSignature(s)}
                  className="px-3 py-1.5 text-[10px] tracking-widest uppercase transition-colors"
                  style={{
                    background: active ? 'rgba(0, 229, 255, 0.1)' : 'transparent',
                    border: `1px solid ${active ? 'var(--color-cyan-glow)' : 'rgba(21, 101, 168, 0.4)'}`,
                    color: active ? 'var(--color-cyan-glow)' : 'var(--color-ice-7)',
                    fontFamily: 'var(--font-jetbrains)',
                    borderRadius: '2px',
                  }}
                >
                  {s}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-[10px]" style={{ color: 'var(--color-ice-6)', fontFamily: 'var(--font-jetbrains)' }}>
            {form.signature.length}/5 selected
          </p>
        </IceCard>

        {apply.error && (
          <IceCard className="p-4 mb-6" style={{ background: 'rgba(255, 107, 122, 0.1)', borderColor: 'rgba(255, 107, 122, 0.3)' }}>
            <p className="text-sm" style={{ color: 'var(--color-rose-error)' }}>{apply.error.message}</p>
          </IceCard>
        )}

        <CyanButton type="submit" size="lg" className="w-full" disabled={apply.isPending}>
          {apply.isPending ? 'Submitting...' : 'Submit Application →'}
        </CyanButton>

        <p className="mt-6 text-center text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-ice-6)' }}>
          Review takes up to 48 hours &middot; Default commission 15%
        </p>
      </form>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          padding: 0.75rem 1rem;
          background: var(--color-ice-1);
          border: 1px solid rgba(21, 101, 168, 0.4);
          color: var(--color-ice-9);
          font-family: var(--font-rajdhani);
          font-size: 0.95rem;
          outline: none;
          border-radius: 2px;
          transition: border-color 0.15s;
        }
        :global(.input:focus) { border-color: var(--color-cyan-glow); }
      `}</style>
    </Container>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[10px] tracking-widest uppercase mb-2" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>
        {label} {required && <span className="text-rose-400">*</span>}
      </div>
      {children}
    </label>
  )
}

function Counter({ current, max }: { current: number; max: number }) {
  const pct = current / max
  return (
    <div className="text-right text-[10px] mt-1" style={{ fontFamily: 'var(--font-jetbrains)', color: pct > 0.9 ? 'var(--color-amber-warn)' : 'var(--color-ice-6)' }}>
      {current} / {max}
    </div>
  )
}
