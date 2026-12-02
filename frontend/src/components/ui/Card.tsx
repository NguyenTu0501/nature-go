import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const PADDING_MAP = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
}

export function Card({
  children,
  hoverable = false,
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-2xl bg-white border border-slate-200/80 shadow-xs',
        hoverable
          ? 'transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-200'
          : '',
        PADDING_MAP[padding],
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
