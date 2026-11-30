import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Banner } from '../../blocks/Banner/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateProject, revalidateProjectDelete } from './hooks/revalidateProject'

export const PROJECT_PILLARS = [
  { label: 'Eco-School', value: 'eco-school' },
  { label: 'Youth Leadership Training', value: 'youth-leadership' },
  { label: 'Community Intervention', value: 'community-intervention' },
  { label: 'Policy Advocacy', value: 'policy-advocacy' },
] as const

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: {
    singular: 'Project',
    plural: 'Projects',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    pillar: true,
    summary: true,
    location: true,
    featuredImage: true,
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'pillar', 'location', 'showInNav', 'updatedAt'],
    listSearchableFields: ['title', 'slug', 'location', 'summary'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug as string,
          collection: 'projects',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'projects',
        req,
      }),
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
      type: 'tabs',
      tabs: [
        {
          label: 'Overview & Narrative',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'pillar',
                  type: 'select',
                  required: true,
                  index: true,
                  options: [...PROJECT_PILLARS],
                  admin: { width: '34%' },
                },
                {
                  name: 'location',
                  type: 'text',
                  admin: {
                    width: '33%',
                    placeholder: 'e.g. Buea, South West Region, Cameroon',
                  },
                },
                {
                  name: 'beneficiaries',
                  type: 'text',
                  admin: {
                    width: '33%',
                    placeholder: 'e.g. Children & youth aged 5–35',
                  },
                },
              ],
            },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              admin: {
                description: 'Concise summary displayed on project cards and search results.',
              },
            },
            {
              name: 'featuredImage',
              type: 'upload',
              relationTo: 'media',
              required: true,
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  BlocksFeature({ blocks: [Banner, MediaBlock] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                  HorizontalRuleFeature(),
                ],
              }),
            },
          ],
        },
        {
          label: 'Galleries & Partners',
          fields: [
            {
              name: 'galleryAlbums',
              type: 'relationship',
              relationTo: 'gallery-albums',
              hasMany: true,
              admin: {
                description:
                  'Select one or more Gallery Albums to render filterable album tabs on this project page.',
              },
            },
            {
              name: 'additionalImages',
              type: 'array',
              labels: {
                singular: 'Project Photo',
                plural: 'Additional Project Photos',
              },
              fields: [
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
                      name: 'albumTag',
                      type: 'text',
                      label: 'Optional Tab Label',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'caption',
                      type: 'text',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'partners',
              type: 'relationship',
              relationTo: 'partners',
              hasMany: true,
              label: 'Supporting Partners & Funders',
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'showInNav',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show in Header Projects Dropdown',
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: 'Featured Project',
      admin: { position: 'sidebar' },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { position: 'sidebar' },
    },
    {
      name: 'legacySlug',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    slugField(),
  ],
  hooks: {
    beforeChange: [populatePublishedAt],
    afterChange: [revalidateProject],
    afterDelete: [revalidateProjectDelete],
  },
  versions: {
    drafts: {
      autosave: { interval: 100 },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
