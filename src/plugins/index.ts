import { azureStorage } from '@payloadcms/storage-azure'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { getServerSideURL } from '@/utilities/getURL'

const generateTitle: GenerateTitle<{ title?: string | null }> = ({ doc }) => {
  return doc?.title ? `${doc.title} | Meg Wah – My Earth` : 'Meg Wah – My Earth'
}

const generateURL: GenerateURL<{ slug?: string | null }> = ({ doc, collectionConfig }) => {
  const url = getServerSideURL()
  const slug = doc?.slug

  if (!slug || slug === 'home') return url

  switch (collectionConfig?.slug) {
    case 'posts':
      return `${url}/our-blogs/${slug}`
    case 'projects':
      return `${url}/our-projects/${slug}`
    case 'reports':
      return `${url}/reports/${slug}`
    default:
      return `${url}/${slug}`
  }
}

const azureConnectionString = process.env.AZURE_STORAGE_CONNECTION_STRING
const azureAccountBaseUrl = process.env.AZURE_STORAGE_ACCOUNT_BASEURL?.replace(/\/$/, '')

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts', 'projects', 'reports'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description:
                  'Source URL path (e.g. /agroforestry-project or /2025/08/19/happy-world-humanitarian-day).',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      admin: {
        group: 'Forms & Submissions',
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      admin: {
        group: 'Forms & Submissions',
      },
    },
  }),
  searchPlugin({
    collections: ['posts', 'projects', 'reports'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      admin: {
        group: 'Administration',
      },
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
  ...(azureConnectionString
    ? [
        azureStorage({
          collections: {
            media: azureAccountBaseUrl
              ? {
                  // Serve public media directly from Azure Blob Storage instead of proxying every image
                  // through Node.js (/api/media/file/...), eliminating @azure/storage-blob AbortError
                  // uncaughtExceptions when browsers cancel/finish image streams and cutting container CPU load.
                  disablePayloadAccessControl: true,
                }
              : true,
          },
          allowContainerCreate: process.env.AZURE_STORAGE_ALLOW_CONTAINER_CREATE === 'true',
          baseURL: azureAccountBaseUrl || '',
          connectionString: azureConnectionString,
          containerName: process.env.AZURE_STORAGE_CONTAINER_NAME || 'media',
        }),
      ]
    : []),
]
