'use client'

import React, { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Page } from '@/payload-types'
import { Media } from '@/components/Media'
import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

export const HeroCarousel: React.FC<Page['hero']> = ({ slides }) => {
  const validSlides = slides || []
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (validSlides.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % validSlides.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [validSlides.length])

  if (!validSlides.length) return null

  return (
    <section className="relative min-h-[560px] md:min-h-[680px] w-full overflow-hidden bg-canopy-950 text-white flex items-center">
      {validSlides.map((slide, idx) => (
        <div
          key={slide.id || idx}
          aria-hidden={idx !== activeIndex}
          className={cn(
            'absolute inset-0 transition-opacity duration-1000',
            idx === activeIndex ? 'opacity-100 z-0' : 'opacity-0 -z-10',
          )}
        >
          {slide.image && typeof slide.image === 'object' && (
            <Media
              resource={slide.image}
              fill
              priority={idx === 0}
              imgClassName="h-full w-full object-cover scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-canopy-950/90 via-canopy-950/70 to-canopy-950/35" />
        </div>
      ))}

      <div className="container relative z-10 py-20 md:py-28">
        {/* CSS Grid overlay locks the hero height to the tallest slide across all viewports (zero layout shift) */}
        <div className="grid max-w-3xl">
          {validSlides.map((slide, idx) => {
            const isActive = idx === activeIndex
            const HeadingTag = isActive ? 'h1' : 'p'

            return (
              <div
                key={slide.id || idx}
                aria-hidden={!isActive}
                inert={!isActive || undefined}
                className={cn(
                  'col-start-1 row-start-1 flex flex-col justify-center transition-opacity duration-700',
                  isActive
                    ? 'opacity-100 visible z-10 pointer-events-auto'
                    : 'opacity-0 invisible z-0 pointer-events-none select-none',
                )}
              >
                {slide.eyebrow && (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-leaf-400/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-leaf-400 ring-1 ring-leaf-400/35 mb-5">
                    <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" />
                    {slide.eyebrow}
                  </span>
                )}

                <HeadingTag className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                  {slide.title}
                </HeadingTag>

                {slide.subtitle && (
                  <p className="mt-5 text-base sm:text-lg md:text-xl text-white/85 leading-relaxed max-w-2xl">
                    {slide.subtitle}
                  </p>
                )}

                {slide.link && (
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <CMSLink
                      {...slide.link}
                      appearance={slide.link.appearance || 'default'}
                      size="lg"
                      className="rounded-full bg-leaf-400 hover:bg-leaf-500 text-canopy-950 dark:bg-leaf-400 dark:hover:bg-leaf-500 dark:text-canopy-950 font-extrabold px-7 shadow-lg"
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {validSlides.length > 1 && (
          <div className="mt-12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
              {validSlides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  type="button"
                  role="tab"
                  aria-label={`Show slide ${idx + 1}`}
                  aria-selected={idx === activeIndex}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'h-2.5 rounded-full transition-all cursor-pointer',
                    idx === activeIndex ? 'w-9 bg-leaf-400' : 'w-2.5 bg-white/40 hover:bg-white/70',
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + validSlides.length) % validSlides.length)
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-canopy-950/50 text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setActiveIndex((prev) => (prev + 1) % validSlides.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-canopy-950/50 text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
