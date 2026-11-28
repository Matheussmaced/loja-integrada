export type ClassNameProps = {
  className?: string
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

export type ButtonSize = 'sm' | 'md' | 'lg'

export type NavItem = {
  href: string
  label: string
  icon: string
  badge?: number
}

export type StatusVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral'

export type KpiCardData = {
  label: string
  value: string
  trend?: string
  trendUp?: boolean
  icon?: string
}

export type TableColumn<T> = {
  key: keyof T
  header: string
  align?: 'left' | 'right' | 'center'
  render?: (value: T[keyof T], row: T) => React.ReactNode
}
