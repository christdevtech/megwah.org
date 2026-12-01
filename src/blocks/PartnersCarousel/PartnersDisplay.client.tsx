'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play } from 'lucide-react'
import { isDarkColor } from '@/fields/color/presets'
import { cn } from '@/utilities/ui'

export interface PartnerItem {
  name: string
  href: string
  logoSrc: string | null
  backgroundColor?: string | null
}

export interface PartnersDisplayProps {
  items: PartnerItem[]
  displayMode?: 'slider' | 'grid' | null
  gridColumns?: '3' | '4' | '5' | null
  sliderVariant?: 'continuous' | 'step' | 'page' | null
  scrollSpeed?: 'slow' | 'normal' | 'fast' | null
  scrollDirection?: 'left' | 'right' | null
  visibleCards?: '3' | '4' | '5' | null
  pauseOnHover?: boolean | null
  showControls?: boolean | null
}

const PartnerCard: React.FC<{ partner: PartnerItem; className?: string }> = ({
  partner,
  className,
}) => {
  const bgHex = partner.backgroundColor || '#ffffff'
  const darkSurface = isDarkColor(bgHex)

  return (
    <a
      href={partner.href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ backgroundColor: bgHex }}
      className={cn(
        'group relative flex flex-col items-center justify-center rounded-2xl border p-6 h-36 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all',
        darkSurface
          ? 'border-white/15 hover:border-leaf-400/70'
          : 'border-border hover:border-leaf-600/50',
        className,
      )}
    >
      {partner.logoSrc ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={partner.logoSrc}
          alt={partner.name}
          loading="lazy"
          className="max-h-16 max-w-[170px] object-contain transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <span
          className={cn(
            'text-center text-sm font-bold',
            darkSurface ? 'text-white' : 'text-canopy-900',
          )}
        >
          {partner.name}
        </span>
      )}
      <span
        className={cn(
          'mt-2.5 text-[11px] font-semibold inline-flex items-center gap-1 text-center line-clamp-1 transition-colors',
          darkSurface
            ? 'text-white/80 group-hover:text-leaf-400'
            : 'text-canopy-900/70 group-hover:text-canopy-900',
        )}
      >
        {partner.name}
        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
      </span>
    </a>
  )
}

