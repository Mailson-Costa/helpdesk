import { CircleCheck, CircleHelp, Clock2 } from 'lucide-react'
import type { TicketStatus } from '../lib/types'

export const statusConfig = {
  OPEN: { label: 'Aberto', icon: CircleHelp, className: 'bg-open-light text-open' },
  IN_PROGRESS: { label: 'Em atendimento', icon: Clock2, className: 'bg-progress-light text-progress' },
  CLOSED: { label: 'Encerrado', icon: CircleCheck, className: 'bg-closed-light text-closed' },
} as const

export function StatusBadge({ status, iconOnly = false }: { status: TicketStatus; iconOnly?: boolean }) {
  const { label, icon: Icon, className } = statusConfig[status]
  if (iconOnly) {
    return (
      <span title={label} className={`inline-flex size-7 items-center justify-center rounded-full ${className}`}>
        <Icon size={14} />
      </span>
    )
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${className}`}>
      <Icon size={14} /> {label}
    </span>
  )
}
