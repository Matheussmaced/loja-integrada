import type { StatusVariant } from '@/types'

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function statusBadgeClasses(variant: StatusVariant): string {
  const map: Record<StatusVariant, string> = {
    success: 'bg-success-container text-on-success-container',
    warning: 'bg-warning-container text-on-warning-container',
    error: 'bg-light-error-container text-light-on-error-container',
    info: 'bg-info-container text-on-info-container',
    neutral: 'bg-light-surface-container text-light-on-surface-variant',
  }
  return map[variant]
}
