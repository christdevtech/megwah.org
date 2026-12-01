'use client'

import React, { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Play, ShieldCheck, X } from 'lucide-react'
import type { AccreditationVideoBlock as AccreditationVideoBlockProps } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

export const AccreditationVideoBlockComponent: React.FC<AccreditationVideoBlockProps> = ({
  eyebrow,
  heading,
  description,
  highlights,
  youtubeVideoId = 'LqduBTdtKII',
  videoTitle = 'Ako Peter – Meg Wah, Cameroon',
  videoThumbnail,
  enableStickyMiniPlayer = true,
}) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isOutOfView, setIsOutOfView] = useState(false)
  const [dismissedMini, setDismissedMini] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isPlaying || !enableStickyMiniPlayer || dismissedMini) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOutOfView(!entry.isIntersecting)
      },
      { threshold: 0.2 },
    )

    if (wrapperRef.current) {
      observer.observe(wrapperRef.current)
    }
    return () => observer.disconnect()
  }, [isPlaying, enableStickyMiniPlayer, dismissedMini])

  const isFloating = isPlaying && Boolean(enableStickyMiniPlayer) && !dismissedMini && isOutOfView

  const customThumb =
    typeof videoThumbnail === 'object' && videoThumbnail?.url
      ? getMediaUrl(videoThumbnail.url, videoThumbnail.updatedAt)
      : `https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg`

  return (
    <section className="relative bg-canopy-900 text-white py-16 md:py-24 overflow-hidden">
      <div className="container grid gap-10 lg:grid-cols-12 items-center">
        {/* Left: Accreditation & Intro */}
        <div className="lg:col-span-6 space-y-6">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-leaf-400 ring-1 ring-leaf-400/30">
              <ShieldCheck className="h-4 w-4" />
              {eyebrow}
            </span>
          )}

          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-white">
            {heading}
          </h2>

          <p className="text-base md:text-lg text-white/85 leading-relaxed">{description}</p>

          {Array.isArray(highlights) && highlights.length > 0 && (
            <ul className="space-y-2.5 pt-2">
              {highlights.map((item, idx) => (
                <li key={item.id || idx} className="flex items-center gap-2.5 text-sm font-semibold text-leaf-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="text-white/95">{item.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: Video Player with Sticky Mini-Player capability */}
        <div ref={wrapperRef} className="lg:col-span-6">
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-canopy-950 shadow-2xl ring-1 ring-white/15">
            {!isPlaying ? (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`Play video: ${videoTitle}`}
                className="group relative h-full w-full block cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={customThumb}
                  alt={videoTitle || 'Meg Wah Documentary'}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/80 via-canopy-950/20 to-transparent" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <span className="flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-full bg-leaf-500 text-canopy-950 shadow-xl ring-8 ring-leaf-400/25 transition-transform duration-300 group-hover:scale-110">
                    <Play className="h-7 w-7 md:h-8 md:w-8 fill-current ml-1" />
                  </span>
                  <span className="text-xs md:text-sm font-bold tracking-wide text-white bg-canopy-950/70 px-4 py-1.5 rounded-full backdrop-blur-xs">
                    {videoTitle}
                  </span>
                </div>
              </button>
            ) : (
              <div
                className={cn(
                  isFloating
                    ? 'fixed bottom-20 right-5 z-50 w-80 aspect-video rounded-xl overflow-hidden shadow-2xl ring-2 ring-leaf-400 bg-black'
                    : 'h-full w-full',
                )}
              >
                {isFloating && (
                  <button
                    type="button"
                    aria-label="Dock video player"
                    onClick={() => {
                      setDismissedMini(true)
                      setIsOutOfView(false)
                    }}
                    className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId}?autoplay=1&rel=0`}
                  title={videoTitle || 'Meg Wah Video'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
