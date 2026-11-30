import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

export const ProjectPillars: CollectionConfig = {
  slug: 'project-pillars',
  labels: {
    singular: 'Project Pillar',
    plural: 'Project Pillars',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    description: true,
    icon: true,
    sortOrder: true,
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'sortOrder'],
  },
  defaultSort: 'sortOrder',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'icon',
      type: 'select',
      defaultValue: 'sprout',
      options: [
        { label: 'Sprout / Eco-School', value: 'sprout' },
        { label: 'Users / Youth Leadership', value: 'users' },
        { label: 'Trees / Community Intervention', value: 'trees' },
        { label: 'Scale / Policy Advocacy', value: 'scale' },
        { label: 'Globe / Conservation', value: 'globe' },
        { label: 'Droplets / Water & WASH', value: 'droplets' },
      ],
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    slugField({
      position: undefined,
    }),
  ],
}
