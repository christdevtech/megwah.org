import type { Block } from 'payload'
import { iconField } from '@/fields/icon'

export const ImpactStats: Block = {
  slug: 'impactStats',
  interfaceName: 'ImpactStatsBlock',
  labels: {
    singular: 'Impact Statistics Counter',
    plural: 'Impact Statistics Counters',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Measurable Grassroots Impact',
    },
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'Our Footprint Across Cameroon',
    },
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'stats',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 12,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'value',
              type: 'number',
              required: true,
              admin: { width: '30%' },
            },
            {
              name: 'suffix',
              type: 'text',
              admin: {
                width: '20%',
                placeholder: 'e.g. +',
              },
            },
            iconField({
              defaultValue: 'trees',
              overrides: {
                admin: { width: '50%' },
              },
            }),
          ],
        },
        {
          name: 'label',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
}
