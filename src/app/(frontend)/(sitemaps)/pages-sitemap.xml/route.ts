import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'

export const dynamic = 'force-dynamic'

export async function GET() {
  const SITE_URL = getServerSideURL()
  const dateFallback = new Date().toISOString()

  const staticRoutes = [
    { loc: `${SITE_URL}/`, lastmod: dateFallback },
    { loc: `${SITE_URL}/our-projects`, lastmod: dateFallback },
    { loc: `${SITE_URL}/our-blogs`, lastmod: dateFallback },
    { loc: `${SITE_URL}/reports`, lastmod: dateFallback },
    { loc: `${SITE_URL}/search`, lastmod: dateFallback },
  ]

  try {
    const payload = await getPayload({ config })
    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })

    const pageEntries = (results.docs || [])
      .filter((page) => Boolean(page?.slug) && page.slug !== 'home')
      .map((page) => ({
        loc: `${SITE_URL}/${page.slug}`,
        lastmod: page.updatedAt || dateFallback,
      }))

    return getServerSideSitemap([...staticRoutes, ...pageEntries])
  } catch {
    return getServerSideSitemap(staticRoutes)
  }
}
