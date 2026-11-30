import type { Block } from 'payload'

export const VisionObjectives: Block = {
  slug: 'visionObjectives',
  interfaceName: 'VisionObjectivesBlock',
  labels: {
    singular: 'Vision, Mission & Objectives',
    plural: 'Vision, Mission & Objectives Blocks',
  },
  fields: [
    {
      name: 'introEyebrow',
      type: 'text',
      defaultValue: 'Introduction',
    },
    {
      name: 'introHeading',
      type: 'text',
      required: true,
      defaultValue: 'Why Our Mission Is Crucial',
    },
    {
      name: 'introBody',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'visionTitle',
          type: 'text',
          defaultValue: 'Our Vision',
          admin: { width: '35%' },
        },
        {
          name: 'visionText',
          type: 'textarea',
          required: true,
          admin: { width: '65%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'missionTitle',
          type: 'text',
          defaultValue: 'Our Mission',
          admin: { width: '35%' },
        },
        {
          name: 'missionText',
          type: 'textarea',
          required: true,
          admin: { width: '65%' },
        },
      ],
    },
    {
      name: 'objectives',
      type: 'array',
      labels: {
        singular: 'Objective',
        plural: 'Strategic Objectives',
      },
      fields: [
        {
          name: 'text',
          type: 'textarea',
          required: true,
        },
      ],
    },
    {
      name: 'whatWeDoItems',
      type: 'array',
      labels: {
        singular: 'Focus Area',
        plural: 'What We Do Items',
      },
      fields: [
        {
          name: 'text',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
}
