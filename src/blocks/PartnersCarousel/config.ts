import type { Block } from 'payload'
import { colorField } from '@/fields/color'

export const PartnersCarousel: Block = {
  slug: 'partnersCarousel',
  interfaceName: 'PartnersCarouselBlock',
  labels: {
    singular: 'Partners & Funders Showcase',
    plural: 'Partners & Funders Showcases',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Trusted By Global & Local Changemakers',
    },
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Our Partners',
    },
    {
      name: 'subtitle',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'displayMode',
          type: 'select',
          label: 'Display Layout',
          defaultValue: 'slider',
          options: [
            { label: 'Slider / Carousel', value: 'slider' },
            { label: 'Responsive Grid', value: 'grid' },
          ],
          admin: {
            width: '50%',
            description: 'Choose whether to display partners as an animated slider or a static grid.',
          },
        },
        {
          name: 'gridColumns',
          type: 'select',
          label: 'Grid Columns (Desktop)',
          defaultValue: '4',
          options: [
            { label: '3 Columns', value: '3' },
            { label: '4 Columns', value: '4' },
            { label: '5 Columns', value: '5' },
          ],
          admin: {
            width: '50%',
            condition: (_, siblingData) => siblingData?.displayMode === 'grid',
          },
        },
        {
          name: 'sliderVariant',
          type: 'select',
          label: 'Slider Transition Style',
          defaultValue: 'continuous',
          options: [
            { label: 'Smooth Continuous Marquee (Infinite Scroll)', value: 'continuous' },
            { label: 'One Shift at a Time (Single Card Step)', value: 'step' },
            { label: 'Page Slide (Multi-Card Group Shift)', value: 'page' },
          ],
          admin: {
            width: '50%',
            condition: (_, siblingData) => siblingData?.displayMode !== 'grid',
          },
        },
      ],
    },
    {
      type: 'row',
      admin: {
        condition: (_, siblingData) => siblingData?.displayMode !== 'grid',
      },
      fields: [
        {
          name: 'scrollSpeed',
          type: 'select',
          label: 'Slider Speed',
          defaultValue: 'normal',
          options: [
            { label: 'Slow & Gentle', value: 'slow' },
            { label: 'Normal', value: 'normal' },
            { label: 'Fast', value: 'fast' },
          ],
          admin: { width: '34%' },
        },
        {
          name: 'scrollDirection',
          type: 'select',
          label: 'Scroll Direction',
          defaultValue: 'left',
          options: [
            { label: 'Left (←)', value: 'left' },
            { label: 'Right (→)', value: 'right' },
          ],
          admin: {
            width: '33%',
          },
        },
        {
          name: 'visibleCards',
          type: 'select',
          label: 'Visible Cards per Row (Desktop)',
          defaultValue: '4',
          options: [
            { label: '3 Cards', value: '3' },
            { label: '4 Cards', value: '4' },
            { label: '5 Cards', value: '5' },
          ],
          admin: {
            width: '33%',
          },
        },
      ],
    },
    {
      type: 'row',
      admin: {
        condition: (_, siblingData) => siblingData?.displayMode !== 'grid',
      },
      fields: [
        {
          name: 'pauseOnHover',
          type: 'checkbox',
          label: 'Pause Slider on Hover / Focus',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'showControls',
          type: 'checkbox',
          label: 'Show Navigation Controls (Arrows / Dots / Play-Pause)',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    colorField({
      name: 'cardBackgroundColor',
      label: 'Default Logo Card Background Color',
      defaultValue: '#ffffff',
      overrides: {
        admin: {
          description:
            'Default card background color for partner logos in this block (individual partners can also set their own background color).',
        },
      },
    }),
  ],
}
