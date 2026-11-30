import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { AccreditationVideoBlockComponent } from '@/blocks/AccreditationVideo/Component'
import { ActivitiesGridBlockComponent } from '@/blocks/ActivitiesGrid/Component'
import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContactDirectoryBlockComponent } from '@/blocks/ContactDirectory/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { DonationHubBlockComponent } from '@/blocks/DonationHub/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { FundingNeedsBlockComponent } from '@/blocks/FundingNeedsBlock/Component'
import { ImpactStatsBlockComponent } from '@/blocks/ImpactStats/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { MissionPillarsBlockComponent } from '@/blocks/MissionPillars/Component'
import { PartnersCarouselBlockComponent } from '@/blocks/PartnersCarousel/Component'
import { VisionObjectivesBlockComponent } from '@/blocks/VisionObjectives/Component'
import { VolunteerDonateSplitBlockComponent } from '@/blocks/VolunteerDonateSplit/Component'

const blockComponents = {
  accreditationVideo: AccreditationVideoBlockComponent,
  activitiesGrid: ActivitiesGridBlockComponent,
  archive: ArchiveBlock,
  contactDirectory: ContactDirectoryBlockComponent,
  content: ContentBlock,
  cta: CallToActionBlock,
  donationHub: DonationHubBlockComponent,
  formBlock: FormBlock,
  fundingNeedsBlock: FundingNeedsBlockComponent,
  impactStats: ImpactStatsBlockComponent,
  mediaBlock: MediaBlock,
  missionPillars: MissionPillarsBlockComponent,
  partnersCarousel: PartnersCarouselBlockComponent,
  visionObjectives: VisionObjectivesBlockComponent,
  volunteerDonateSplit: VolunteerDonateSplitBlockComponent,
}

const LEGACY_PADDED_BLOCKS = new Set(['content', 'cta', 'mediaBlock'])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              const needsLegacyMargin = LEGACY_PADDED_BLOCKS.has(blockType)
              return (
                <div className={needsLegacyMargin ? 'my-16' : undefined} key={index}>
                  {/* @ts-expect-error dynamic block union props */}
                  <Block {...block} disableInnerContainer />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
