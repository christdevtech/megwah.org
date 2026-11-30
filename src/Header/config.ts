import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    group: 'Administration',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'showTopBar',
      type: 'checkbox',
      defaultValue: true,
      label: 'Display Top Contact & Social Utility Bar',
    },
    {
      name: 'navItems',
      type: 'array',
      maxRows: 10,
      fields: [
        link({
          appearances: false,
        }),
        {
          name: 'dropdownSource',
          type: 'select',
          defaultValue: 'none',
          label: 'Dropdown Menu Source',
          options: [
            { label: 'No Dropdown', value: 'none' },
            { label: 'Auto-populate Published Projects', value: 'projects' },
            { label: 'Auto-populate Published Reports', value: 'reports' },
            { label: 'Custom Sub-links', value: 'custom' },
          ] as const,
        },
        {
          name: 'subLinks',
          type: 'array',
          admin: {
            condition: (_, siblingData) => siblingData?.dropdownSource === 'custom',
          },
          fields: [
            link({
              appearances: false,
            }),
          ],
        },
      ],
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
    link({
      appearances: false,
      overrides: {
        name: 'ctaButton',
        label: 'Primary Header CTA Button (e.g. DONATE NOW)',
      },
    }),
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
