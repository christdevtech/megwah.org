import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: {
    group: 'Administration',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'brandDescription',
      type: 'textarea',
      defaultValue:
        'Empowering local communities, children, and young people across Cameroon to restore ecosystems and thrive in harmony with nature.',
    },
    {
      name: 'contactSubtitle',
      type: 'text',
      defaultValue: 'Feel free to contact and reach us!',
    },
    {
      name: 'navItems',
      type: 'array',
      label: 'Support & Quick Links',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 8,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'copyrightText',
          type: 'text',
          defaultValue: 'Meg Wah – My Earth. All rights reserved.',
          admin: { width: '50%' },
        },
        {
          name: 'creditText',
          type: 'text',
          defaultValue: 'Powered by Christdev.',
          admin: { width: '50%' },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
