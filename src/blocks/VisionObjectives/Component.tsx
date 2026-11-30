import React from 'react'
import { CheckCircle2, Compass, Eye, Target } from 'lucide-react'
import type { VisionObjectivesBlock as VisionObjectivesBlockProps } from '@/payload-types'
import { SectionShell } from '@/components/megwah/SectionShell'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

export const VisionObjectivesBlockComponent: React.FC<VisionObjectivesBlockProps> = ({
  introEyebrow,
  introHeading,
  introBody,
  visionTitle,
  visionText,
  missionTitle,
  missionText,
  objectives,
  whatWeDoItems,
}) => {
  return (
    <SectionShell theme="light" eyebrow={introEyebrow} heading={introHeading} subtitle={introBody}>
      {/* Vision & Mission Dual Highlight Cards */}
      <div className="grid gap-6 md:grid-cols-2 mb-14">
        <div className="rounded-2xl bg-canopy-900 text-white p-8 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf-400/20 text-leaf-400">
              <Eye className="h-5 w-5" />
            </span>
            <h3 className="text-xl font-extrabold">{visionTitle || 'Our Vision'}</h3>
          </div>
          <p className="text-base md:text-lg leading-relaxed text-white/90">{visionText}</p>
        </div>

        <div className="rounded-2xl border-2 border-canopy-800/20 bg-earth-100 dark:bg-card p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-800 text-leaf-400">
              <Compass className="h-5 w-5" />
            </span>
            <h3 className="text-xl font-extrabold text-canopy-950 dark:text-white">
              {missionTitle || 'Our Mission'}
            </h3>
          </div>
          <p className="text-base md:text-lg leading-relaxed text-foreground">{missionText}</p>
        </div>
      </div>

      {/* Objectives & What We Do */}
      <div className="grid gap-10 lg:grid-cols-12">
        {Array.isArray(objectives) && objectives.length > 0 && (
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5">
              <Target className="h-5 w-5 text-leaf-600" />
              <h3 className="text-2xl font-extrabold text-canopy-950 dark:text-white">
                Our Objectives
              </h3>
            </div>
            <ol className="space-y-4">
              {objectives.map((obj, idx) => (
                <li
                  key={obj.id || idx}
                  className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-canopy-800 text-xs font-black text-leaf-400">
                    {ROMAN[idx] || idx + 1}
                  </span>
                  <p className="text-sm md:text-base leading-relaxed text-card-foreground">
                    {obj.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {Array.isArray(whatWeDoItems) && whatWeDoItems.length > 0 && (
          <div className="lg:col-span-7 space-y-5">
            <h3 className="text-2xl font-extrabold text-canopy-950 dark:text-white">What We Do</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {whatWeDoItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5"
                >
                  <CheckCircle2 className="h-5 w-5 text-leaf-600 shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionShell>
  )
}
