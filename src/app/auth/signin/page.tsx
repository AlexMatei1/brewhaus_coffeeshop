'use client'
import { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Container, IceCard, CyanButton, OutlineButton, Eyebrow, PageTitle } from '@/components/ui'

export default function SignInPage() {
  return (
    <Suspense>
      <SignInInner />
    </Suspense>
  )
}

function SignInInner() {
  const params = useSearchParams()
  const router = useRouter()
  const callbackUrl = params.get('callbackUrl') ?? '/profile'
  const error = params.get('error')

  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const res = await signIn('credentials', { email, name, redirect: false })
    setSubmitting(false)
    if (res?.ok) {
      router.push(callbackUrl)
      router.refresh()
    } else {
      alert('Sign in failed. Try a valid email.')
    }
  }

  async function onGoogle() {
    await signIn('google', { callbackUrl })
  }

  return (
    <Container size="narrow" className="py-24">
      <div className="text-center mb-10">
        <Eyebrow>ACCESS</Eyebrow>
        <PageTitle className="mt-3">Sign in to Brewhaus</PageTitle>
        <p className="mt-3 text-ice-7 text-sm">
          Save your taste profile, earn XP, and unlock tier rewards.
        </p>
      </div>

      <IceCard className="p-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label
              className="block text-[10px] tracking-widest uppercase mb-2"
              style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}
            >
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-[2px] text-ice-10 outline-none transition-colors"
              style={{
                background: 'var(--color-ice-1)',
                border: '1px solid rgba(21, 101, 168, 0.4)',
                fontFamily: 'var(--font-rajdhani)',
              }}
            />
          </div>

          <div>
            <label
              className="block text-[10px] tracking-widest uppercase mb-2"
              style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}
            >
              Name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What should we call you?"
              className="w-full px-4 py-3 rounded-[2px] text-ice-10 outline-none"
              style={{
                background: 'var(--color-ice-1)',
                border: '1px solid rgba(21, 101, 168, 0.4)',
                fontFamily: 'var(--font-rajdhani)',
              }}
            />
          </div>

          <CyanButton type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Continue with Email'}
          </CyanButton>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-ice-5/30" />
          <span className="text-[10px] tracking-widest text-ice-6 uppercase font-mono">OR</span>
          <div className="flex-1 h-px bg-ice-5/30" />
        </div>

        <OutlineButton onClick={onGoogle} size="lg" className="w-full">
          Continue with Google
        </OutlineButton>

        {error && (
          <p className="mt-4 text-center text-xs text-rose-400">
            Sign-in error: {error}
          </p>
        )}

        <p className="mt-6 text-center text-[10px] text-ice-6 leading-relaxed font-mono tracking-wider uppercase">
          Email signin works without OAuth setup.<br />
          Google requires GOOGLE_CLIENT_ID in env.
        </p>
      </IceCard>
    </Container>
  )
}
