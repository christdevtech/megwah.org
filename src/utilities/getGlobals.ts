import { cache } from 'react'
import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { type DataFromGlobalSlug, getPayload } from 'payload'

type Global = keyof Config['globals']

const fetchGlobal = cache(async (slug: Global, depth: number) => {
  try {
    const payload = await getPayload({ config: configPromise })

    const global = await payload.findGlobal({
      slug,
      depth,
    })

    return global
  } catch {
    return {}
  }
})

/**
 * Per-request memoized global fetcher (via React `cache()`).
 * Avoids persisting empty build-time/error fallbacks into Next.js `.next/cache`
 * across container replicas while deduplicating repeated global reads in one render.
 */
export const getCachedGlobal = <T extends Global>(slug: T, depth = 0) => {
  return async (): Promise<Partial<DataFromGlobalSlug<T>>> =>
    (await fetchGlobal(slug, depth)) as Partial<DataFromGlobalSlug<T>>
}
