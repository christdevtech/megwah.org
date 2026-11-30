import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

const getProjectsSitemap = unstable_cache(
  async () => {
    const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'https://megwah.org'
    const dateFallback = new Date().toISOString()

    try {
      const payload = await getPayload({ config })
      const results = await payload.find({
        collection: 'projects',
        overrideAccess: false,
        draft: false,
        depth: 0,
        limit: 500,
        pagination: false,
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
      })

      return (results.docs || [])
        .filter((proj) => Boolean(proj?.slug))
        .map((proj) => ({
          loc: `${SITE_URL}/our-projects/${proj.slug}`,
          lastmod: proj.updatedAt || dateFallback,
        }))
    } catch {
      return []
    }
  },
  ['projects-sitemap'],
  { tags: ['projects-sitemap'] },
)

export async function GET() {
  const sitemap = await getProjectsSitemap()
  return getServerSideSitemap(sitemap)
}
