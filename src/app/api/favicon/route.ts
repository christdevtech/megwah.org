import { NextRequest, NextResponse } from 'next/server'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

export const dynamic = 'force-dynamic'

/**
 * Dynamic favicon endpoint serving the CMS-configured SiteSettings.favicon
 * (with fallback to SiteSettings.logo or /favicon.ico) for both the frontend and /admin.
 */
export async function GET(req: NextRequest) {
  let targetPath = '/favicon.ico'

  try {
    const payload = await getPayload({ config: configPromise })
    const siteSettings = await payload.findGlobal({
      slug: 'site-settings',
      depth: 1,
    })

    const favicon = siteSettings?.favicon as Media | null | undefined
    const logo = siteSettings?.logo as Media | null | undefined
    const chosen =
      favicon && typeof favicon === 'object' && favicon.url
        ? favicon
        : logo && typeof logo === 'object' && logo.url
          ? logo
          : null

    if (chosen?.url) {
      targetPath = getMediaUrl(chosen.url, chosen.updatedAt)
    }
  } catch {
    targetPath = '/favicon.ico'
  }

  const resolvedUrl = targetPath.startsWith('http')
    ? targetPath
    : new URL(targetPath, req.nextUrl.origin).toString()

  const response = NextResponse.redirect(resolvedUrl, 307)
  response.headers.set('Cache-Control', 'no-cache, must-revalidate')
  return response
}
