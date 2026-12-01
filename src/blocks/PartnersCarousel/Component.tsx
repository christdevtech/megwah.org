import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Partner, PartnersCarouselBlock as PartnersCarouselBlockProps } from '@/payload-types'
import { SectionShell } from '@/components/megwah/SectionShell'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { MEGWAH_PARTNERS } from '@/endpoints/seed/megwahData'
import { PartnersDisplayClient } from './PartnersDisplay.client'

export const PartnersCarouselBlockComponent: React.FC<PartnersCarouselBlockProps> = async ({
  eyebrow,
  heading,
  subtitle,
  displayMode,
  gridColumns,
  sliderVariant,
  scrollSpeed,
  scrollDirection,
  visibleCards,
  pauseOnHover,
  showControls,
  cardBackgroundColor,
}) => {
  let partners: Partner[] = []
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'partners',
      where: { featuredOnHome: { equals: true } },
      sort: 'sortOrder',
      limit: 24,
      depth: 1,
    })
    partners = res.docs
  } catch {
    partners = []
  }

  const defaultBg = cardBackgroundColor || '#ffffff'

  const items =
    partners.length > 0
      ? partners.map((p) => ({
          name: p.name,
          href: p.websiteUrl || '#',
          logoSrc:
            typeof p.logo === 'object' && p.logo?.url
              ? getMediaUrl(p.logo.url, p.logo.updatedAt)
              : null,
          backgroundColor: p.logoBackgroundColor || defaultBg,
        }))
      : MEGWAH_PARTNERS.map((p) => ({
          name: p.name,
          href: p.websiteUrl,
          logoSrc: p.logoUrl,
          backgroundColor: defaultBg,
        }))

  return (
    <SectionShell
      theme="earth"
      align="center"
      eyebrow={eyebrow}
      heading={heading}
      subtitle={subtitle}
    >
      <PartnersDisplayClient
        items={items}
        displayMode={displayMode}
        gridColumns={gridColumns}
        sliderVariant={sliderVariant}
        scrollSpeed={scrollSpeed}
        scrollDirection={scrollDirection}
        visibleCards={visibleCards}
        pauseOnHover={pauseOnHover}
        showControls={showControls}
      />
    </SectionShell>
  )
}
