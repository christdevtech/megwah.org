import { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import { PayloadRequest, CollectionSlug } from 'payload'

const collectionPrefixMap: Partial<Record<string, string>> = {
  posts: '/our-blogs',
  projects: '/our-projects',
  reports: '/reports',
  pages: '',
}

type Props = {
  collection: CollectionSlug | 'projects' | 'reports'
  slug?: string | null
  req: PayloadRequest
}

export const generatePreviewPath = ({ collection, slug }: Props) => {
  const cleanSlug = typeof slug === 'string' ? slug.trim() : ''
  const prefix = collectionPrefixMap[collection] ?? ''

  let path = '/'
  if (cleanSlug) {
    const encodedSlug = encodeURIComponent(cleanSlug)
    path = collection === 'pages' && cleanSlug === 'home' ? '/' : `${prefix}/${encodedSlug}`
  } else if (prefix) {
    path = prefix
  }

  const encodedParams = new URLSearchParams({
    path,
    previewSecret: process.env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  return `/next/preview?${encodedParams.toString()}`
}
