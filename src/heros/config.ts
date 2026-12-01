import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { link } from '@/fields/link'
import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'pageBanner',
      label: 'Hero Style',
      options: [
        {
          label: 'None',
          value: 'none',
        },
        {
          label: 'Home Hero Carousel (Multi-Slide)',
          value: 'carousel',
        },
        {
          label: 'Page Banner (Inner Pages)',
          value: 'pageBanner',
        },
        {
          label: 'High Impact',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
      ] as const,
      required: true,
    },
    {
      name: 'eyebrow',
      type: 'text',
      admin: {
        condition: (_, { type } = {}) => ['pageBanner', 'highImpact', 'lowImpact'].includes(type),
        placeholder: 'e.g. Meg Wah — My Earth',
      },
    },
    {
      name: 'heading',
      type: 'text',
      admin: {
        condition: (_, { type } = {}) => type === 'pageBanner',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      admin: {
        condition: (_, { type } = {}) => type === 'pageBanner',
      },
    },
    {
      name: 'slides',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      admin: {
        condition: (_, { type } = {}) => type === 'carousel',
        initCollapsed: true,
      },
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          admin: {
            placeholder: "e.g. MEGWAH'S ECO-CAMP",
          },
        },
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'subtitle',
          type: 'textarea',
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        link({
          appearances: ['default', 'outline'],
        }),
      ],
    },
    {
      name: 'richText',
      type: 'richText',
      admin: {
        condition: (_, { type } = {}) =>
          ['highImpact', 'mediumImpact', 'lowImpact'].includes(type),
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    linkGroup({
      overrides: {
        maxRows: 2,
        admin: {
          condition: (_, { type } = {}) =>
            ['pageBanner', 'highImpact', 'mediumImpact', 'lowImpact'].includes(type),
        },
      },
    }),
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) =>
          ['pageBanner', 'highImpact', 'mediumImpact'].includes(type),
      },
      relationTo: 'media',
    },
  ],
  label: false,
}
