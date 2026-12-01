import type { File, Payload, PayloadRequest, RequiredDataFromCollectionSlug } from 'payload'
import {
  decodeHtmlEntities,
  htmlToLexical,
  plainTextParagraphsToLexical,
  stripHtmlToPlainText,
} from '@/utilities/htmlToLexical'
import { toKebabCase } from '@/utilities/toKebabCase'
import {
  inferCategorySlugForPost,
  MEGWAH_ACTIVITIES,
  MEGWAH_CATEGORIES,
  MEGWAH_FUNDING_NEEDS,
  MEGWAH_IMPACT_STATS,
  MEGWAH_PARTNERS,
  MEGWAH_PILLARS,
  MEGWAH_PROJECTS,
  REPORT_2023_2024_PDF_URL,
} from './megwahData'

interface WPRenderedField {
  rendered: string
}

interface WPPostOrPage {
  id: number
  date: string
  slug: string
  link: string
  title: WPRenderedField
  content: WPRenderedField
  excerpt?: WPRenderedField
  _embedded?: {
    author?: Array<{ name?: string; slug?: string }>
    'wp:featuredmedia'?: Array<{ source_url?: string; alt_text?: string }>
  }
}

const FALLBACK_SVG_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAGUlEQVQYV2NkceL8z4AHMP7//x8fG6YAAAD//wM4AxH5+w+zAAAAAElFTkSuQmCC',
  'base64',
)

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
}

const LEGACY_WP_PATH_CORRECTIONS: Record<string, string> = {
  'https://megwah.org/wp-content/uploads/2023/05/Gp-pic-LWC-scaled.jpg':
    'https://megwah.org/wp-content/uploads/2023/06/Gp-pic-LWC-scaled.jpg',
  'https://megwah.org/wp-content/uploads/2023/05/IMG_20220726_123440-scaled.jpg':
    'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_123440-scaled.jpg',
  'https://megwah.org/wp-content/uploads/2023/05/IMG_20220726_130927.jpg':
    'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_130927.jpg',
  'https://megwah.org/wp-content/uploads/2023/05/er10transp.png':
    'https://megwah.org/wp-content/uploads/2023/10/er10transp.png',
  'https://megwah.org/wp-content/uploads/2023/05/NEBF_origBlue.webp':
    'https://megwah.org/wp-content/uploads/2023/10/NEBF_origBlue.webp',
  'https://megwah.org/wp-content/uploads/2023/05/WC_new_site_logo.png':
    'https://megwah.org/wp-content/uploads/2023/10/WC_new_site_logo.png',
  'https://megwah.org/wp-content/uploads/2023/05/homepage-banner-with-stats-jan21.png':
    'https://megwah.org/wp-content/uploads/2023/10/homepage-banner-with-stats-jan21.png',
  'https://megwah.org/wp-content/uploads/2023/05/commerce-site-logo_22.webp':
    'https://megwah.org/wp-content/uploads/2023/10/commerce-site-logo_22.webp',
  'https://megwah.org/wp-content/uploads/2023/05/omprakash-logo-small-nav@2x.png':
    'https://megwah.org/wp-content/uploads/2023/10/omprakash-logo-small-nav@2x.png',
  'https://megwah.org/wp-content/uploads/2023/05/kanthari_logo_2D-2.png':
    'https://megwah.org/wp-content/uploads/2023/10/kanthari_logo_2D-2.png',
  'https://megwah.org/wp-content/uploads/2023/05/vonat.jpg':
    'https://megwah.org/wp-content/uploads/2023/10/vonat.jpg',
}

function normalizeWpImageUrl(rawUrl: string): string {
  const clean = decodeHtmlEntities(rawUrl).trim()
  // Strip WordPress intermediate thumbnail dimensions like -300x200.jpg when full size exists
  const stripped = clean.replace(/-\d+x\d+(?=\.(?:jpe?g|png|webp)$)/i, '')
  return LEGACY_WP_PATH_CORRECTIONS[stripped] || stripped
}

async function fetchJsonSafe<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'MegWah-Payload-Migrator/1.0' },
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok) return null
    const rawText = await res.text()
    // WordPress/Elementor occasionally prepends <style>...</style> blocks before the JSON array
    const cleaned = rawText.replace(/^(?:\s*<style\b[\s\S]*?<\/style>\s*)+/i, '').trim()
    return JSON.parse(cleaned) as T
  } catch {
    return null
  }
}

async function fetchRemoteFile(url: string, fallbackName: string): Promise<File> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'MegWah-Payload-Migrator/1.0' },
      signal: AbortSignal.timeout(30000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const arrayBuffer = await res.arrayBuffer()
    const rawName = decodeURIComponent(url.split('/').pop()?.split('?')[0] || fallbackName)
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .toLowerCase()
    const ext = rawName.split('.').pop()?.toLowerCase() || 'jpg'
    const mimetype =
      res.headers.get('content-type')?.split(';')[0] || MIME_BY_EXT[ext] || 'image/jpeg'

    return {
      name: rawName,
      data: Buffer.from(arrayBuffer),
      mimetype,
      size: arrayBuffer.byteLength,
    }
  } catch {
    const isPdf = url.toLowerCase().endsWith('.pdf')
    const minimalPdf = Buffer.from(
      '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 0/Kids[]>>endobj\nxref\n0 3\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \ntrailer<</Size 3/Root 1 0 R>>\nstartxref\n101\n%%EOF',
      'utf-8',
    )
    const buf = isPdf ? minimalPdf : FALLBACK_SVG_PNG
    return {
      name: isPdf ? `${fallbackName}.pdf` : `${fallbackName}.png`,
      data: buf,
      mimetype: isPdf ? 'application/pdf' : 'image/png',
      size: buf.byteLength,
    }
  }
}

/**
 * Extracts Elementor filterable gallery tabs (`albumTitle -> imageUrls[]`) or standard WP gallery image URLs from HTML.
 */
