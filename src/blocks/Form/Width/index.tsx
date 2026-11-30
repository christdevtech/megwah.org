import * as React from 'react'
import { cn } from '@/utilities/ui'

export const Width: React.FC<{
  children: React.ReactNode
  className?: string
  width?: number | string
}> = ({ children, className, width }) => {
  const numericWidth = typeof width === 'string' ? parseFloat(width) : width
  const isHalf = Boolean(numericWidth && numericWidth >= 45 && numericWidth <= 55)
  const isThird = Boolean(numericWidth && numericWidth >= 30 && numericWidth < 45)
  const isTwoThirds = Boolean(numericWidth && numericWidth > 55 && numericWidth <= 70)

  return (
    <div
      className={cn(
        'w-full px-2.5 box-border',
        isHalf && 'sm:w-1/2',
        isThird && 'sm:w-1/3',
        isTwoThirds && 'sm:w-2/3',
        className,
      )}
      style={
        numericWidth && !isHalf && !isThird && !isTwoThirds && numericWidth < 100
          ? { width: `${numericWidth}%`, maxWidth: `${numericWidth}%` }
          : undefined
      }
    >
      {children}
    </div>
  )
}
