import { cn, statusBadgeClasses } from '@/lib/utils'
import type { StatusVariant } from '@/types'

type StatusBadgeProps = {
  label: string
  variant: StatusVariant
  className?: string
}

export function StatusBadge({ label, variant, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm',
        statusBadgeClasses(variant),
        className,
      )}
    >
      {label}
    </span>
  )
}
