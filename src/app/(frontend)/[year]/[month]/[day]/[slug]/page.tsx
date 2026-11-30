import { notFound, permanentRedirect } from 'next/navigation'

type Args = {
  params: Promise<{
    year: string
    month: string
    day: string
    slug: string
  }>
}

/**
 * Preserves 100% SEO link equity for all legacy WordPress date-prefixed blog URLs
 * (e.g. /2025/08/19/happy-world-humanitarian-day -> /our-blogs/happy-world-humanitarian-day).
 */
export default async function LegacyWordPressPostRedirect({ params }: Args) {
  const { year, slug } = await params
  if (!/^\d{4}$/.test(year) || !slug) {
    notFound()
  }
  permanentRedirect(`/our-blogs/${encodeURIComponent(slug)}`)
}
