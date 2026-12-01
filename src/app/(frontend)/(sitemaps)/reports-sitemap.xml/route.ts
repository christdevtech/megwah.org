import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'

export const dynamic = 'force-dynamic'

export async function GET() {
  const SITE_URL = getServerSideURL()
  const dateFallback = new Date().toISOString()

  try {
    const payload = await getPayload({ config })
    const results = await payload.find({
      collection: 'reports',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 200,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })

    const entries = (results.docs || [])
      .filter((rep) => Boolean(rep?.slug))
      .map((rep) => ({
        loc: `${SITE_URL}/reports/${rep.slug}`,
        lastmod: rep.updatedAt || dateFallback,
      }))

    return getServerSideSitemap(entries)
  } catch {
    return getServerSideSitemap([])
  }
}
