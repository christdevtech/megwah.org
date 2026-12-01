import type { Block } from 'payload'
import { link } from '@/fields/link'

export const FundingNeedsBlock: Block = {
  slug: 'fundingNeedsBlock',
  interfaceName: 'FundingNeedsBlockProps',
  labels: {
    singular: 'Funding Needs & Ambassador Banner',
    plural: 'Funding Needs & Ambassador Banners',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Partner With Us',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Urgent Priority Needs',
    },
    {
      name: 'intro',
      type: 'textarea',
    },
    {
      name: 'showAmbassadorBanner',
      type: 'checkbox',
      defaultValue: true,
      label: 'Display "Become a Meg Wah Ambassador" Callout Banner',
    },
    {
      name: 'ambassadorHeading',
      type: 'text',
      defaultValue: 'Become a Meg Wah Ambassador',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.showAmbassadorBanner),
      },
    },
    {
      name: 'ambassadorDescription',
      type: 'textarea',
      defaultValue:
        'Represent Meg Wah in your community, university, or country to mobilize resources, awareness, and global solidarity for grassroots conservation in Cameroon.',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.showAmbassadorBanner),
      },
    },
    link({
      appearances: ['default', 'outline'],
      overrides: {
        name: 'ambassadorLink',
        admin: {
          condition: (_, siblingData) => Boolean(siblingData?.showAmbassadorBanner),
        },
      },
    }),
  ],
}
