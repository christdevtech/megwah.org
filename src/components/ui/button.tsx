'use client'

import { cn } from '@/utilities/ui'
import { Slot } from '@radix-ui/react-slot'
import { type VariantProps, cva } from 'class-variance-authority'
import * as React from 'react'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 ring-ring/10 dark:ring-ring/20 dark:outline-ring/40 outline-ring/50 focus-visible:ring-4 focus-visible:outline-1 aria-invalid:focus-visible:ring-0 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          'bg-canopy-800 text-white shadow-sm hover:bg-canopy-900 dark:bg-leaf-400 dark:text-canopy-950 dark:hover:bg-leaf-500',
        destructive:
          'bg-red-600 text-white shadow-xs hover:bg-red-700 dark:bg-red-500 dark:text-white dark:hover:bg-red-600',
        outline:
          'border-2 border-canopy-800/35 bg-background text-foreground shadow-xs hover:bg-canopy-800 hover:text-white hover:border-canopy-800 dark:border-leaf-400/60 dark:bg-canopy-900/70 dark:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 dark:hover:border-leaf-400',
        secondary:
          'bg-earth-200 text-canopy-950 shadow-xs hover:bg-earth-100 dark:bg-canopy-800 dark:text-white dark:hover:bg-canopy-700',
        ghost:
          'text-foreground hover:bg-earth-100 hover:text-canopy-900 dark:text-white dark:hover:bg-canopy-800 dark:hover:text-leaf-400',
        link: 'text-canopy-800 dark:text-leaf-400 underline-offset-4 hover:underline',
      },
      size: {
        clear: '',
        default: 'h-10 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-9 rounded-md px-3 has-[>svg]:px-2.5',
        lg: 'h-11 rounded-md px-8 has-[>svg]:px-4',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button: React.FC<ButtonProps> = ({ asChild = false, className, size, variant, ...props }) => {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
