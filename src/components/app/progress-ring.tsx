import { cn } from '@/lib/utils'

/**
 * Circular progress (references 08, 09). Colour comes from `currentColor` (set a text-* class);
 * the track is the same colour at low opacity. `value` is clamped to 0–100.
 */
export function ProgressRing({
  value,
  size = 48,
  stroke = 4,
  label,
  className,
}: {
  value: number
  size?: number
  stroke?: number
  /** Text in the middle; defaults to "NN%". Pass null for none. */
  label?: string | null
  className?: string
}) {
  const pct = Math.max(0, Math.min(100, value))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(pct)}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
        />
      </svg>
      {label !== null && (
        <span className="absolute text-[0.7rem] font-bold" style={{ fontSize: Math.max(10, size * 0.24) }}>
          {label ?? `${Math.round(pct)}%`}
        </span>
      )}
    </span>
  )
}
