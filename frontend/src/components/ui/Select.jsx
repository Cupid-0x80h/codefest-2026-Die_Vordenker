import { forwardRef } from 'react'
import { cn } from '../../lib/utils'
import { ChevronDown, Check } from 'lucide-react'

const Select = forwardRef(({ className, children, ...props }, ref) => (
  <div className={cn('relative', className)} {...props} ref={ref}>
    {children}
  </div>
))
Select.displayName = 'Select'

const SelectTrigger = forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex h-10 w-full items-center justify-between rounded-lg border border-line bg-white px-3 py-2 text-sm ring-offset-white focus:outline-none focus:ring-2 focus:ring-forest focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  >
    {children}
    <ChevronDown className="h-4 w-4 opacity-50" />
  </div>
))
SelectTrigger.displayName = 'SelectTrigger'

const SelectValue = forwardRef(({ className, children, placeholder, ...props }, ref) => (
  <span ref={ref} className={cn('flex items-center', className)} {...props}>
    {children || placeholder}
  </span>
))
SelectValue.displayName = 'SelectValue'

const SelectContent = forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-lg border border-line bg-white text-ink shadow-lg animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
      className
    )}
    {...props}
  >
    <div className="max-h-96 overflow-y-auto">{children}</div>
  </div>
))
SelectContent.displayName = 'SelectContent'

const SelectItem = forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-muted focus:text-ink data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <Check className="h-4 w-4" />
    </span>
    {children}
  </div>
))
SelectItem.displayName = 'SelectItem'

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }