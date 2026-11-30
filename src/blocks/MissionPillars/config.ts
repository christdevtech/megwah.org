import type { Block } from 'payload'
import { link } from '@/fields/link'

export const MissionPillars: Block = {
  slug: 'missionPillars',
  interfaceName: 'MissionPillarsBlock',
  labels: {
    singular: 'Background & Operational Pillars',
    plural: 'Background & Operational Pillars',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'watermarkText',
          type: 'text',
          defaultValue: 'Background',
          admin: { width: '40%' },
        },
        {
          name: 'heading',
          type: 'text',
          required: true,
          defaultValue: 'Meg Wah Background',
          admin: { width: '60%' },
        },
      ],
    },
    {
      name: 'leadParagraph',
      type: 'textarea',
      required: true,
    },
    {
      name: 'secondaryParagraph',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'primaryImage',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
        {
          name: 'secondaryImage',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'pillars',
      type: 'array',
      minRows: 1,
      maxRows: 6,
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
                { label: 'Sprout / Eco-School', value: 'sprout' },
                { label: 'Users / Youth Leadership', value: 'users' },
                { label: 'Trees / Community Intervention', value: 'trees' },
                { label: 'Scale / Policy Advocacy', value: 'scale' },
              ] as const,
              admin: { width: '40%' },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
        },
        {
          name: 'enableLink',
          type: 'checkbox',
          defaultValue: false,
        },
        link({
          appearances: false,
          overrides: {
            admin: {
              condition: (_, siblingData) => Boolean(siblingData?.enableLink),
            },
          },
        }),
      ],
    },
  ],
}
