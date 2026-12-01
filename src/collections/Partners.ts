import type { CollectionConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { colorField } from '@/fields/color'

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: {
    singular: 'Partner / Funder',
    plural: 'Partners & Funders',
  },
  admin: {
    group: 'Organization',
    useAsTitle: 'name',
    defaultColumns: ['name', 'websiteUrl', 'featuredOnHome', 'sortOrder'],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  defaultSort: 'sortOrder',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    colorField({
      name: 'logoBackgroundColor',
      label: 'Logo Card Background Color',
      defaultValue: '#ffffff',
      overrides: {
        admin: {
          description:
            'Choose a background color for this partner’s logo card (defaults to Pure White; use a dark shade for white transparent logos).',
        },
      },
    }),
    {
      name: 'websiteUrl',
      type: 'text',
      label: 'Website URL',
      admin: {
        placeholder: 'https://example.org',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'featuredOnHome',
          type: 'checkbox',
          defaultValue: true,
          label: 'Display in Home Partner Carousel',
          admin: { width: '50%' },
        },
        {
          name: 'sortOrder',
          type: 'number',
          defaultValue: 0,
          admin: { width: '50%' },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) {
          revalidateTag('partners', 'max')
          revalidatePath('/')
        }
        return doc
      },
    ],
    afterDelete: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) {
          revalidateTag('partners', 'max')
          revalidatePath('/')
        }
        return doc
      },
    ],
  },
}
