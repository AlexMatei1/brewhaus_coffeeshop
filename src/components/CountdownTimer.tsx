'use client'
import { useEffect, useState } from 'react'

export function CountdownTimer({ endsAt, compact }: { endsAt: Date | string; compact?: boolean }) {
  const target = typeof endsAt === 'string' ? new Date(endsAt) : endsAt
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(i)
  }, [])

  const diff = target.getTime() - now.getTime()
  if (diff <= 0) {
    return <span className="text-rose-400 text-sm font-mono uppercase tracking-widest">ENDED</span>
  }

  const d = Math.floor(diff / (1000 * 60 * 60 * 24))
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const s = Math.floor((diff % (1000 * 60)) / 1000)

  const ending = diff < 1000 * 60 * 60  // less than 1 hour
  const color = ending ? 'var(--color-amber-warn)' : 'var(--color-cyan-glow)'

  if (compact) {
    return (
      <span className="text-xs font-mono tracking-widest uppercase" style={{ color }}>
        {d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m ${s.toString().padStart(2, '0')}s`}
      </span>
    )
  }

  return (
    <div>
      <div className="text-[10px] tracking-widest uppercase mb-2" style={{ fontFamily: 'var(--font-jetbrains)', color: 'var(--color-cyan-glow)' }}>Time Remaining</div>
      <div className="grid grid-cols-4 gap-2">
        <TimeBlock value={d} label="DAYS" highlight={ending} />
        <TimeBlock value={h} label="HRS" highlight={ending} />
        <TimeBlock value={m} label="MIN" highlight={ending} />
        <TimeBlock value={s} label="SEC" highlight={ending} pulse />
      </div>
    </div>
  )
}

function TimeBlock({ value, label, highlight, pulse }: { value: number; label: string; highlight?: boolean; pulse?: boolean }) {
  return (
    <div className="text-center p-2 rounded-[2px]" style={{ background: 'var(--color-ice-1)', border: '1px solid var(--border-default)' }}>
      <div
        className={pulse ? 'pulse-glow' : ''}
        style={{ fontFamily: 'var(--font-jetbrains)', color: highlight ? 'var(--color-amber-warn)' : 'var(--color-ice-10)' }}
      >
        <div className="text-xl font-bold">{value.toString().padStart(2, '0')}</div>
        <div className="text-[8px] tracking-widest mt-0.5" style={{ color: 'var(--color-ice-6)' }}>{label}</div>
      </div>
    </div>
  )
}
