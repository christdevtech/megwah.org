'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Apple, Award, Heart, Leaf, MapPin, Trees, Users } from 'lucide-react'
import type { ImpactStatsBlock as ImpactStatsBlockProps } from '@/payload-types'
import { Media } from '@/components/Media'

const STAT_ICONS = {
  trees: Trees,
  leaf: Leaf,
  mapPin: MapPin,
  users: Users,
  award: Award,
  heart: Heart,
  apple: Apple,
}

const AnimatedNumber: React.FC<{ target: number; suffix?: string | null; active: boolean }> = ({
  target,
  suffix,
  active,
}) => {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!active) return
    const duration = 1400
    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(target * eased))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [active, target])

  return (
    <span>
      { (active ? display : target).toLocaleString('en-US') }
      {suffix || ''}
    </span>
  )
}

export const ImpactStatsBlockComponent: React.FC<ImpactStatsBlockProps> = ({
  eyebrow,
  heading,
  backgroundImage,
  stats,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-canopy-950 text-white py-20 md:py-28"
    >
      {backgroundImage && typeof backgroundImage === 'object' && (
        <div className="absolute inset-0 z-0">
          <Media
            resource={backgroundImage}
            fill
            imgClassName="h-full w-full object-cover opacity-20"
          />
        </div>
      )}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-canopy-950/90 via-canopy-900/85 to-canopy-950/95" />

      <div className="container relative z-10">
        <div className="mx-auto max-w-3xl text-center mb-14">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-leaf-400 ring-1 ring-leaf-400/30 mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" />
              {eyebrow}
            </span>
          )}
          {heading && (
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              {heading}
            </h2>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(stats || []).map((stat, idx) => {
            const IconComp = STAT_ICONS[stat.icon || 'trees'] || Trees
            return (
              <div
                key={stat.id || idx}
                className="rounded-2xl border border-white/12 bg-white/5 backdrop-blur-xs p-6 flex flex-col justify-between hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf-400/20 text-leaf-400">
                    <IconComp className="h-5 w-5" />
                  </span>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl font-black tracking-tight text-leaf-400">
                    <AnimatedNumber target={stat.value} suffix={stat.suffix} active={inView} />
                  </div>
                  <p className="mt-2 text-sm leading-snug text-white/85 font-medium">
                    {stat.label}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
