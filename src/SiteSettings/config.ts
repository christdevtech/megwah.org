import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { revalidateSiteSettings } from './hooks/revalidateSiteSettings'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Administration',
    description:
      'Single source of truth for MegWah identity, contact details, social links, Omprakash donation embed, and Cameroon bank wire details.',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand & Accreditations',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'siteName',
                  type: 'text',
                  defaultValue: 'MegWah',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'tagline',
                  type: 'text',
                  defaultValue: 'My Earth',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { width: '50%' },
                },
                {
                  name: 'favicon',
                  type: 'upload',
                  relationTo: 'media',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'visionStatement',
              type: 'textarea',
              defaultValue:
                'We want to see a Cameroon and a world where humans live and thrive in harmony with nature.',
            },
            {
              name: 'missionStatement',
              type: 'textarea',
              defaultValue:
                'To empower and enable local communities, children and young people to take care of our natural environment through endeavors such as engagement, policy changes and restoration activities.',
            },
            {
              name: 'accreditationBadgeText',
              type: 'textarea',
              defaultValue:
                'Accredited by the United Nations Environment Programme (UNEP) and holding Special Consultative Status with the UN Economic and Social Council (ECOSOC).',
            },
          ],
        },
        {
          label: 'Contact & Locations',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryPhone',
                  type: 'text',
                  defaultValue: '+237 675 970 806',
                  admin: { width: '33%' },
                },
                {
                  name: 'secondaryPhone',
                  type: 'text',
                  defaultValue: '+237 680 528 108',
                  admin: { width: '33%' },
                },
                {
                  name: 'whatsappNumber',
                  type: 'text',
                  defaultValue: '237680528108',
                  label: 'WhatsApp Number (digits only)',
                  admin: { width: '34%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  defaultValue: 'info@megwah.org',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'cityLabel',
                  type: 'text',
                  defaultValue: 'Molyko, Buea',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'headquartersAddress',
              type: 'text',
              defaultValue: 'Kawah Street, Bomaka – Buea, South West Region, Cameroon',
            },
            {
              name: 'googleMapsEmbedUrl',
              type: 'text',
              defaultValue:
                'https://www.google.com/maps/embed?origin=mfe&pb=!1m4!2m1!1sSosoloso,+molyko,+Buea!5e0!6i12',
            },
            {
              name: 'socialLinks',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'WhatsApp', value: 'whatsapp' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'LinkedIn', value: 'linkedin' },
                        { label: 'X / Twitter', value: 'x' },
                      ] as const,
                      admin: { width: '35%' },
                    },
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      admin: { width: '30%' },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      required: true,
                      admin: { width: '35%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Donations & Bank Wire',
          fields: [
            {
              name: 'omprakashEmbedUrl',
              type: 'text',
              defaultValue: 'https://www.omprakash.org/global/meg-wah/donate/embed',
              required: true,
            },
            {
              name: 'fiscalSponsorNote',
              type: 'textarea',
              defaultValue:
                'MegWah is fiscally sponsored in the United States by Omprakash, a registered 501(c)(3) nonprofit organization. Online donations are tax-deductible in the US (with UK Gift Aid also supported).',
            },
            {
              name: 'bankTransfer',
              type: 'group',
              label: 'Direct Bank / Wire Transfer Details (Cameroon)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'accountName',
                      type: 'text',
                      defaultValue: 'MEG WAH',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'accountNumber',
                      type: 'text',
                      defaultValue: '0220882629880201',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'bankNameAndBranch',
                      type: 'text',
                      defaultValue: 'Ecobank, Buea branch',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'bankAddress',
                      type: 'text',
                      defaultValue: 'Chief Street, Bomaka-Buea, Cameroon',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'iban',
                      type: 'text',
                      defaultValue: 'CM2110029260220882988020171',
                      label: 'IBAN Code',
                      admin: { width: '60%' },
                    },
                    {
                      name: 'swiftCode',
                      type: 'text',
                      defaultValue: 'ECOCCMCX',
                      label: 'SWIFT / BIC Code',
                      admin: { width: '40%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Floating Action Bar',
          fields: [
            {
              name: 'enableFloatingWhatsapp',
              type: 'checkbox',
              defaultValue: true,
              label: 'Show Floating Quick-Chat WhatsApp Button',
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
}
