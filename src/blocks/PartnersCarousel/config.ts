import type { Block } from 'payload'

export const PartnersCarousel: Block = {
  slug: 'partnersCarousel',
  interfaceName: 'PartnersCarouselBlock',
  labels: {
    singular: 'Partners & Funders Showcase',
    plural: 'Partners & Funders Showcases',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Trusted By Global & Local Changemakers',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Our Partners',
    },
    {
      name: 'subtitle',
      type: 'textarea',
    },
  ],
}
