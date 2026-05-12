/**
 * Brewhaus UI primitives — warm artisanal "Field Notes" aesthetic.
 */
import Link from 'next/link'
import type { ReactNode, ButtonHTMLAttributes } from 'react'

/* ─── Card (paper) ───────────────────────────────────────────────────────── */

export function IceCard({
  children,
  highlight,
  interactive,
  className = '',
  ...rest
}: {
  children: ReactNode
  highlight?: boolean
  interactive?: boolean
  className?: string
} & React.HTMLAttributes<HTMLDivElement>) {
  const cls = [
    'paper-card',
    interactive && 'paper-card-hover cursor-pointer',
    highlight && 'paper-card-elev',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={cls} {...rest}>
      {children}
    </div>
  )
}

/* Re-export under PaperCard name too */
export const PaperCard = IceCard

/* ─── Buttons ────────────────────────────────────────────────────────────── */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const sizes = {
  sm: 'px-3.5 py-1.5 text-[12px]',
  md: 'px-5 py-2.5 text-[13px]',
  lg: 'px-6 py-3 text-[14px]',
}

/** Primary CTA — terracotta filled */
export function CyanButton({ children, size = 'md', href, className = '', ...props }: ButtonProps) {
  const cls = `${sizes[size]} ${className} font-semibold tracking-wide transition-all rounded-md inline-flex items-center justify-center gap-2 disabled:opacity-50`
  const style = {
    background: 'var(--color-terra-500)',
    color: 'var(--color-cream-0)',
    fontFamily: 'var(--font-inter)',
  } as React.CSSProperties

  if (href) return <Link href={href} className={cls} style={style}>{children}</Link>
  return <button className={cls} style={style} {...props}>{children}</button>
}
export const PrimaryButton = CyanButton

/** Secondary — outline in espresso */
export function OutlineButton({ children, size = 'md', href, className = '', ...props }: ButtonProps) {
  const cls = `${sizes[size]} ${className} font-medium tracking-wide transition-colors rounded-md inline-flex items-center justify-center gap-2 disabled:opacity-50`
  const style = {
    background: 'transparent',
    color: 'var(--color-espresso-1)',
    border: '1px solid var(--border-strong)',
    fontFamily: 'var(--font-inter)',
  } as React.CSSProperties

  if (href) return <Link href={href} className={cls} style={style}>{children}</Link>
  return <button className={cls} style={style} {...props}>{children}</button>
}

/** Ghost — text only */
export function GhostButton({ children, size = 'md', href, className = '', ...props }: ButtonProps) {
  const cls = `${sizes[size]} ${className} font-medium tracking-wide transition-colors inline-flex items-center justify-center gap-2`
  const style = {
    color: 'var(--color-terra-500)',
    background: 'transparent',
    fontFamily: 'var(--font-inter)',
  } as React.CSSProperties

  if (href) return <Link href={href} className={cls} style={style}>{children}</Link>
  return <button className={cls} style={style} {...props}>{children}</button>
}

/* ─── Badges ─────────────────────────────────────────────────────────────── */

export function IceBadge({
  children,
  variant = 'blue',
  className = '',
}: {
  children: ReactNode
  variant?: 'cyan' | 'blue' | 'amber' | 'rose' | 'ghost'
  className?: string
}) {
  const variants = {
    cyan: { bg: 'rgba(194, 65, 12, 0.08)',  border: 'var(--color-terra-500)', text: 'var(--color-terra-700)' },
    blue: { bg: 'rgba(74, 56, 41, 0.04)', border: 'var(--border-default)', text: 'var(--color-espresso-2)' },
    amber:{ bg: 'rgba(200, 148, 26, 0.08)', border: 'var(--color-honey)', text: 'var(--color-honey)' },
    rose: { bg: 'rgba(124, 45, 18, 0.06)', border: 'var(--color-burgundy)', text: 'var(--color-burgundy)' },
    ghost:{ bg: 'transparent', border: 'transparent', text: 'var(--ink-muted)' },
  }
  const v = variants[variant]
  return (
    <span
      className={`inline-flex items-center px-2 py-[3px] text-[10px] tracking-[0.14em] uppercase ${className}`}
      style={{
        background: v.bg,
        border: `1px solid ${v.border}`,
        color: v.text,
        fontFamily: 'var(--font-jetbrains)',
        fontWeight: 600,
        borderRadius: '3px',
      }}
    >
      {children}
    </span>
  )
}

/* ─── ProgressBar ────────────────────────────────────────────────────────── */

export function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="h-[5px] rounded-full overflow-hidden" style={{ background: 'var(--color-cream-2)' }}>
      <div
        className="h-full rounded-full transition-all duration-1000"
        style={{ width: `${pct}%`, background: 'var(--color-terra-500)' }}
      />
    </div>
  )
}

/* ─── Typography ─────────────────────────────────────────────────────────── */

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`eyebrow ${className}`}>{children}</div>
}

export function PageTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={`font-display text-[42px] md:text-[60px] font-medium leading-[1.02] tracking-[-0.02em] ${className}`}
      style={{ color: 'var(--ink-1)', fontFamily: 'var(--font-fraunces)' }}
    >
      {children}
    </h1>
  )
}

export function SectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={`font-display text-[26px] md:text-[34px] font-medium leading-tight tracking-[-0.01em] ${className}`}
      style={{ color: 'var(--ink-1)', fontFamily: 'var(--font-fraunces)' }}
    >
      {children}
    </h2>
  )
}

export function DataLabel({ children }: { children: ReactNode }) {
  return <span className="label-mono">{children}</span>
}

export function DataValue({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={className} style={{ fontFamily: 'var(--font-inter)', color: 'var(--ink-1)', fontWeight: 500 }}>
      {children}
    </span>
  )
}

/* ─── Container ──────────────────────────────────────────────────────────── */

export function Container({
  children,
  className = '',
  size = 'default',
}: {
  children: ReactNode
  className?: string
  size?: 'default' | 'narrow' | 'wide'
}) {
  const sizes = {
    narrow: 'max-w-2xl',
    default: 'max-w-6xl',
    wide: 'max-w-[1280px]',
  }
  return <div className={`mx-auto ${sizes[size]} px-6 md:px-8 ${className}`}>{children}</div>
}

/* ─── Divider ────────────────────────────────────────────────────────────── */

export function Rule({ className = '' }: { className?: string }) {
  return <div className={`h-px ${className}`} style={{ background: 'var(--border-soft)' }} />
}

/* ─── Decorative — handwritten note ──────────────────────────────────────── */

export function Stamp({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`stamp text-[20px] md:text-[24px] ${className}`} style={{ fontFamily: 'var(--font-caveat)' }}>
      {children}
    </span>
  )
}

export function StampCircle({ children }: { children: ReactNode }) {
  return <div className="stamp-circular">{children}</div>
}
