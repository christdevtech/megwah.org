import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { adminOnly } from '../../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: authenticated,
    create: authenticated,
    delete: adminOnly,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'email', 'roles'],
    group: 'Administration',
    useAsTitle: 'name',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'roleTitle',
      type: 'text',
      label: 'Organization Title / Role',
      admin: {
        placeholder: 'e.g. Founder & Executive Director',
      },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'bio',
      type: 'textarea',
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ] as const,
      defaultValue: ['editor'],
      required: true,
      saveToJWT: true,
      access: {
        update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
      },
      hooks: {
        beforeChange: [
          async ({ req, operation, value }) => {
            if (operation === 'create') {
              const existingUsers = await req.payload.count({
                collection: 'users',
                req,
              })
              if (existingUsers.totalDocs === 0) {
                return ['admin']
              }
            }
            return value
          },
        ],
      },
    },
  ],
  timestamps: true,
}
