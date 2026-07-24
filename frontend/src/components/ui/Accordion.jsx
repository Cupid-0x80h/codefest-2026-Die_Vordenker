import { forwardRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { ChevronDown } from 'lucide-react'

const Accordion = ({ className, type = 'single', collapsible = true, defaultValue, onValueChange, children, ...props }) => {
  const [value, setValue] = useState(defaultValue)

  const handleValueChange = (itemValue) => {
    if (type === 'single') {
      if (collapsible && value === itemValue) {
        setValue('')
      } else {
        setValue(itemValue)
      }
    }
    onValueChange?.(itemValue)
  }

  return (
    <div className={cn('w-full', className)} {...props}>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child
        return React.cloneElement(child, {
          value: child.props.value,
          isOpen: type === 'single' ? value === child.props.value : child.props.value.includes(value),
          onValueChange: handleValueChange,
        })
      })}
    </div>
  )
}
Accordion.displayName = 'Accordion'

const AccordionItem = forwardRef(({ className, value, isOpen, onValueChange, children, ...props }, ref) => {
  return (
    <div ref={ref} className={cn('border border-line rounded-lg', className)} {...props}>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child
        if (child.type === AccordionTrigger) {
          return React.cloneElement(child, { onClick: () => onValueChange(value), isOpen })
        }
        if (child.type === AccordionContent) {
          return React.cloneElement(child, { isOpen })
        }
        return child
      })}
    </div>
  )
})
AccordionItem.displayName = 'AccordionItem'

const AccordionTrigger = forwardRef(({ className, children, onClick, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180',
      className
    )}
    onClick={onClick}
    {...props}
  >
    {children}
    <ChevronDown className="h-4 w-4 transition-transform duration-200" />
  </button>
))
AccordionTrigger.displayName = 'AccordionTrigger'

const AccordionContent = forwardRef(({ className, children, isOpen, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'overflow-hidden text-sm transition-all duration-300 data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down',
      !isOpen && 'h-0',
      className
    )}
    {...props}
  >
    <div className="pb-4 pt-0">{children}</div>
  </div>
))
AccordionContent.displayName = 'AccordionContent'

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }