import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

export const Comments: CollectionConfig = {
  slug: 'comments',
  labels: {
    singular: 'Comment',
    plural: 'Comments',
  },
  admin: {
    group: 'Content',
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'post', 'status', 'createdAt'],
    description: 'Moderated blog comments. New visitor comments require approval before appearing publicly.',
  },
  access: {
    create: anyone,
    read: ({ req: { user } }) => {
      if (user) return true
      return {
        status: {
          equals: 'approved',
        },
      }
    },
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'post',
      type: 'relationship',
      relationTo: 'posts',
      required: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'authorName',
          type: 'text',
          required: true,
          maxLength: 100,
          admin: { width: '50%' },
        },
        {
          name: 'authorEmail',
          type: 'email',
          required: true,
          access: {
            read: ({ req: { user } }) => Boolean(user),
          },
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'website',
      type: 'text',
      maxLength: 200,
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      maxLength: 3000,
      label: 'Comment',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      index: true,
      required: true,
      options: [
        { label: 'Pending Moderation', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Spam', value: 'spam' },
      ] as const,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        // Never allow unauthenticated visitors to self-approve comments
        if (operation === 'create' && !req.user) {
          return {
            ...data,
            status: 'pending',
          }
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        if (!req.context.disableRevalidate && doc.post) {
          const postId = typeof doc.post === 'object' ? doc.post.id : doc.post
          const postDoc = await req.payload.findByID({
            collection: 'posts',
            id: postId,
            depth: 0,
            select: { slug: true },
            req,
          })
          if (postDoc?.slug) {
            revalidatePath(`/our-blogs/${postDoc.slug}`)
          }
        }
        return doc
      },
    ],
  },
  timestamps: true,
}
