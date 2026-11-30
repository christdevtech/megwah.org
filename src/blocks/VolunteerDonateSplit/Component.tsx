import React from 'react'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'
import { HandHeart, Sparkles } from 'lucide-react'

import type { VolunteerDonateSplitBlock as VolunteerDonateSplitBlockProps } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { SectionShell } from '@/components/megwah/SectionShell'
import { DonationExperience } from '@/components/megwah/DonationExperience'
import { FormBlock } from '@/blocks/Form/Component'

export const VolunteerDonateSplitBlockComponent: React.FC<
  VolunteerDonateSplitBlockProps
> = async ({
  sectionHeading,
  volunteerHeading,
  volunteerIntro,
  volunteerForm,
  donateHeading,
  donateIntro,
}) => {
  const siteSettings = await getCachedGlobal('site-settings', 1)()
  const populatedForm =
    typeof volunteerForm === 'object' && volunteerForm ? (volunteerForm as unknown as FormType) : null

  return (
    <SectionShell
      id="donate-section"
      theme="earth"
      eyebrow="Take Action Today"
      heading={sectionHeading || 'Become a Volunteer or Make a Donation'}
    >
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Volunteer Column */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="text-2xl font-extrabold text-card-foreground">
              {volunteerHeading || 'Volunteer'}
            </h3>
          </div>
          {volunteerIntro && (
            <p className="text-sm leading-relaxed text-muted-foreground mb-6">{volunteerIntro}</p>
          )}
          {populatedForm ? (
            <FormBlock embedded enableIntro={false} form={populatedForm} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Connect with our volunteer coordinator at{' '}
              <a
                href={`mailto:${siteSettings?.email || 'info@megwah.org'}`}
                className="font-semibold text-canopy-800 underline"
              >
                {siteSettings?.email || 'info@megwah.org'}
              </a>
              .
            </p>
          )}
        </div>

        {/* Donate Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf-400/25 text-canopy-900 dark:text-leaf-400">
                <HandHeart className="h-5 w-5" />
              </span>
              <h3 className="text-2xl font-extrabold text-card-foreground">
                {donateHeading || 'Make a Donation'}
              </h3>
            </div>
            {donateIntro && (
              <p className="text-sm leading-relaxed text-muted-foreground">{donateIntro}</p>
            )}
          </div>

          <DonationExperience siteSettings={siteSettings} showBankDetails compact />
        </div>
      </div>
    </SectionShell>
  )
}
