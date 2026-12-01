import type { Metadata } from 'next'
import { headers } from 'next/headers'

import type { Config, Media, Page, Post, Project, Report } from '../payload-types'
import { getCachedGlobal } from './getGlobals'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const resolveActiveOrigin = async (): Promise<string> => {
  try {
    const h = await headers()
    const host = h.get('x-forwarded-host') || h.get('host')
    if (host) {
      const proto = h.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https')
      return `${proto}://${host}`
    }
  } catch {
    // Static generation fallback when request headers are unavailable
  }
  return getServerSideURL()
}

const toAbsoluteUrl = (pathOrUrl: string, origin: string): string => {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return `${origin}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

interface ResolvedOgImage {
  url: string
  width?: number
  height?: number
  alt?: string
  type?: string
}

const getImageData = (
  image: Media | Config['db']['defaultIDType'] | null | undefined,
  origin: string,
  fallbackAlt: string,
): ResolvedOgImage => {
  const azureBaseUrl = process.env.AZURE_STORAGE_ACCOUNT_BASEURL?.replace(/\/$/, '')
  const azureContainer = process.env.AZURE_STORAGE_CONTAINER_NAME || 'media'

  if (image && typeof image === 'object' && 'url' in image && image.url) {
    // Prefer the 1200x630 OG crop or medium size so WhatsApp & Telegram (<300-600KB preference) load fast
    const ogSize = image.sizes?.og?.url ? image.sizes.og : null
    const mediumSize = image.sizes?.medium?.url ? image.sizes.medium : null
    const smallSize = image.sizes?.small?.url ? image.sizes.small : null
    const chosen = ogSize || mediumSize || smallSize || image
    const chosenFilename = chosen.filename || image.filename
    const chosenUrl = chosen.url || image.url

    // If Azure Blob Storage is configured, also support direct public blob URL or active origin URL
    const finalUrl =
      azureBaseUrl && chosenFilename
        ? `${azureBaseUrl}/${azureContainer}/${encodeURIComponent(chosenFilename)}`
        : toAbsoluteUrl(chosenUrl, origin)

    return {
      url: finalUrl,
      width: chosen.width || image.width || 1200,
      height: chosen.height || image.height || 630,
      alt: image.alt || fallbackAlt,
      type: chosen.mimeType || image.mimeType || undefined,
    }
  }

  return {
    url: `${origin}/api/favicon`,
    width: 512,
    height: 512,
    alt: fallbackAlt,
  }
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | Partial<Project> | Partial<Report> | null
  collectionSlug?: 'pages' | 'posts' | 'projects' | 'reports'
}): Promise<Metadata> => {
  const { doc, collectionSlug } = args
  const [origin, siteSettings] = await Promise.all([
    resolveActiveOrigin(),
    getCachedGlobal('site-settings', 1)(),
  ])

  const pageHeroMedia =
    doc && 'hero' in doc && doc.hero
      ? doc.hero.media || doc.hero.slides?.[0]?.image || null
      : null

  const fallbackMedia =
    doc?.meta?.image ||
    (doc && 'featuredImage' in doc ? (doc as Partial<Project>).featuredImage : null) ||
    (doc && 'heroImage' in doc ? (doc as Partial<Post>).heroImage : null) ||
    (doc && 'coverImage' in doc ? (doc as Partial<Report>).coverImage : null) ||
    pageHeroMedia ||
    (siteSettings?.logo && typeof siteSettings.logo === 'object' ? siteSettings.logo : null) ||
    (siteSettings?.favicon && typeof siteSettings.favicon === 'object'
      ? siteSettings.favicon
      : null)

  const normalizeOrgName = (str?: string | null) => str?.replace(/Meg\s*Wah/gi, 'Meg Wah')
  const rawTitle = normalizeOrgName(doc?.meta?.title || doc?.title)
  const siteName = normalizeOrgName(siteSettings?.siteName) || 'Meg Wah – My Earth'
  const title = rawTitle
    ? rawTitle.toLowerCase().includes('megwah') || rawTitle.toLowerCase().includes('meg wah')
      ? rawTitle
      : `${rawTitle} | ${siteName}`
    : `${siteName} | Grassroots Conservation in Cameroon`

  const pageHeroDescription =
    doc && 'hero' in doc && doc.hero
      ? doc.hero.subheading || doc.hero.slides?.[0]?.subtitle || undefined
      : undefined

  const rawDescription =
    doc?.meta?.description ||
    (doc && 'summary' in doc ? (doc as Partial<Project>).summary : undefined) ||
    (doc && 'excerpt' in doc ? (doc as Partial<Post>).excerpt : undefined) ||
    pageHeroDescription ||
    siteSettings?.missionStatement ||
    'Meg Wah (My Earth) is a UNEP-accredited and UN ECOSOC consultative environmental organization in Buea, Cameroon empowering communities, children, and young people.'
  const description = normalizeOrgName(rawDescription) || rawDescription

  const slugStr = Array.isArray(doc?.slug) ? doc.slug.join('/') : doc?.slug || ''
  let canonicalPath = '/'
  if (slugStr && slugStr !== 'home') {
    if (collectionSlug === 'posts' || (doc && 'heroImage' in doc)) {
      canonicalPath = `/our-blogs/${slugStr}`
    } else if (collectionSlug === 'projects' || (doc && 'featuredImage' in doc)) {
      canonicalPath = `/our-projects/${slugStr}`
    } else if (collectionSlug === 'reports' || (doc && 'pdfDocument' in doc)) {
      canonicalPath = `/reports/${slugStr}`
    } else {
      canonicalPath = `/${slugStr}`
    }
  }

  const canonicalUrl = `${origin}${canonicalPath}`
  const ogImage = getImageData(fallbackMedia, origin, title)
  const isArticle =
    collectionSlug === 'posts' ||
    collectionSlug === 'projects' ||
    collectionSlug === 'reports' ||
    Boolean(doc && ('heroImage' in doc || 'featuredImage' in doc || 'pdfDocument' in doc))

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: mergeOpenGraph({
      type: isArticle ? 'article' : 'website',
      title,
      description,
      siteName,
      url: canonicalUrl,
      images: [ogImage],
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  }
}
