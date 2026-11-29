import { money } from '@/lib/format'

/** Gráfico de área simples em SVG a partir da série diária. */
export function SalesChart({ series }: { series: { date: string; totalCents: number }[] }) {
  const W = 720, H = 220, L = 48, R = 700, T = 20, B = 190
  const max = Math.max(1, ...series.map((s) => s.totalCents))
  const x = (i: number) => (series.length < 2 ? R : L + 12 + (i * (R - L - 12)) / (series.length - 1))
  const y = (v: number) => B - (v / max) * (B - T)
  const line = series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(s.totalCents).toFixed(1)}`).join(' ')
  const step = Math.max(1, Math.ceil(series.length / 7))
  const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-52 overflow-visible" role="img" aria-label="Gráfico de vendas por dia">
      <defs>
        <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A6847" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0A6847" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke="#E2E6E3" strokeWidth="1" strokeDasharray="3 3">
        {[T, 65, 110, 155].map((v) => <line key={v} x1={L} y1={v} x2={R} y2={v} />)}
        <line x1={L} y1={B} x2={R} y2={B} strokeDasharray="0" />
      </g>
      <text x={L - 6} y={T + 4} fill="#6F7A72" fontSize="10" textAnchor="end">{money(max).replace(',00', '')}</text>
      {series.length > 0 && (
        <>
          <path d={`${line} L${x(series.length - 1)},${B} L${x(0)},${B} Z`} fill="url(#salesFill)" />
          <path d={line} fill="none" stroke="#0A6847" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {series.map((s, i) => (
            <circle key={s.date} cx={x(i)} cy={y(s.totalCents)} r="3" fill="#0A6847">
              <title>{`${fmtDay(s.date)}: ${money(s.totalCents)}`}</title>
            </circle>
          ))}
        </>
      )}
      <g fill="#6F7A72" fontFamily="Commissioner, sans-serif" fontSize="11" textAnchor="middle">
        {series.map((s, i) => (i % step === 0 || i === series.length - 1 ? <text key={s.date} x={x(i)} y="208">{fmtDay(s.date)}</text> : null))}
      </g>
    </svg>
  )
}
