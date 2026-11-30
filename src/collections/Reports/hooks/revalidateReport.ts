import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateReport: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/reports/${doc.slug}`
      payload.logger.info(`Revalidating report at path: ${path}`)
      revalidatePath(path)
      revalidatePath('/reports')
      revalidateTag('reports-sitemap', 'max')
      revalidateTag('nav-reports', 'max')
    }

    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      const oldPath = `/reports/${previousDoc.slug}`
      revalidatePath(oldPath)
      revalidatePath('/reports')
      revalidateTag('reports-sitemap', 'max')
      revalidateTag('nav-reports', 'max')
    }
  }
  return doc
}

export const revalidateReportDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath(`/reports/${doc?.slug}`)
    revalidatePath('/reports')
    revalidateTag('reports-sitemap', 'max')
    revalidateTag('nav-reports', 'max')
  }
  return doc
}
