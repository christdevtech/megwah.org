import type { Block } from 'payload'

export const VolunteerDonateSplit: Block = {
  slug: 'volunteerDonateSplit',
  interfaceName: 'VolunteerDonateSplitBlock',
  labels: {
    singular: 'Volunteer Form & Donation Split',
    plural: 'Volunteer Form & Donation Splits',
  },
  fields: [
    {
      name: 'sectionHeading',
      type: 'text',
      defaultValue: 'Become a Volunteer or Make a Donation',
    },
    {
      name: 'volunteerHeading',
      type: 'text',
      defaultValue: 'Volunteer With Us',
    },
    {
      name: 'volunteerIntro',
      type: 'textarea',
      defaultValue:
        'Join over 60 local and international volunteers contributing skills in agroforestry, environmental education, GIS mapping, and community outreach.',
    },
    {
      name: 'volunteerForm',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
    },
    {
      name: 'donateHeading',
      type: 'text',
      defaultValue: 'Make a Donation',
    },
    {
      name: 'donateIntro',
      type: 'textarea',
      defaultValue:
        'Donate securely online via our US 501(c)(3) fiscal sponsor Omprakash (tax-deductible in the US & UK Gift Aid eligible) or via direct bank wire transfer.',
    },
  ],
}
