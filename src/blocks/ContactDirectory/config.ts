import type { Block } from 'payload'

export const ContactDirectory: Block = {
  slug: 'contactDirectory',
  interfaceName: 'ContactDirectoryBlock',
  labels: {
    singular: 'Contact Directory, Form & Map',
    plural: 'Contact Directories',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Contact Us',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Feel Free to Reach Us!',
    },
    {
      name: 'intro',
      type: 'textarea',
      defaultValue:
        'Have questions about our projects, partnerships, volunteering, or policy advocacy in Cameroon? Reach out directly to our Buea headquarters.',
    },
    {
      name: 'contactForm',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
    },
    {
      name: 'showMap',
      type: 'checkbox',
      defaultValue: true,
      label: 'Display Embedded Google Map (configured in Site Settings)',
    },
  ],
}
