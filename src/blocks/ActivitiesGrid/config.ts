import type { Block } from 'payload'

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
            {
              name: 'icon',
              type: 'select',
              defaultValue: 'sprout',
              options: [
                { label: 'Users / Leadership', value: 'users' },
                { label: 'Trees / Tree Planting', value: 'trees' },
                { label: 'Scale / Policy Advocacy', value: 'scale' },
                { label: 'Sprout / Agroforestry', value: 'sprout' },
                { label: 'Wheat / Organic Farming', value: 'wheat' },
                { label: 'Droplets / WASH', value: 'droplets' },
                { label: 'Microscope / Research & Conservation', value: 'microscope' },
              ] as const,
              admin: { width: '40%' },
            },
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
