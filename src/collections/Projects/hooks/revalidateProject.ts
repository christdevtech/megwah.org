import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateProject: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/our-projects/${doc.slug}`
      payload.logger.info(`Revalidating project at path: ${path}`)
      revalidatePath(path)
      revalidatePath('/our-projects')
      revalidatePath('/')
      revalidateTag('projects-sitemap', 'max')
      revalidateTag('nav-projects', 'max')
    }

    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      const oldPath = `/our-projects/${previousDoc.slug}`
      payload.logger.info(`Revalidating old project at path: ${oldPath}`)
      revalidatePath(oldPath)
      revalidatePath('/our-projects')
      revalidatePath('/')
      revalidateTag('projects-sitemap', 'max')
      revalidateTag('nav-projects', 'max')
    }
  }
  return doc
}

export const revalidateProjectDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath(`/our-projects/${doc?.slug}`)
    revalidatePath('/our-projects')
    revalidatePath('/')
    revalidateTag('projects-sitemap', 'max')
    revalidateTag('nav-projects', 'max')
  }
  return doc
}
