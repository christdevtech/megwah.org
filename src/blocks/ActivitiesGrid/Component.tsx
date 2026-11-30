import React from 'react'
import type { ActivitiesGridBlock as ActivitiesGridBlockProps } from '@/payload-types'
import { SectionShell } from '@/components/megwah/SectionShell'
import { MegwahIcon } from '@/components/megwah/icons/MegwahIcon'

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
        {(activities || []).map((act, idx) => (
          <div
            key={act.id || idx}
            className="rounded-2xl border border-border bg-card p-6 text-left shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-canopy-800 text-leaf-400 mb-4">
              <MegwahIcon name={act.icon} fallback="sprout" className="h-6 w-6" />
            </span>
            <h3 className="text-lg font-extrabold text-card-foreground">{act.title}</h3>
            {act.description && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {act.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </SectionShell>
  )
}
