import type { Block } from 'payload'

export const DonationHub: Block = {
  slug: 'donationHub',
  interfaceName: 'DonationHubBlock',
  labels: {
    singular: 'Donation Hub (Omprakash + Bank Wire)',
    plural: 'Donation Hubs',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Give Directly to Grassroots Impact',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Support Meg Wah (My Earth)',
    },
    {
      name: 'description',
      type: 'textarea',
      defaultValue:
        'Every contribution funds community-led reforestation, clean water access, youth environmental leadership, and biodiversity protection in Cameroon.',
    },
    {
      name: 'showBankDetails',
      type: 'checkbox',
      defaultValue: true,
      label: 'Include Cameroon Direct Bank / Wire Transfer Details (from Site Settings)',
    },
  ],
}
