import React from 'react'
import { cn } from '@/utilities/ui'

export interface SectionShellProps {
  id?: string
  theme?: 'light' | 'earth' | 'canopy'
  eyebrow?: string | null
  watermark?: string | null
  heading?: string | null
  subtitle?: string | null
  align?: 'left' | 'center'
  className?: string
  children: React.ReactNode
}

export const SectionShell: React.FC<SectionShellProps> = ({
  id,
  theme = 'light',
  eyebrow,
  watermark,
  heading,
  subtitle,
  align = 'left',
  className,
  children,
}) => {
  const isCanopy = theme === 'canopy'

  return (
    <section
      id={id}
      className={cn(
        'relative overflow-hidden py-16 md:py-24',
        theme === 'light' && 'bg-background text-foreground',
        theme === 'earth' && 'bg-earth-100/80 dark:bg-card/60 text-foreground',
        isCanopy && 'bg-canopy-900 text-white',
        className,
      )}
    >
      <div className="container relative z-10">
        {(eyebrow || heading || subtitle) && (
          <div
            className={cn(
              'relative mb-12 max-w-3xl',
              align === 'center' && 'mx-auto text-center',
            )}
          >
            {watermark && (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none select-none font-black uppercase tracking-tight text-5xl md:text-7xl leading-none block -mb-5 md:-mb-7',
                  isCanopy ? 'text-white/8' : 'text-canopy-800/8 dark:text-white/8',
                )}
              >
                {watermark}
              </span>
            )}
            {eyebrow && (
              <span
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] mb-3',
                  isCanopy
                    ? 'bg-leaf-400/15 text-leaf-400 ring-1 ring-leaf-400/30'
                    : 'bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400',
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {eyebrow}
              </span>
            )}
            {heading && (
              <h2
                className={cn(
                  'text-3xl md:text-4xl font-extrabold tracking-tight leading-tight',
                  isCanopy ? 'text-white' : 'text-canopy-950 dark:text-white',
                )}
              >
                {heading}
              </h2>
            )}
            {subtitle && (
              <p
                className={cn(
                  'mt-4 text-base md:text-lg leading-relaxed',
                  isCanopy ? 'text-white/80' : 'text-muted-foreground',
                )}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
