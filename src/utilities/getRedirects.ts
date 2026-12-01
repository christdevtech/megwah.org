import { cache } from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const getRedirects = cache(async (depth = 1) => {
  try {
    const payload = await getPayload({ config: configPromise })

    const { docs: redirects } = await payload.find({
      collection: 'redirects',
      depth,
      limit: 0,
      pagination: false,
    })

    return redirects
  } catch {
    return []
  }
})

/**
 * Per-request memoized redirects fetcher (via React `cache()`).
 */
export const getCachedRedirects = () => {
  return async () => getRedirects()
}
