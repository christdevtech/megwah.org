import type { Block } from 'payload'
import { iconField } from '@/fields/icon'

export const ActivitiesGrid: Block = {
  slug: 'activitiesGrid',
  interfaceName: 'ActivitiesGridBlock',
  labels: {
    singular: 'Core Activities Grid',
    plural: 'Core Activities Grids',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Field Action',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Core Activities',
    },
    {
      name: 'subtitle',
      type: 'textarea',
    },
    {
      name: 'activities',
      type: 'array',
      minRows: 1,
      maxRows: 12,
      required: true,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              admin: { width: '60%' },
            },
            iconField({
              defaultValue: 'sprout',
              overrides: {
                admin: { width: '40%' },
              },
            }),
          ],
        },
        {
          name: 'description',
          type: 'textarea',
        },
      ],
    },
  ],
}
