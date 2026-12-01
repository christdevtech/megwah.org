import { cache } from 'react'
import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

type Collection = keyof Config['collections']

const fetchDocument = cache(async (collection: Collection, slug: string, depth: number) => {
  try {
    const payload = await getPayload({ config: configPromise })

    const page = await payload.find({
      collection,
      depth,
      where: {
        slug: {
          equals: slug,
        },
      },
    })

    return page.docs[0] ?? null
  } catch {
    return null
  }
})

/**
 * Per-request memoized document fetcher (via React `cache()`).
 * Prevents caching stale/empty fallback responses across container replicas.
 */
export const getCachedDocument = (collection: Collection, slug: string, depth = 0) => {
  return async () => fetchDocument(collection, slug, depth)
}
