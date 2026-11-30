import type { CollectionConfig } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

export const FundingNeeds: CollectionConfig = {
  slug: 'funding-needs',
  labels: {
    singular: 'Funding Need',
    plural: 'Funding Needs',
  },
  admin: {
    group: 'Organization',
    useAsTitle: 'title',
    defaultColumns: ['title', 'targetAmountUSD', 'status', 'sortOrder'],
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
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'targetAmountUSD',
          type: 'number',
          required: true,
          min: 0,
          label: 'Target Goal (USD)',
          admin: { width: '33%' },
        },
        {
          name: 'raisedAmountUSD',
          type: 'number',
          defaultValue: 0,
          min: 0,
          label: 'Raised So Far (USD)',
          admin: { width: '33%' },
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'active',
          options: [
            { label: 'Active Appeal', value: 'active' },
            { label: 'Funded / Completed', value: 'funded' },
            { label: 'Archived', value: 'archived' },
          ] as const,
          required: true,
          admin: { width: '34%' },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaLabel',
          type: 'text',
          defaultValue: 'Support This Initiative',
          admin: { width: '60%' },
        },
        {
          name: 'sortOrder',
          type: 'number',
          defaultValue: 0,
          admin: { width: '40%' },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) {
          revalidateTag('funding-needs', 'max')
          revalidatePath('/partner-with-us')
        }
        return doc
      },
    ],
    afterDelete: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) {
          revalidateTag('funding-needs', 'max')
          revalidatePath('/partner-with-us')
        }
        return doc
      },
    ],
  },
}
