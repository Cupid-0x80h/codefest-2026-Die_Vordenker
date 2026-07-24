import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

const Button = forwardRef(({ className, variant = 'default', size = 'default', asChild = false, ...props }, ref) => {
  const Comp = asChild ? 'span' : 'button'
  const variants = {
    default: 'bg-forest text-white hover:bg-forest/90',
    destructive: 'bg-red-600 text-white hover:bg-red-600/90',
    outline: 'border border-line bg-white hover:bg-muted',
    secondary: 'bg-muted text-ink hover:bg-muted/80',
    ghost: 'hover:bg-muted hover:text-ink',
    link: 'text-forest underline-offset-4 hover:underline',
  }
  const sizes = {
    default: 'h-10 px-4 py-2',
    sm: 'h-9 rounded-md px-3',
    lg: 'h-11 rounded-md px-8',
    icon: 'h-10 w-10',
  }

  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = 'Button'

export { Button }