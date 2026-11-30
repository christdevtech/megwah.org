import React from 'react'
import type { Page } from '@/payload-types'
import { Media } from '@/components/Media'
import { CMSLink } from '@/components/Link'

export const PageBannerHero: React.FC<Page['hero']> = ({
  eyebrow,
  heading,
  subheading,
  media,
  links,
}) => {
  return (
    <section className="relative overflow-hidden bg-canopy-950 text-white py-20 md:py-28">
      {media && typeof media === 'object' && (
        <div className="absolute inset-0 z-0">
          <Media
            resource={media}
            fill
            priority
            imgClassName="h-full w-full object-cover opacity-40"
          />
        </div>
      )}
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-canopy-950 via-canopy-950/85 to-canopy-900/60" />

      <div className="container relative z-10">
        <div className="max-w-3xl">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-leaf-400 ring-1 ring-leaf-400/30 mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" />
              {eyebrow}
            </span>
          )}

          {heading && (
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
              {heading}
            </h1>
          )}

          {subheading && (
            <p className="mt-4 text-base md:text-lg text-white/80 leading-relaxed max-w-2xl">
              {subheading}
            </p>
          )}

          {Array.isArray(links) && links.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-3">
              {links.map(({ link }, i) => {
                const isOutline = link?.appearance === 'outline'
                return (
                  <CMSLink
                    key={i}
                    {...link}
                    appearance={link?.appearance || 'default'}
                    size="lg"
                    className={
                      isOutline
                        ? 'rounded-full font-extrabold px-7 border-2 border-white/80 bg-white/10 text-white hover:bg-white hover:text-canopy-950 dark:border-leaf-400/75 dark:bg-canopy-900/60 dark:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950'
                        : 'rounded-full font-extrabold px-7 bg-leaf-400 text-canopy-950 hover:bg-leaf-500 dark:bg-leaf-400 dark:text-canopy-950 dark:hover:bg-leaf-500 shadow-md'
                    }
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