function extractGalleriesFromHtml(
  html: string,
  defaultAlbumName: string,
): Array<{ albumTitle: string; imageUrls: string[] }> {
  if (!html) return []

  // 1. Check Elementor Filterable Gallery tab titles (`data-gallery-index="0">Title</a>`)
  const tabTitleByIndex = new Map<string, string>()
  const tabRegex =
    /<a[^>]*class=["'][^"']*elementor-gallery-title[^"']*["'][^>]*data-gallery-index=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
  let tabMatch: RegExpExecArray | null
  while ((tabMatch = tabRegex.exec(html)) !== null) {
    const idx = tabMatch[1].trim()
    const title = stripHtmlToPlainText(tabMatch[2]).trim()
    if (idx !== 'all' && title && title.toLowerCase() !== 'all') {
      tabTitleByIndex.set(idx, title)
    }
  }

  // Also check reverse attribute order (`data-gallery-index` before `class`)
  const tabRegexAlt =
    /<a[^>]*data-gallery-index=["']([^"']+)["'][^>]*class=["'][^"']*elementor-gallery-title[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi
  while ((tabMatch = tabRegexAlt.exec(html)) !== null) {
    const idx = tabMatch[1].trim()
    const title = stripHtmlToPlainText(tabMatch[2]).trim()
    if (idx !== 'all' && title && title.toLowerCase() !== 'all') {
      tabTitleByIndex.set(idx, title)
    }
  }

  // Extract Elementor `e-gallery-item` anchors
  const albumBuckets = new Map<string, Set<string>>()
  const itemRegex = /<a\b([^>]*class=["'][^"']*e-gallery-item[^"']*["'][^>]*)>/gi
  let itemMatch: RegExpExecArray | null
  while ((itemMatch = itemRegex.exec(html)) !== null) {
    const attrs = itemMatch[1]
    const hrefMatch = attrs.match(/href=["']([^"']+\.(?:jpe?g|png|webp))["']/i)
    if (!hrefMatch) continue
    const imgUrl = normalizeWpImageUrl(hrefMatch[1])
    const idxMatch = attrs.match(/data-e-gallery-tags=["']([^"']+)["']/i)
    const tagIndices = idxMatch
      ? idxMatch[1]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []

    if (tagIndices.length > 0 && tabTitleByIndex.size > 0) {
      for (const tagIdx of tagIndices) {
        const albumName = tabTitleByIndex.get(tagIdx) || defaultAlbumName
        if (!albumBuckets.has(albumName)) albumBuckets.set(albumName, new Set())
        albumBuckets.get(albumName)!.add(imgUrl)
      }
    } else {
      if (!albumBuckets.has(defaultAlbumName)) albumBuckets.set(defaultAlbumName, new Set())
      albumBuckets.get(defaultAlbumName)!.add(imgUrl)
    }
  }

  if (albumBuckets.size > 0) {
    return Array.from(albumBuckets.entries()).map(([albumTitle, set]) => ({
      albumTitle,
      imageUrls: Array.from(set),
    }))
  }

  // 2. Standard WP / Elementor lightbox image anchors or `<img src=".../wp-content/uploads/...">`
  const genericSet = new Set<string>()
  const uploadUrlRegex =
    /https?:\/\/megwah\.org\/wp-content\/uploads\/[^"'\s)<>]+\.(?:jpe?g|png|webp)/gi
  let urlMatch: RegExpExecArray | null
  while ((urlMatch = uploadUrlRegex.exec(html)) !== null) {
    const candidate = normalizeWpImageUrl(urlMatch[0])
    if (!candidate.includes('megwah-logo') && !candidate.includes('Logo11')) {
      genericSet.add(candidate)
    }
  }

  if (genericSet.size > 0) {
    return [
      {
        albumTitle: defaultAlbumName,
        imageUrls: Array.from(genericSet),
      },
    ]
  }

  return []
}

function makeConfirmationLexical(heading: string, body: string) {
  return {
    root: {
      type: 'root',
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
      children: [
        {
          type: 'heading',
          tag: 'h3' as const,
          direction: 'ltr' as const,
          format: '' as const,
          indent: 0,
          version: 1,
          children: [
            {
              type: 'text',
              detail: 0,
              format: 0,
              mode: 'normal' as const,
              style: '',
              text: heading,
              version: 1,
            },
          ],
        },
        {
          type: 'paragraph',
          direction: 'ltr' as const,
          format: '' as const,
          indent: 0,
          textFormat: 0,
          version: 1,
          children: [
            {
              type: 'text',
              detail: 0,
              format: 0,
              mode: 'normal' as const,
              style: '',
              text: body,
              version: 1,
            },
          ],
        },
      ],
    },
  }
}

export const seed = async ({
  payload,
  req: _req,
}: {
  payload: Payload
  req?: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Starting Meg Wah (megwah.org) WordPress -> Payload CMS migration & seed...')
  // Fresh context object per operation so @payloadcms/plugin-cloud-storage never shares skipCloudStorage across calls
  const getCtx = () => ({ disableRevalidate: true })

  // An Azure Blob upload + post-upload metadata update always takes >25ms; <=25ms means only the initial DB insert ran
  const isMediaDocHealthy = (doc: {
    filesize?: number | null
    createdAt: string
    updatedAt: string
  }): boolean => {
    const ageDiffMs = Math.abs(
      new Date(doc.updatedAt).getTime() - new Date(doc.createdAt).getTime(),
    )
    return (doc.filesize ?? 0) > 250 && ageDiffMs > 25
  }

  // Pre-load all existing media in a single query so re-seeds resolve healthy files in 0ms without extra DB round-trips
  const mediaCache = new Map<string, string>()
  const existingBySourceUrl = new Map<
    string,
    {
      id: string
      filename?: string | null
      filesize?: number | null
      alt?: string | null
      sourceUrl?: string | null
      createdAt: string
      updatedAt: string
    }
  >()

  const initialMediaScan = await payload.find({
    collection: 'media',
    limit: 500,
    depth: 0,
  })
  for (const doc of initialMediaScan.docs) {
    if (!doc.sourceUrl) continue
    const rawKey = doc.sourceUrl.trim()
    const normKey = rawKey.toLowerCase().endsWith('.pdf') ? rawKey : normalizeWpImageUrl(rawKey)
    existingBySourceUrl.set(rawKey, doc)
    if (!existingBySourceUrl.has(normKey) || isMediaDocHealthy(doc)) {
      existingBySourceUrl.set(normKey, doc)
    }
    if (isMediaDocHealthy(doc)) {
      mediaCache.set(rawKey, String(doc.id))
      mediaCache.set(normKey, String(doc.id))
    }
  }

  const ensureMedia = async (url: string, alt: string, fallbackSlug: string): Promise<string> => {
    const rawTrimmed = decodeHtmlEntities(url).trim()
    const normalized = rawTrimmed.toLowerCase().endsWith('.pdf')
      ? rawTrimmed
      : normalizeWpImageUrl(rawTrimmed)
    if (mediaCache.has(normalized)) {
      return mediaCache.get(normalized)!
    }

    let existingDoc =
      existingBySourceUrl.get(normalized) || existingBySourceUrl.get(rawTrimmed) || null

    if (!existingDoc) {
      const existing = await payload.find({
        collection: 'media',
        where: {
          or: [{ sourceUrl: { equals: normalized } }, { sourceUrl: { equals: rawTrimmed } }],
        },
        limit: 1,
        depth: 0,
      })
      existingDoc = existing.docs[0] || null
    }

    if (existingDoc && isMediaDocHealthy(existingDoc)) {
      const id = String(existingDoc.id)
      mediaCache.set(normalized, id)
      return id
    }

    const file = await fetchRemoteFile(normalized, fallbackSlug)
    // Ensure unique filename so two distinct paths sharing `image-1.jpg` never collide
    const urlHash = Buffer.from(normalized).toString('base64url').slice(-8).toLowerCase()
    const dotIdx = file.name.lastIndexOf('.')
    const uniqueName =
      dotIdx > 0
        ? `${file.name.slice(0, dotIdx)}-${urlHash}${file.name.slice(dotIdx)}`
        : `${file.name}-${urlHash}`

    if (existingDoc) {
      const keepExistingFilename =
        (existingDoc.filesize ?? 0) > 250 && Boolean(existingDoc.filename)
      const repaired = await payload.update({
        collection: 'media',
        id: existingDoc.id,
        context: getCtx(),
        data: {
          alt: alt || existingDoc.alt || 'Meg Wah environmental conservation in Cameroon',
          sourceUrl: normalized,
        },
        file: {
          ...file,
          name: keepExistingFilename ? existingDoc.filename! : uniqueName,
        },
      })
      const repairedId = String(repaired.id)
      mediaCache.set(normalized, repairedId)
      mediaCache.set(rawTrimmed, repairedId)
      return repairedId
    }

    const created = await payload.create({
      collection: 'media',
      context: getCtx(),
      data: {
        alt: alt || 'Meg Wah environmental conservation in Cameroon',
        sourceUrl: normalized,
      },
      file: {
        ...file,
        name: uniqueName,
      },
    })

    const createdId = String(created.id)
    mediaCache.set(normalized, createdId)
    mediaCache.set(rawTrimmed, createdId)
    return createdId
  }

  // 1. Fetch live WordPress Pages & Posts (gracefully falls back to canonical data if offline)
  payload.logger.info('— Fetching live WordPress REST API content from https://megwah.org...')
  const [wpPages, wpPosts] = await Promise.all([
    fetchJsonSafe<WPPostOrPage[]>('https://megwah.org/wp-json/wp/v2/pages?per_page=100&_embed'),
    fetchJsonSafe<WPPostOrPage[]>('https://megwah.org/wp-json/wp/v2/posts?per_page=100&_embed'),
  ])

  const wpPagesBySlug = new Map<string, WPPostOrPage>()
  for (const p of wpPages || []) {
    wpPagesBySlug.set(p.slug, p)
  }
  payload.logger.info(
    `— Retrieved ${wpPages?.length ?? 0} live WP pages and ${wpPosts?.length ?? 0} live WP blog posts.`,
  )

  // 2. Ensure Authors / Editorial Users (without deleting any existing admin users!)
  const ensureAuthor = async (email: string, name: string, roleTitle: string): Promise<string> => {
    const found = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
    })
    if (found.docs[0]) return String(found.docs[0].id)

    const created = await payload.create({
      collection: 'users',
      context: getCtx(),
      data: {
        email,
        name,
        roleTitle,
        roles: ['editor'],
        password: `Meg Wah!${Math.random().toString(36).slice(2, 10)}A1`,
      },
    })
    return String(created.id)
  }

  const [akoAuthorId, cynthiaAuthorId] = await Promise.all([
    ensureAuthor('info@megwah.org', 'Ako Peter Agbor', 'Founder & Executive Director'),
    ensureAuthor('cynthia@megwah.org', 'Enow Cynthia', 'Communications & Programs'),
  ])

  // 3. Ensure Brand Assets & Hero Media
  payload.logger.info('— Uploading brand logos and core hero photographs...')
  const logoId = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/04/megwah-logo.jpg',
    'Meg Wah – My Earth Logo',
    'megwah-logo',
  )
  const faviconId = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/05/cropped-cropped-Logo11-1.png',
    'Meg Wah Emblem',
    'megwah-favicon',
  )
  const homeSlide1Id = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/05/Home2edited.jpg',
    'Meg Wah Eco-Camp youth outdoor learning in Cameroon',
    'home-hero-1',
  )
  const homeSlide2Id = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/06/Gp-pic-LWC-scaled.jpg',
    'Meg Wah Young Environmental Ambassadors group photograph',
    'home-hero-2',
  )
  const homeSlide3Id = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_123440-scaled.jpg',
    'Meg Wah community tree planting and agroforestry action',
    'home-hero-3',
  )
  const bgPhoto1Id = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_130927.jpg',
    'Meg Wah Eco-School field workshop with children',
    'pillar-photo-2',
  )
  const bgPhoto2Id = await ensureMedia(
    'https://megwah.org/wp-content/uploads/2023/05/environmental-protection-683437_1280.jpg',
    'Environmental protection in Cameroon',
    'contact-banner',
  )

  // 4. Seed Categories
  payload.logger.info('— Upserting blog categories...')
  const categoryIdBySlug = new Map<string, string>()
  for (const cat of MEGWAH_CATEGORIES) {
    const existing = await payload.find({
      collection: 'categories',
      where: { slug: { equals: cat.slug } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      categoryIdBySlug.set(cat.slug, String(existing.docs[0].id))
    } else {
      const created = await payload.create({
        collection: 'categories',
        context: getCtx(),
        data: cat,
      })
      categoryIdBySlug.set(cat.slug, String(created.id))
    }
  }

  // 5. Seed Partners (All 8 Logos + External URLs; preserves any manually uploaded partner logos)
  payload.logger.info('— Upserting 8 institutional partners & funders...')
  const partnerIds: string[] = []
  for (const partner of MEGWAH_PARTNERS) {
    const existing = await payload.find({
      collection: 'partners',
      where: { name: { equals: partner.name } },
      limit: 1,
      depth: 1,
    })
    const existingPartner = existing.docs[0]
    const existingLogo =
      existingPartner?.logo && typeof existingPartner.logo === 'object' ? existingPartner.logo : null
    const hasHealthyLogo = Boolean(existingLogo) && isMediaDocHealthy(existingLogo!)

    const logoMediaId = hasHealthyLogo
      ? String(existingLogo!.id)
      : await ensureMedia(partner.logoUrl, `${partner.name} logo`, toKebabCase(partner.name))

    if (existingPartner) {
      const updated = await payload.update({
        collection: 'partners',
        id: existingPartner.id,
        context: getCtx(),
        data: {
          logo: logoMediaId,
          websiteUrl: partner.websiteUrl,
          featuredOnHome: true,
          sortOrder: partner.sortOrder,
        },
      })
      partnerIds.push(String(updated.id))
    } else {
      const created = await payload.create({
        collection: 'partners',
        context: getCtx(),
        data: {
          name: partner.name,
          logo: logoMediaId,
          websiteUrl: partner.websiteUrl,
          featuredOnHome: true,
          sortOrder: partner.sortOrder,
        },
      })
      partnerIds.push(String(created.id))
    }
  }

  // 6. Seed Funding Needs ($1,000 Water Pump & $3,000 Demonstration Farm Land)
  payload.logger.info('— Upserting priority funding appeals...')
  for (const need of MEGWAH_FUNDING_NEEDS) {
    const imageId = await ensureMedia(need.imageUrl, need.title, toKebabCase(need.title))
    const existing = await payload.find({
      collection: 'funding-needs',
      where: { title: { equals: need.title } },
      limit: 1,
      depth: 0,
    })
    const payloadData = {
      title: need.title,
      targetAmountUSD: need.targetAmountUSD,
      raisedAmountUSD: need.raisedAmountUSD,
      status: need.status,
      summary: need.summary,
      image: imageId,
      ctaLabel: need.ctaLabel,
      sortOrder: need.sortOrder,
    }
    if (existing.docs[0]) {
      await payload.update({
        collection: 'funding-needs',
        id: existing.docs[0].id,
        context: getCtx(),
        data: payloadData,
      })
    } else {
      await payload.create({
        collection: 'funding-needs',
        context: getCtx(),
        data: payloadData,
      })
    }
  }

  // Helper to upsert deduplicated GalleryAlbums by title/slug (preloaded to avoid any unique slug collisions)
  const albumIdBySlug = new Map<string, string>()
  const normalizeAlbumKey = (str: string): string =>
    toKebabCase(str)
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

  const existingAlbumsScan = await payload.find({
    collection: 'gallery-albums',
    limit: 200,
    depth: 0,
  })
  for (const alb of existingAlbumsScan.docs) {
    const id = String(alb.id)
    if (alb.slug) {
      albumIdBySlug.set(alb.slug, id)
      albumIdBySlug.set(normalizeAlbumKey(alb.slug), id)
    }
    if (alb.title) {
      albumIdBySlug.set(toKebabCase(alb.title), id)
      albumIdBySlug.set(normalizeAlbumKey(alb.title), id)
    }
  }

  const ensureGalleryAlbum = async (albumTitle: string, imageUrls: string[]): Promise<string | null> => {
    if (!imageUrls.length) return null
    const albumSlug = normalizeAlbumKey(albumTitle)
    const rawKebab = toKebabCase(albumTitle)

    // Cap per-album initial migration batch at 8 images so HTTP seed completes well within Azure Container Apps timeout
    const cappedUrls = imageUrls.slice(0, 8)
    const uploadedImages: Array<{ media: string; caption?: string }> = []
    for (let i = 0; i < cappedUrls.length; i++) {
      const mediaId = await ensureMedia(
        cappedUrls[i],
        `${albumTitle} — Field photograph ${i + 1}`,
        `${albumSlug}-${i + 1}`,
      )
      uploadedImages.push({ media: mediaId })
    }

    const knownId = albumIdBySlug.get(albumSlug) || albumIdBySlug.get(rawKebab)
    if (knownId) {
      const updated = await payload.update({
        collection: 'gallery-albums',
        id: knownId,
        context: getCtx(),
        data: {
          title: albumTitle,
          images: uploadedImages,
        },
      })
      const updatedId = String(updated.id)
      albumIdBySlug.set(albumSlug, updatedId)
      albumIdBySlug.set(rawKebab, updatedId)
      return updatedId
    }

    try {
      const created = await payload.create({
        collection: 'gallery-albums',
        context: getCtx(),
        data: {
          title: albumTitle,
          slug: albumSlug,
          images: uploadedImages,
        },
      })
      const createdId = String(created.id)
      albumIdBySlug.set(albumSlug, createdId)
      albumIdBySlug.set(rawKebab, createdId)
      return createdId
    } catch {
      const fallback = await payload.find({
        collection: 'gallery-albums',
        where: {
          or: [{ slug: { equals: albumSlug } }, { title: { equals: albumTitle } }],
        },
        limit: 1,
        depth: 0,
      })
      if (fallback.docs[0]) {
        const id = String(fallback.docs[0].id)
        albumIdBySlug.set(albumSlug, id)
        albumIdBySlug.set(rawKebab, id)
        return id
      }
      return null
    }
  }

  // 7. Migrate All 11 Projects + Shared Filterable Gallery Albums
  payload.logger.info('— Migrating all 11 Meg Wah projects & deduplicating photo albums...')
  const redirectPairs: Array<{ from: string; to: string }> = [
    { from: '/portfolio', to: '/our-projects' },
    { from: '/portfolio/', to: '/our-projects' },
    { from: '/posts', to: '/our-blogs' },
  ]

  const pillarIdBySlug = new Map<string, string>()

  for (const pillarMeta of MEGWAH_PILLARS) {
    const existingPillar = await payload.find({
      collection: 'project-pillars',
      where: { slug: { equals: pillarMeta.slug } },
      limit: 1,
      depth: 0,
    })

    const pillarData = {
      title: pillarMeta.title,
      slug: pillarMeta.slug,
      description: pillarMeta.description,
      icon: pillarMeta.icon,
      sortOrder: pillarMeta.sortOrder,
    }

    if (existingPillar.docs[0]) {
      const updated = await payload.update({
        collection: 'project-pillars',
        id: existingPillar.docs[0].id,
        context: getCtx(),
        data: pillarData,
      })
      pillarIdBySlug.set(pillarMeta.slug, String(updated.id))
    } else {
      const created = await payload.create({
        collection: 'project-pillars',
        context: getCtx(),
        data: pillarData,
      })
      pillarIdBySlug.set(pillarMeta.slug, String(created.id))
    }
  }

  const projectIdBySlug = new Map<string, string>()

  for (const projMeta of MEGWAH_PROJECTS) {
    const wpPage = wpPagesBySlug.get(projMeta.slug)
    const wpFeaturedUrl = wpPage?._embedded?.['wp:featuredmedia']?.[0]?.source_url
    const extractedAlbums = wpPage
      ? extractGalleriesFromHtml(wpPage.content?.rendered || '', projMeta.title)
      : []

    const albumIds: string[] = []
    for (const album of extractedAlbums) {
      const id = await ensureGalleryAlbum(album.albumTitle, album.imageUrls)
      if (id && !albumIds.includes(id)) albumIds.push(id)
    }

    const firstGalleryImg = extractedAlbums[0]?.imageUrls?.[0]
    const featuredImageId = await ensureMedia(
      wpFeaturedUrl || firstGalleryImg || projMeta.fallbackImageUrl,
      projMeta.title,
      `project-${projMeta.slug}`,
    )

    const lexicalContent = wpPage?.content?.rendered
      ? htmlToLexical(wpPage.content.rendered)
      : plainTextParagraphsToLexical(projMeta.fallbackParagraphs)

    const existing = await payload.find({
      collection: 'projects',
      where: { slug: { equals: projMeta.slug } },
      limit: 1,
      depth: 0,
    })

    const pillarId = pillarIdBySlug.get(projMeta.pillar)
    if (!pillarId) {
      throw new Error(`Missing seeded project pillar for slug "${projMeta.pillar}"`)
    }

    const projectPayload = {
      title: projMeta.title,
      slug: projMeta.slug,
      _status: 'published' as const,
      pillar: pillarId,
      location: projMeta.location,
      beneficiaries: projMeta.beneficiaries,
      summary: projMeta.summary,
      featuredImage: featuredImageId,
      content: lexicalContent,
      galleryAlbums: albumIds,
      partners: partnerIds.slice(0, 3),
      showInNav: projMeta.showInNav,
      featured: projMeta.featured,
      sortOrder: projMeta.sortOrder,
      legacySlug: `/${projMeta.slug}`,
      publishedAt: wpPage?.date || new Date().toISOString(),
      meta: {
        title: `${projMeta.title} | Meg Wah – My Earth`,
        description: projMeta.summary,
        image: featuredImageId,
      },
    }

    if (existing.docs[0]) {
      const updated = await payload.update({
        collection: 'projects',
        id: existing.docs[0].id,
        context: getCtx(),
        data: projectPayload,
      })
      projectIdBySlug.set(projMeta.slug, String(updated.id))
    } else {
      const created = await payload.create({
        collection: 'projects',
        context: getCtx(),
        data: projectPayload,
      })
      projectIdBySlug.set(projMeta.slug, String(created.id))
    }

    redirectPairs.push({
      from: `/${projMeta.slug}`,
      to: `/our-projects/${projMeta.slug}`,
    })
  }

  // 8. Migrate Activities Report 2023–2024 (PDF + 16 Highlight Photos)
  payload.logger.info('— Migrating 2023–2024 Activities Report PDF & highlight gallery...')
  const wpReportPage = wpPagesBySlug.get('activities-report-2023-2024')
  const reportPdfId = await ensureMedia(
    REPORT_2023_2024_PDF_URL,
    'Meg Wah Activities Report 2023–2024 PDF',
    'megwah-activity-report-2023-2024',
  )
  const reportGalleries = wpReportPage
    ? extractGalleriesFromHtml(wpReportPage.content?.rendered || '', '2023–2024 Activity Highlights')
    : []
  const reportAlbumIds: string[] = []
  for (const rg of reportGalleries) {
    const id = await ensureGalleryAlbum(rg.albumTitle, rg.imageUrls)
    if (id) reportAlbumIds.push(id)
  }

  const existingReport = await payload.find({
    collection: 'reports',
    where: { slug: { equals: 'activities-report-2023-2024' } },
    limit: 1,
    depth: 0,
  })

  const reportData = {
    title: 'Meg Wah Activities Report for 2023/2024',
    slug: 'activities-report-2023-2024',
    _status: 'published' as const,
    period: '2023–2024',
    pdfDocument: reportPdfId,
    coverImage: homeSlide2Id,
    summary:
      'Comprehensive annual review of Meg Wah’s reforestation, Eco-School, youth climate leadership, clean water (WASH), and policy advocacy milestones across Cameroon during 2023–2024.',
    content: plainTextParagraphsToLexical([
      'Explore Meg Wah’s 2023–2024 Activities Report detailing grassroots conservation achievements, youth leadership cohorts, community orchard harvests, and partnership impact across Cameroon.',
      'Download the full illustrated PDF report above or browse field highlights from our 2023–2024 community interventions below.',
    ]),
    galleryAlbums: reportAlbumIds,
    showInNav: true,
    publishedAt: wpReportPage?.date || '2024-12-15T12:00:00.000Z',
    meta: {
      title: 'Meg Wah Activities Report for 2023/2024 | Meg Wah – My Earth',
      description:
        'Comprehensive annual review of Meg Wah’s reforestation, Eco-School, youth climate leadership, clean water (WASH), and policy advocacy milestones across Cameroon during 2023–2024.',
      image: homeSlide2Id,
    },
  }

  if (existingReport.docs[0]) {
    await payload.update({
      collection: 'reports',
      id: existingReport.docs[0].id,
      context: getCtx(),
      data: reportData,
    })
  } else {
    await payload.create({
      collection: 'reports',
      context: getCtx(),
      data: reportData,
    })
  }
  redirectPairs.push({
    from: '/activities-report-2023-2024',
    to: '/reports/activities-report-2023-2024',
  })

  // 9. Migrate All 18 Blog Posts
  payload.logger.info('— Migrating blog posts with categories, authors, and featured images...')
  const postsToMigrate: WPPostOrPage[] =
    wpPosts && wpPosts.length > 0
      ? wpPosts
      : [
          {
            id: 1,
            date: '2025-08-19T10:00:00',
            slug: 'happy-world-humanitarian-day',
            link: 'https://megwah.org/2025/08/19/happy-world-humanitarian-day/',
            title: { rendered: 'Happy World Humanitarian Day' },
            excerpt: {
              rendered:
                'Honoring grassroots humanitarians and environmental defenders serving vulnerable communities across Cameroon.',
            },
            content: {
              rendered:
                '<p>On World Humanitarian Day, Meg Wah celebrates frontline volunteers and community leaders working tirelessly to protect both human dignity and the natural ecosystems communities depend upon.</p>',
            },
          },
        ]

  // Sort oldest-to-newest when creating so timestamps align naturally
  const sortedWpPosts = [...postsToMigrate].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  for (const wpPost of sortedWpPosts) {
    const cleanTitle = decodeHtmlEntities(stripHtmlToPlainText(wpPost.title.rendered))
    const cleanExcerpt = stripHtmlToPlainText(
      wpPost.excerpt?.rendered || wpPost.content?.rendered || '',
    ).slice(0, 240)
    const featuredUrl = wpPost._embedded?.['wp:featuredmedia']?.[0]?.source_url
    const inlineImgMatch = wpPost.content?.rendered?.match(
      /https?:\/\/megwah\.org\/wp-content\/uploads\/[^"'\s)<>]+\.(?:jpe?g|png|webp)/i,
    )
    const heroMediaId = await ensureMedia(
      featuredUrl || inlineImgMatch?.[0] || 'https://megwah.org/wp-content/uploads/2023/05/Gp-pic-LWC-scaled.jpg',
      cleanTitle,
      `post-${wpPost.slug}`,
    )

    const authorSlug = wpPost._embedded?.author?.[0]?.slug || ''
    const authorId = authorSlug.includes('cynthia') ? cynthiaAuthorId : akoAuthorId

    const catSlug = inferCategorySlugForPost(cleanTitle, wpPost.slug)
    const catId = categoryIdBySlug.get(catSlug)

    let legacyPath = ''
    try {
      legacyPath = new URL(wpPost.link).pathname.replace(/\/$/, '')
    } catch {
      legacyPath = ''
    }

    const existingPost = await payload.find({
      collection: 'posts',
      where: { slug: { equals: wpPost.slug } },
      limit: 1,
      depth: 0,
    })

    const postPayload = {
      title: cleanTitle,
      slug: wpPost.slug,
      _status: 'published' as const,
      excerpt: cleanExcerpt,
      heroImage: heroMediaId,
      content: htmlToLexical(wpPost.content?.rendered || ''),
      categories: catId ? [catId] : [],
      authors: [authorId],
      allowComments: true,
      legacyUrl: legacyPath,
      publishedAt: new Date(wpPost.date).toISOString(),
      meta: {
        title: `${cleanTitle} | Meg Wah – My Earth`,
        description: cleanExcerpt,
        image: heroMediaId,
      },
    }

    if (existingPost.docs[0]) {
      await payload.update({
        collection: 'posts',
        id: existingPost.docs[0].id,
        context: getCtx(),
        data: postPayload,
      })
    } else {
      await payload.create({
        collection: 'posts',
        context: getCtx(),
        data: postPayload,
      })
    }

    if (legacyPath && legacyPath !== `/our-blogs/${wpPost.slug}`) {
      redirectPairs.push({
        from: legacyPath,
        to: `/our-blogs/${wpPost.slug}`,
      })
    }
  }

  // 10. Seed Contact Form & Volunteer Form (fixing legacy "Enter Nuber" typo & input validation)
  payload.logger.info('— Upserting Contact and Volunteer forms...')
  const notificationEmail = process.env.NOTIFICATION_TO_EMAIL || 'info@megwah.org'
  const senderEmail = process.env.ACS_SENDER_ADDRESS || 'DoNotReply@megwah.org'

  const upsertForm = async (
    title: string,
    submitButtonLabel: string,
    confirmHeading: string,
    confirmBody: string,
    subjectPrefix: string,
  ): Promise<string> => {
    const existing = await payload.find({
      collection: 'forms',
      where: { title: { equals: title } },
      limit: 1,
      depth: 0,
    })

    const formData = {
      title,
      submitButtonLabel,
      confirmationType: 'message' as const,
      confirmationMessage: makeConfirmationLexical(confirmHeading, confirmBody),
      emails: [
        {
          emailFrom: `"Meg Wah Website" <${senderEmail}>`,
          emailTo: notificationEmail,
          subject: `${subjectPrefix}: {{subject}}`,
          message: makeConfirmationLexical(
            `New ${title} Submission`,
            'Submitted by {{name}} ({{email}} | Phone: {{phone}}): {{message}}',
          ),
        },
      ],
      fields: [
        {
          name: 'name',
          blockName: 'name',
          blockType: 'text' as const,
          label: 'Full Name',
          required: true,
          width: 50,
        },
        {
          name: 'email',
          blockName: 'email',
          blockType: 'email' as const,
          label: 'Email Address',
          required: true,
          width: 50,
        },
        {
          name: 'phone',
          blockName: 'phone',
          blockType: 'text' as const,
          label: 'Phone / WhatsApp Number (e.g. +237 ...)',
          required: true,
          width: 50,
        },
        {
          name: 'subject',
          blockName: 'subject',
          blockType: 'text' as const,
          label: 'Subject',
          required: true,
          width: 50,
        },
        {
          name: 'message',
          blockName: 'message',
          blockType: 'textarea' as const,
          label: 'Your Message',
          required: true,
          width: 100,
        },
      ],
    }

    if (existing.docs[0]) {
      const updated = await payload.update({
        collection: 'forms',
        id: existing.docs[0].id,
        context: getCtx(),
        data: formData,
      })
      return String(updated.id)
    }

    const created = await payload.create({
      collection: 'forms',
      context: getCtx(),
      data: formData,
    })
    return String(created.id)
  }

  const [contactFormId, volunteerFormId] = await Promise.all([
    upsertForm(
      'Contact Form',
      'Send Message',
      'Thank you for reaching out to Meg Wah!',
      'Our team in Buea has received your message and will respond shortly.',
      '[Meg Wah Contact]',
    ),
    upsertForm(
      'Volunteer & Partnership Form',
      'Submit Application',
      'Thank you for volunteering with Meg Wah!',
      'We appreciate your commitment to environmental stewardship in Cameroon. Our programs coordinator will be in touch soon.',
      '[Meg Wah Volunteer]',
    ),
  ])

  // 11. Upsert Core Layout Pages (Home, About, Partner With Us, Contact, Donate)
  payload.logger.info('— Upserting core pages (Home, About, Partner With Us, Contact, Donate)...')
  const upsertPage = async (
    slug: string,
    data: RequiredDataFromCollectionSlug<'pages'>,
  ): Promise<string> => {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) {
      const updated = await payload.update({
        collection: 'pages',
        id: existing.docs[0].id,
        context: getCtx(),
        data,
      })
      return String(updated.id)
    }
    const created = await payload.create({
      collection: 'pages',
      context: getCtx(),
      data,
    })
    return String(created.id)
  }

  const homePageId = await upsertPage('home', {
    title: 'Meg Wah – My Earth',
    slug: 'home',
    _status: 'published',
    hero: {
      type: 'carousel',
      slides: [
        {
          eyebrow: "MEGWAH'S ECO-CAMP",
          title: 'Coming Together to Build an Ecological Mindset in Young People',
          subtitle:
            'Immersive rainforest and coastal learning camps across Cameroon cultivating the next generation of conservationists.',
          image: homeSlide1Id,
          link: {
            type: 'custom',
            appearance: 'default',
            label: 'Explore Eco-Camp',
            url: '/our-projects/eco-camp',
          },
        },
        {
          eyebrow: "MEGWAH'S ECO-SCHOOL",
          title: 'Making the World a Better Place With Nature',
          subtitle:
            'Nearly 1,000 Young Environmental Ambassadors nurtured through hands-on school gardens, orchards, and ecological clubs.',
          image: homeSlide2Id,
          link: {
            type: 'custom',
            appearance: 'default',
            label: 'Discover EcoKids',
            url: '/our-projects/ecokids',
          },
        },
        {
          eyebrow: 'COMMUNITY RESTORATION',
          title: 'Enriching Lives & Restoring Cameroon’s Ecosystems',
          subtitle:
            'Over 30,000 trees planted across degraded watersheds, smallholder farms, and community orchards.',
          image: homeSlide3Id,
          link: {
            type: 'custom',
            appearance: 'default',
            label: 'View All 11 Projects',
            url: '/our-projects',
          },
        },
      ],
    },
    layout: [
      {
        blockType: 'accreditationVideo',
        eyebrow: 'UN Accredited Environmental NGO',
        heading: 'Learning To Build a Better World Together',
        description:
          'Meg Wah (My Earth) is officially accredited by the United Nations Environment Programme (UNEP) and holds Special Consultative Status with the UN Economic and Social Council (ECOSOC). Headquartered in Buea, Cameroon, we unite indigenous wisdom, youth leadership, and practical restoration.',
        highlights: [
          { label: 'UNEP Accredited Organization' },
          { label: 'UN ECOSOC Special Consultative Status' },
          { label: '501(c)(3) Fiscal Sponsorship via Omprakash' },
        ],
        youtubeVideoId: 'LqduBTdtKII',
        videoTitle: 'Ako Peter – Meg Wah, Cameroon',
        videoThumbnail: homeSlide2Id,
        enableStickyMiniPlayer: true,
      },
      {
        blockType: 'missionPillars',
        watermarkText: 'Background',
        heading: 'Meg Wah Background',
        leadParagraph:
          'According to UN FAO assessments, Cameroon has lost millions of hectares of vital forest cover over recent decades due to unsustainable logging, agricultural expansion, and climate stress—threatening biodiversity, clean water, and rural livelihoods.',
        secondaryParagraph:
          'Meg Wah responds by empowering communities, children, and youth through four integrated operational pillars:',
        primaryImage: homeSlide3Id,
        secondaryImage: bgPhoto1Id,
        pillars: MEGWAH_PILLARS.map((p) => ({
          title: p.title,
          icon: p.icon,
          description: p.description,
          enableLink: true,
          link: {
            type: 'custom',
            label: 'Explore Projects',
            url: '/our-projects',
          },
        })),
      },
      {
        blockType: 'impactStats',
        eyebrow: 'Measurable Grassroots Impact',
        heading: 'Our Impact in Numbers',
        backgroundImage: homeSlide2Id,
        stats: MEGWAH_IMPACT_STATS,
      },
      {
        blockType: 'archive',
        populateBy: 'collection',
        relationTo: 'projects',
        limit: 6,
      },
      {
        blockType: 'partnersCarousel',
        eyebrow: 'Global & Local Solidarity',
        heading: 'Our Partners',
        subtitle:
          'Grateful for the foundations, fellowships, and conservation partners powering grassroots impact in Cameroon.',
      },
    ],
    meta: {
      title: 'Meg Wah – My Earth | UNEP-Accredited Environmental Conservation in Cameroon',
      description:
        'Empowering communities, children, and youth in Cameroon through Eco-Schools, youth leadership, reforestation, WASH, and environmental policy advocacy.',
      image: homeSlide1Id,
    },
  })

  const aboutPageId = await upsertPage('about', {
    title: 'About Us',
    slug: 'about',
    _status: 'published',
    hero: {
      type: 'pageBanner',
      eyebrow: 'Who We Are',
      heading: 'About Meg Wah (My Earth)',
      subheading:
        'A grassroots Cameroonian movement accredited by UNEP and UN ECOSOC—building a future where humans live and thrive in harmony with nature.',
      media: homeSlide1Id,
      links: [
        {
          link: {
            type: 'custom',
            appearance: 'default',
            label: 'Partner With Us',
            url: '/partner-with-us',
          },
        },
      ],
    },
    layout: [
      {
        blockType: 'visionObjectives',
        introEyebrow: 'Introduction',
        introHeading: 'Why Our Mission Is Crucial',
        introBody:
          'Rapid deforestation across the Congo Basin and Mount Cameroon region, combined with population pressures and climate shocks, places rural farming families, water catchments, and endangered wildlife at severe risk. Lasting conservation only succeeds when local communities, children, and youth lead the solutions.',
        visionTitle: 'Our Vision',
        visionText:
          'We want to see a Cameroon and a world where humans live and thrive in harmony with nature.',
        missionTitle: 'Our Mission',
        missionText:
          'To empower and enable local communities, children and young people to take care of our natural environment through endeavors such as engagement, policy changes and restoration activities.',
        objectives: [
          {
            text: 'Nurture ecological literacy and environmental stewardship among children and young people through experiential education.',
          },
          {
            text: 'Restore degraded ecosystems, watersheds, and farmlands while strengthening sustainable community livelihoods.',
          },
          {
            text: 'Amplify indigenous knowledge, youth data, and local community voices in municipal, national, and international environmental policy.',
          },
        ],
        whatWeDoItems: [
          {
            text: 'Reforestation, agroforestry, and permaculture restoration across the Congo Basin and Mount Cameroon region.',
          },
          {
            text: 'Raising Young Environmental Ambassadors through EcoKids school clubs, Eco-Camps, and child-led Community Orchards.',
          },
          {
            text: 'Promoting organic agriculture and safeguarding indigenous seeds against genetic erosion.',
          },
          {
            text: 'Expanding safe community water access (WASH) and protecting critical spring catchments.',
          },
          {
            text: 'Multi-stakeholder environmental policy advocacy and civic GIS / Eco-Tech monitoring.',
          },
          {
            text: 'Intensive Youth Leadership Training and fellowship incubation for 18–35 year-old conservationists.',
          },
        ],
      },
      {
        blockType: 'activitiesGrid',
        eyebrow: 'What We Do On The Ground',
        heading: 'Core Activities',
        subtitle:
          'Seven interconnected action areas driving ecological restoration and community resilience.',
        activities: MEGWAH_ACTIVITIES,
      },
      {
        blockType: 'impactStats',
        eyebrow: 'Track Record',
        heading: 'Grassroots Results Across Cameroon',
        backgroundImage: homeSlide2Id,
        stats: MEGWAH_IMPACT_STATS,
      },
    ],
    meta: {
      title: 'About Us | Meg Wah – My Earth',
      description:
        'Learn about Meg Wah’s vision, mission, strategic objectives, UNEP & UN ECOSOC accreditations, and core conservation activities in Cameroon.',
      image: homeSlide1Id,
    },
  })

  const partnerPageId = await upsertPage('partner-with-us', {
    title: 'Partner With Us',
    slug: 'partner-with-us',
    _status: 'published',
    hero: {
      type: 'pageBanner',
      eyebrow: 'Join the Movement',
      heading: 'Partner With Us',
      subheading:
        'Fund urgent community infrastructure, become a global Meg Wah Ambassador, volunteer your skills, or make a tax-deductible contribution.',
      media: homeSlide3Id,
      links: [
        {
          link: {
            type: 'custom',
            appearance: 'default',
            label: 'Contact Our Team',
            url: '/contact',
          },
        },
      ],
    },
    layout: [
      {
        blockType: 'fundingNeedsBlock',
        eyebrow: 'Direct Community Impact',
        heading: 'Our Priority Funding Needs',
        intro:
          '100% of earmarked contributions go directly toward equipping vulnerable communities and scaling ecological restoration in Buea and beyond.',
        showAmbassadorBanner: true,
        ambassadorHeading: 'Become a Meg Wah Ambassador',
        ambassadorDescription:
          'Are you passionate about grassroots climate justice and biodiversity conservation? Represent Meg Wah in your city, university, or organization to help mobilize partnerships and global awareness.',
        ambassadorLink: {
          type: 'custom',
          appearance: 'default',
          label: 'Apply to Become an Ambassador',
          url: '/contact',
        },
      },
      {
        blockType: 'volunteerDonateSplit',
        sectionHeading: 'Become a Volunteer or Make a Donation',
        volunteerHeading: 'Volunteer With Meg Wah',
        volunteerIntro:
          'We welcome passionate volunteers at home in Cameroon and internationally across agroforestry, environmental education, communications, research, and GIS.',
        volunteerForm: volunteerFormId,
        donateHeading: 'Make a Donation',
        donateIntro:
          'Give online with US 501(c)(3) tax-deductibility (and UK Gift Aid) via Omprakash, or transfer directly to our Ecobank Cameroon account.',
      },
    ],
    meta: {
      title: 'Partner With Us — Volunteer, Fund Needs & Donate | Meg Wah',
      description:
        'Support Meg Wah’s priority community water and demonstration farm appeals, volunteer in Cameroon or remotely, or donate via Omprakash 501(c)(3).',
      image: homeSlide3Id,
    },
  })

  const contactPageId = await upsertPage('contact', {
    title: 'Contact Us',
    slug: 'contact',
    _status: 'published',
    hero: {
      type: 'pageBanner',
      eyebrow: 'Get In Touch',
      heading: 'Contact Us',
      subheading:
        'Connect with our headquarters in Bomaka – Buea, South West Region, Cameroon.',
      media: bgPhoto2Id,
    },
    layout: [
      {
        blockType: 'contactDirectory',
        eyebrow: 'Reach Our Headquarters',
        heading: 'Feel Free to Reach Us!',
        intro:
          'Whether you want to collaborate on a conservation project, inquire about Eco-School programs, or support our work, our team would love to hear from you.',
        contactForm: contactFormId,
        showMap: true,
      },
    ],
    meta: {
      title: 'Contact Us | Meg Wah – My Earth',
      description:
        'Contact Meg Wah (My Earth) at Kawah Street, Bomaka – Buea, South West Region, Cameroon by phone, email, or WhatsApp.',
      image: bgPhoto2Id,
    },
  })

  await upsertPage('donate', {
    title: 'Donate',
    slug: 'donate',
    _status: 'published',
    hero: {
      type: 'pageBanner',
      eyebrow: 'Every Seed Counts',
      heading: 'Donate to Meg Wah (My Earth)',
      subheading:
        'Power youth-led reforestation, clean water access, Eco-Schools, and biodiversity protection in Cameroon.',
      media: homeSlide2Id,
    },
    layout: [
      {
        blockType: 'donationHub',
        eyebrow: 'Secure Online & Direct Wire Giving',
        heading: 'Choose How You Would Like to Give',
        description:
          'Online gifts are processed securely through our fiscal sponsor Omprakash (US 501(c)(3) tax-deductible & UK Gift Aid supported), supporting cards, PayPal, Apple/Google Pay, DAF, and crypto. Direct wire details for Cameroon & international transfers are also provided.',
        showBankDetails: true,
      },
    ],
    meta: {
      title: 'Donate | Meg Wah – My Earth',
      description:
        'Make a tax-deductible online donation via Omprakash 501(c)(3) or direct bank transfer to support Meg Wah’s conservation work in Cameroon.',
      image: homeSlide2Id,
    },
  })

  // 12. Update Globals: SiteSettings, Header, Footer
  payload.logger.info('— Updating SiteSettings, Header, and Footer globals...')
  await payload.updateGlobal({
    slug: 'site-settings',
    context: getCtx(),
    data: {
      siteName: 'Meg Wah',
      tagline: 'My Earth',
      logo: logoId,
      favicon: faviconId,
      visionStatement:
        'We want to see a Cameroon and a world where humans live and thrive in harmony with nature.',
      missionStatement:
        'To empower and enable local communities, children and young people to take care of our natural environment through endeavors such as engagement, policy changes and restoration activities.',
      accreditationBadgeText:
        'Accredited by the United Nations Environment Programme (UNEP) and holding Special Consultative Status with the UN Economic and Social Council (ECOSOC).',
      primaryPhone: '+237 675 970 806',
      secondaryPhone: '+237 680 528 108',
      whatsappNumber: '237680528108',
      email: 'info@megwah.org',
      cityLabel: 'Molyko, Buea',
      headquartersAddress: 'Kawah Street, Bomaka – Buea, South West Region, Cameroon',
      googleMapsEmbedUrl:
        'https://www.google.com/maps/embed?origin=mfe&pb=!1m4!2m1!1sSosoloso,+molyko,+Buea!5e0!6i12',
      socialLinks: [
        {
          platform: 'facebook',
          label: 'Facebook',
          url: 'https://web.facebook.com/megwah.org/',
        },
        {
          platform: 'youtube',
          label: 'YouTube',
          url: 'https://www.youtube.com/channel/UCa-gmb-ZDsG9fIuMrh6g4Yw',
        },
        {
          platform: 'whatsapp',
          label: 'WhatsApp',
          url: 'https://wa.me/237680528108',
        },
      ],
      omprakashEmbedUrl: 'https://www.omprakash.org/global/meg-wah/donate/embed',
      fiscalSponsorNote:
        'Meg Wah is fiscally sponsored in the United States by Omprakash, a registered 501(c)(3) nonprofit organization. Online donations are tax-deductible in the US, with UK Gift Aid options built right into the widget.',
      bankTransfer: {
        accountName: 'MEG WAH',
        accountNumber: '0220882629880201',
        bankNameAndBranch: 'Ecobank, Buea branch',
        bankAddress: 'Chief Street, Bomaka-Buea, Cameroon',
        iban: 'CM2110029260220882988020171',
        swiftCode: 'ECOCCMCX',
      },
      enableFloatingWhatsapp: true,
    },
  })

  await payload.updateGlobal({
    slug: 'header',
    context: getCtx(),
    data: {
      showTopBar: true,
      navItems: [
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'pages', value: homePageId },
            label: 'Home',
          },
          dropdownSource: 'none',
        },
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'pages', value: aboutPageId },
            label: 'About',
          },
          dropdownSource: 'none',
        },
        {
          link: {
            type: 'custom',
            url: '/our-projects',
            label: 'Our Projects',
          },
          dropdownSource: 'projects',
        },
        {
          link: {
            type: 'custom',
            url: '/reports',
            label: 'Reports',
          },
          dropdownSource: 'reports',
        },
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'pages', value: partnerPageId },
            label: 'Partner With Us',
          },
          dropdownSource: 'none',
        },
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'pages', value: contactPageId },
            label: 'Contact',
          },
          dropdownSource: 'none',
        },
        {
          link: {
            type: 'custom',
            url: '/our-blogs',
            label: 'Our Blog',
          },
          dropdownSource: 'none',
        },
      ],
      ctaButton: {
        type: 'custom',
        url: '/donate',
        label: 'Donate Now',
      },
    },
  })

  await payload.updateGlobal({
    slug: 'footer',
    context: getCtx(),
    data: {
      brandDescription:
        'UNEP-accredited & UN ECOSOC consultative environmental organization empowering local communities, children, and young people in Cameroon.',
      contactSubtitle: 'Feel free to contact and reach us!',
      navItems: [
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'pages', value: aboutPageId },
            label: 'About Us',
          },
        },
        {
          link: {
            type: 'custom',
            url: '/our-projects',
            label: 'Our Projects',
          },
        },
        {
          link: {
            type: 'custom',
            url: '/reports',
            label: 'Activities Reports',
          },
        },
        {
          link: {
            type: 'custom',
            url: '/our-blogs',
            label: 'Our Blog',
          },
        },
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'pages', value: partnerPageId },
            label: 'Partner With Us',
          },
        },
        {
          link: {
            type: 'custom',
            url: '/donate',
            label: 'Donate to Us',
          },
        },
      ],
      copyrightText: 'Meg Wah (My Earth). All rights reserved.',
      creditText: 'Powered by Christdev.',
    },
  })

  // 13. Seed All 301 Legacy WordPress Redirects
  payload.logger.info(`— Upserting ${redirectPairs.length} legacy WordPress 301 redirects...`)
  for (const pair of redirectPairs) {
    const existing = await payload.find({
      collection: 'redirects',
      where: { from: { equals: pair.from } },
      limit: 1,
      depth: 0,
    })
    if (!existing.docs[0]) {
      await payload.create({
        collection: 'redirects',
        context: getCtx(),
        data: {
          from: pair.from,
          to: {
            type: 'custom',
            url: pair.to,
          },
        },
      })
    }
  }

  // 14. Final self-healing sweep for any remaining media records missing Azure Blob binaries
  for (const doc of initialMediaScan.docs) {
    if (!doc.sourceUrl) continue
    if (!isMediaDocHealthy(doc)) {
      const rawKey = doc.sourceUrl.trim()
      const normKey = rawKey.toLowerCase().endsWith('.pdf') ? rawKey : normalizeWpImageUrl(rawKey)
      // If a legacy /2023/05/ 84-byte placeholder already has a healthy replacement under /2023/06/ or /2023/10/, repair this doc in place too
      mediaCache.delete(rawKey)
      mediaCache.delete(normKey)
      existingBySourceUrl.set(normKey, doc)
      await ensureMedia(
        doc.sourceUrl,
        doc.alt || 'Meg Wah environmental conservation in Cameroon',
        doc.filename?.replace(/\.[^.]+$/, '') || 'megwah-media',
      )
    }
  }

  payload.logger.info('✓ Meg Wah WordPress migration & database seed completed successfully!')
}
