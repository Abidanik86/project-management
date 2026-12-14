import {
  CircleDashed,
  CircleDot,
  CircleCheckBig,
  BadgeCheck,
  SignalLow,
  SignalMedium,
  SignalHigh,
  Flame,
} from 'lucide-react'
import { PRIORITY_MAP, STATUS_MAP } from '../../utils/constants'

const STATUS_ICONS = { CircleDashed, CircleDot, CircleCheckBig, BadgeCheck }
const PRIORITY_ICONS = { SignalLow, SignalMedium, SignalHigh, Flame }

export function StatusBadge({ status, size = 'sm', showDot = true }) {
  const meta = STATUS_MAP[status]
  if (!meta) return null
  const Icon = STATUS_ICONS[meta.icon] || CircleDashed
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
  const icon = size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'

  return (
    <span
      className={`chip ${pad}`}
      style={{ backgroundColor: `${meta.color}1f`, color: meta.color }}
    >
      {showDot ? (
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: meta.color }}
        />
      ) : (
        <Icon className={icon} />
      )}
      {meta.short}
    </span>
  )
}

export function PriorityBadge({ priority, size = 'sm' }) {
  const meta = PRIORITY_MAP[priority]
  if (!meta) return null
  const Icon = PRIORITY_ICONS[meta.icon] || SignalMedium
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
  const icon = size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'

  return (
    <span className={`chip ${pad} ${meta.fg}`} style={{ backgroundColor: meta.tint }}>
      <Icon className={icon} />
      {meta.name}
    </span>
  )
}

export function PriorityIcon({ priority, className = 'h-3.5 w-3.5' }) {
  const meta = PRIORITY_MAP[priority]
  if (!meta) return null
  const Icon = PRIORITY_ICONS[meta.icon] || SignalMedium
  return <Icon className={`${className} ${meta.fg}`} />
}
