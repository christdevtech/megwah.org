import React from 'react'
import { Scale, Sprout, Trees, Users } from 'lucide-react'
import type { MissionPillarsBlock as MissionPillarsBlockProps } from '@/payload-types'
import { Media } from '@/components/Media'
import { CMSLink } from '@/components/Link'
import { SectionShell } from '@/components/megwah/SectionShell'

const PILLAR_ICONS = {
  sprout: Sprout,
  users: Users,
  trees: Trees,
  scale: Scale,
}

export const MissionPillarsBlockComponent: React.FC<MissionPillarsBlockProps> = ({
  watermarkText,
  heading,
  leadParagraph,
  secondaryParagraph,
  primaryImage,
  secondaryImage,
  pillars,
}) => {
  return (
    <SectionShell theme="light">
      <div className="grid gap-12 lg:grid-cols-12 items-start">
        {/* Overlapping Photo Collage */}
        <div className="lg:col-span-5 relative">
          <div className="relative aspect-[4/5] w-4/5 overflow-hidden rounded-3xl shadow-xl ring-8 ring-earth-100 dark:ring-card bg-earth-100">
            {primaryImage && typeof primaryImage === 'object' ? (
              <Media resource={primaryImage} fill imgClassName="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-canopy-800 to-canopy-950 flex items-end p-6 text-white font-bold">
                Grassroots Restoration in Cameroon
              </div>
            )}
          </div>

          {secondaryImage && typeof secondaryImage === 'object' && (
            <div className="relative -mt-28 ml-auto w-2/3 aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl ring-8 ring-background bg-earth-100">
              <Media resource={secondaryImage} fill imgClassName="h-full w-full object-cover" />
            </div>
          )}
        </div>

        {/* Narrative & 4 Operational Pillars */}
        <div className="lg:col-span-7 space-y-8">
          <div className="relative">
            {watermarkText && (
              <span
                aria-hidden="true"
                className="pointer-events-none select-none font-black uppercase tracking-tight text-5xl md:text-7xl leading-none block -mb-5 text-canopy-800/8 dark:text-white/8"
              >
                {watermarkText}
              </span>
            )}
            <span className="inline-flex items-center gap-2 rounded-full bg-canopy-800/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400 mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              Our Context & Approach
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-canopy-950 dark:text-white">
              {heading}
            </h2>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-muted-foreground">
              {leadParagraph}
            </p>
            {secondaryParagraph && (
              <p className="mt-3 text-base leading-relaxed text-foreground font-medium">
                {secondaryParagraph}
              </p>
            )}
          </div>

          {/* 2x2 Pillars Grid */}
          <div className="grid gap-5 sm:grid-cols-2">
            {(pillars || []).map((pillar, idx) => {
              const IconComp = PILLAR_ICONS[pillar.icon || 'sprout'] || Sprout
              return (
                <div
                  key={pillar.id || idx}
                  className="group rounded-2xl border border-border bg-card p-6 shadow-xs hover:border-leaf-600/50 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400 group-hover:bg-canopy-800 group-hover:text-leaf-400 transition-colors">
                      <IconComp className="h-5 w-5" />
                    </span>
                    <h3 className="text-lg font-extrabold text-card-foreground">{pillar.title}</h3>
                  </div>
                  <div className="h-1 w-12 rounded-full bg-leaf-600 mb-3" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {pillar.description}
                  </p>
                  {pillar.enableLink && pillar.link && (
                    <div className="mt-4">
                      <CMSLink
                        {...pillar.link}
                        className="text-xs font-bold uppercase tracking-wider text-canopy-800 dark:text-leaf-400 hover:underline"
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
