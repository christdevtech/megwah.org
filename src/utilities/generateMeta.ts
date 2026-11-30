import type { Metadata } from 'next'

import type { Config, Media, Page, Post, Project, Report } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const toAbsoluteUrl = (pathOrUrl: string, serverUrl: string) => {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return `${serverUrl}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()
  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image && image.url) {
    const ogUrl = image.sizes?.og?.url
    url = ogUrl ? toAbsoluteUrl(ogUrl, serverUrl) : toAbsoluteUrl(image.url, serverUrl)
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | Partial<Project> | Partial<Report> | null
}): Promise<Metadata> => {
  const { doc } = args

  const fallbackMedia =
    doc?.meta?.image ||
    ('featuredImage' in (doc || {}) ? (doc as Partial<Project>)?.featuredImage : null) ||
    ('heroImage' in (doc || {}) ? (doc as Partial<Post>)?.heroImage : null) ||
    ('coverImage' in (doc || {}) ? (doc as Partial<Report>)?.coverImage : null)

  const ogImage = getImageURL(fallbackMedia)

  const rawTitle = doc?.meta?.title || doc?.title
  const title = rawTitle
    ? rawTitle.includes('MegWah')
      ? rawTitle
      : `${rawTitle} | MegWah – My Earth`
    : 'MegWah – My Earth'

  const description =
    doc?.meta?.description ||
    ('summary' in (doc || {}) ? (doc as Partial<Project>)?.summary : undefined) ||
    ('excerpt' in (doc || {}) ? (doc as Partial<Post>)?.excerpt : undefined) ||
    undefined

  return {
    description,
    openGraph: mergeOpenGraph({
      description: description || '',
      images: ogImage ? [{ url: ogImage }] : undefined,
      title,
      url: Array.isArray(doc?.slug) ? doc.slug.join('/') : doc?.slug ? `/${doc.slug}` : '/',
    }),
    title,
  }
}
