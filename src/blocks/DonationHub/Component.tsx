import React from 'react'
import type { DonationHubBlock as DonationHubBlockProps } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { SectionShell } from '@/components/megwah/SectionShell'
import { DonationExperience } from '@/components/megwah/DonationExperience'

export const DonationHubBlockComponent: React.FC<DonationHubBlockProps> = async ({
  eyebrow,
  heading,
  description,
  showBankDetails = true,
}) => {
  const siteSettings = await getCachedGlobal('site-settings', 1)()

  return (
    <SectionShell
      id="donate-section"
      theme="earth"
      eyebrow={eyebrow}
      heading={heading}
      subtitle={description}
    >
      <DonationExperience siteSettings={siteSettings} showBankDetails={Boolean(showBankDetails)} />
    </SectionShell>
  )
}