export const PartnersDisplayClient: React.FC<PartnersDisplayProps> = ({
  items,
  displayMode = 'slider',
  gridColumns = '4',
  sliderVariant = 'continuous',
  scrollSpeed = 'normal',
  scrollDirection = 'left',
  visibleCards = '4',
  pauseOnHover = true,
  showControls = true,
}) => {
  const mode = displayMode || 'slider'
  const variant = sliderVariant || 'continuous'
  const speed = scrollSpeed || 'normal'
  const direction = scrollDirection || 'left'
  const cardsPerViewDesktop = Number(visibleCards || 4)
  const shouldPauseOnHover = pauseOnHover !== false
  const controlsEnabled = showControls !== false

  const [isHovered, setIsHovered] = useState(false)
  const [isManuallyPaused, setIsManuallyPaused] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [responsivePerView, setResponsivePerView] = useState(cardsPerViewDesktop)
  const touchStartX = useRef<number | null>(null)

  useEffect(() => {
    const updatePerView = () => {
      const w = window.innerWidth
      if (w < 640) setResponsivePerView(1)
      else if (w < 1024) setResponsivePerView(2)
      else if (w < 1280) setResponsivePerView(Math.min(3, cardsPerViewDesktop))
      else setResponsivePerView(cardsPerViewDesktop)
    }
    updatePerView()
    window.addEventListener('resize', updatePerView)
    return () => window.removeEventListener('resize', updatePerView)
  }, [cardsPerViewDesktop])

  const stepIncrement = variant === 'page' ? responsivePerView : 1
  const totalStops = useMemo(() => {
    if (items.length <= responsivePerView) return 1
    if (variant === 'page') {
      return Math.ceil(items.length / responsivePerView)
    }
    return items.length
  }, [items.length, responsivePerView, variant])

  // Wrap items for seamless single-step or page carousel
  const extendedItems = useMemo(() => {
    if (items.length === 0) return []
    return [...items, ...items]
  }, [items])

  const handleNext = useCallback(() => {
    if (items.length === 0) return
    setCurrentIndex((prev) => {
      if (variant === 'page') {
        return (prev + 1) % totalStops
      }
      return (prev + 1) % items.length
    })
  }, [items.length, totalStops, variant])

  const handlePrev = useCallback(() => {
    if (items.length === 0) return
    setCurrentIndex((prev) => {
      if (variant === 'page') {
        return (prev - 1 + totalStops) % totalStops
      }
      return (prev - 1 + items.length) % items.length
    })
  }, [items.length, totalStops, variant])

  // Auto-advance for step & page slider variants
  useEffect(() => {
    if (mode !== 'slider' || variant === 'continuous') return
    if (isManuallyPaused || (shouldPauseOnHover && isHovered)) return
    if (items.length <= 1) return

    const intervalMs = speed === 'slow' ? 5000 : speed === 'fast' ? 2200 : 3400
    const timer = setInterval(() => {
      if (direction === 'right') {
        handlePrev()
      } else {
        handleNext()
      }
    }, intervalMs)

    return () => clearInterval(timer)
  }, [
    direction,
    handleNext,
    handlePrev,
    isHovered,
    isManuallyPaused,
    items.length,
    mode,
    shouldPauseOnHover,
    speed,
    variant,
  ])

  if (!items.length) return null

  // 1. Static Responsive Grid Mode
  if (mode === 'grid') {
    const gridColClass =
      gridColumns === '3'
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : gridColumns === '5'
          ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'

    return (
      <div className={cn('grid gap-5', gridColClass)}>
        {items.map((partner, idx) => (
          <PartnerCard key={`${partner.name}-${idx}`} partner={partner} />
        ))}
      </div>
    )
  }

  // 2. Smooth Continuous Marquee Slider Mode
  if (variant === 'continuous') {
    const durationSec = speed === 'slow' ? 46 : speed === 'fast' ? 18 : 30
    const isPaused = isManuallyPaused || (shouldPauseOnHover && isHovered)

    return (
      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <style>{`
          @keyframes megwah-marquee-left {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          @keyframes megwah-marquee-right {
            0% { transform: translate3d(-50%, 0, 0); }
            100% { transform: translate3d(0, 0, 0); }
          }
        `}</style>

        <div className="relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div
            className="flex w-max gap-5"
            style={{
              animationName:
                direction === 'right' ? 'megwah-marquee-right' : 'megwah-marquee-left',
              animationDuration: `${durationSec}s`,
              animationTimingFunction: 'linear',
              animationIterationCount: 'infinite',
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {extendedItems.map((partner, idx) => (
              <div
                key={`${partner.name}-${idx}`}
                className="w-60 sm:w-64 md:w-72 shrink-0"
              >
                <PartnerCard partner={partner} />
              </div>
            ))}
          </div>
        </div>

        {controlsEnabled && (
          <div className="mt-5 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setIsManuallyPaused((p) => !p)}
              aria-label={isManuallyPaused ? 'Resume partner carousel' : 'Pause partner carousel'}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors cursor-pointer"
            >
              {isManuallyPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Resume Scroll
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause Scroll
                </>
              )}
            </button>
          </div>
        )}
      </div>
    )
  }

  // 3. Step-by-Step (One Card at a Time) OR Page Slide Mode
  const activeCardOffset =
    variant === 'page' ? currentIndex * responsivePerView : currentIndex
  const cardWidthPercent = 100 / responsivePerView
  const translatePercent = -(activeCardOffset * cardWidthPercent)

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return
        const deltaX = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current
        if (Math.abs(deltaX) > 40) {
          if (deltaX < 0) handleNext()
          else handlePrev()
        }
        touchStartX.current = null
      }}
    >
      <div className="overflow-hidden py-2 -mx-2.5">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{
            transform: `translate3d(${translatePercent}%, 0, 0)`,
          }}
        >
          {extendedItems.map((partner, idx) => (
            <div
              key={`${partner.name}-${idx}`}
              className="px-2.5 shrink-0 box-border"
              style={{ width: `${cardWidthPercent}%` }}
            >
              <PartnerCard partner={partner} />
            </div>
          ))}
        </div>
      </div>

      {controlsEnabled && items.length > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          {/* Pagination Dots */}
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label={`Partner slides (${stepIncrement === 1 ? 'one shift at a time' : 'page shift'})`}
          >
            {Array.from({ length: totalStops }).map((_, idx) => {
              const isActive = currentIndex === idx
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-label={`Go to partner slide ${idx + 1}`}
                  aria-selected={isActive}
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    'h-2.5 rounded-full transition-all cursor-pointer',
                    isActive
                      ? 'w-8 bg-canopy-800 dark:bg-leaf-400'
                      : 'w-2.5 bg-canopy-800/25 hover:bg-canopy-800/50 dark:bg-white/25 dark:hover:bg-white/50',
                  )}
                />
              )
            })}
          </div>

          {/* Prev / Play-Pause / Next Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous partner"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsManuallyPaused((p) => !p)}
              aria-label={isManuallyPaused ? 'Resume auto-slide' : 'Pause auto-slide'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors cursor-pointer"
            >
              {isManuallyPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next partner"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
