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
  if (slug === undefined || slug === null) {
    return null
  }

  const encodedSlug = encodeURIComponent(slug)
  const path =
    collection === 'pages' && slug === 'home'
      ? '/'
      : `${collectionPrefixMap[collection] ?? ''}/${encodedSlug}`

  const encodedParams = new URLSearchParams({
    path,
    previewSecret: process.env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  return `/next/preview?${encodedParams.toString()}`
}
