import type { KpiCardData } from '@/types'

type KpiCardProps = KpiCardData & {
  className?: string
}

export function KpiCard({ label, value, trend, trendUp, icon, className }: KpiCardProps) {
  return (
    <article className={`bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex items-center justify-between gap-3 ${className ?? ''}`}>
      <div className="flex flex-col gap-1">
        <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-headline text-headline-md text-light-on-surface tabular-nums">{value}</span>
          {trend && (
            <span className={`font-label text-label-sm tabular-nums ${trendUp ? 'text-on-success-container' : 'text-light-error'}`}>
              {trend}
            </span>
          )}
        </div>
      </div>
      {icon && (
        <div className="w-10 h-10 rounded-lg bg-mint-tint text-on-mint-tint flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{icon}</span>
        </div>
      )}
    </article>
  )
}
