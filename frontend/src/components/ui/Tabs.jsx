import { forwardRef, useState } from 'react'
import { cn } from '../../lib/utils'

const Tabs = ({ className, defaultValue, onValueChange, children, ...props }) => {
  const [value, setValue] = useState(defaultValue)

  const handleValueChange = (newValue) => {
    setValue(newValue)
    onValueChange?.(newValue)
  }

  return (
    <div className={cn('flex flex-col', className)} {...props}>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child
        return React.cloneElement(child, { value, onValueChange: handleValueChange })
      })}
    </div>
  )
}
Tabs.displayName = 'Tabs'

const TabsList = forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'inline-flex h-10 items-center justify-center rounded-lg bg-muted p-1 text-muted',
      className
    )}
    {...props}
  >
    {children}
  </div>
))
TabsList.displayName = 'TabsList'

const TabsTrigger = forwardRef(
  ({ className, value: _value, disabled, onClick, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-forest data-[state=active]:shadow-sm',
        className
      )}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
)
TabsTrigger.displayName = 'TabsTrigger'

const TabsContent = forwardRef(({ className, value: _value, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2',
      className
    )}
    {...props}
  >
    {children}
  </div>
))
TabsContent.displayName = 'TabsContent'

export { Tabs, TabsList, TabsTrigger, TabsContent }