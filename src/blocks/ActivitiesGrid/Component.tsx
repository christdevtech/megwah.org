import React from 'react'
import { Droplets, Microscope, Scale, Sprout, Trees, Users, Wheat } from 'lucide-react'
import type { ActivitiesGridBlock as ActivitiesGridBlockProps } from '@/payload-types'
import { SectionShell } from '@/components/megwah/SectionShell'

const ICONS = {
  users: Users,
  trees: Trees,
  scale: Scale,
  sprout: Sprout,
  wheat: Wheat,
  droplets: Droplets,
  microscope: Microscope,
}

export const ActivitiesGridBlockComponent: React.FC<ActivitiesGridBlockProps> = ({
  eyebrow,
  heading,
  subtitle,
  activities,
}) => {
  return (
    <SectionShell
      theme="earth"
      align="center"
      eyebrow={eyebrow}
      heading={heading}
      subtitle={subtitle}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(activities || []).map((act, idx) => {
          const IconComp = ICONS[act.icon || 'sprout'] || Sprout
          return (
            <div
              key={act.id || idx}
              className="rounded-2xl border border-border bg-card p-6 text-left shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-canopy-800 text-leaf-400 mb-4">
                <IconComp className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-extrabold text-card-foreground">{act.title}</h3>
              {act.description && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {act.description}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </SectionShell>
  )
}
