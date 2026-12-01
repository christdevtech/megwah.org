import type { Block } from 'payload'

export const AccreditationVideo: Block = {
  slug: 'accreditationVideo',
  interfaceName: 'AccreditationVideoBlock',
  labels: {
    singular: 'Accreditation & Video Intro',
    plural: 'Accreditation & Video Intros',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'UN Accredited Environmental Organization',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Learning To Build a Better World Together',
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'highlights',
      type: 'array',
      maxRows: 4,
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'youtubeVideoId',
          type: 'text',
          required: true,
          defaultValue: 'LqduBTdtKII',
          label: 'YouTube Video ID',
          admin: { width: '40%' },
        },
        {
          name: 'videoTitle',
          type: 'text',
          defaultValue: 'Ako Peter – Meg Wah, Cameroon',
          admin: { width: '60%' },
        },
      ],
    },
    {
      name: 'videoThumbnail',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'enableStickyMiniPlayer',
      type: 'checkbox',
      defaultValue: true,
      label: 'Allow Floating Corner Mini-Player While Scrolling',
    },
  ],
}
