import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

const Badge = forwardRef(({ className, variant = 'default', ...props }, ref) => {
  const variants = {
    default: 'border-transparent bg-forest text-white hover:bg-forest/80',
    secondary: 'border-transparent bg-muted text-ink hover:bg-muted/80',
    destructive: 'border-transparent bg-red-600 text-white hover:bg-red-600/80',
    outline: 'text-ink',
    success: 'border-transparent bg-green-600 text-white hover:bg-green-600/80',
  }

  return (
    <div
      ref={ref}
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  )
})
Badge.displayName = 'Badge'

export { Badge }