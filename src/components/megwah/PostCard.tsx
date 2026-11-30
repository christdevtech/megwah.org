import React from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar } from 'lucide-react'
import type { Post } from '@/payload-types'
import { Media } from '@/components/Media'
import { formatDateTime } from '@/utilities/formatDateTime'

export const PostCard: React.FC<{ post: Partial<Post> }> = ({ post }) => {
  const href = `/our-blogs/${post.slug}`
  const imageResource = post.heroImage || post.meta?.image
  const summaryText = post.excerpt || post.meta?.description || ''
  const firstCategory =
    Array.isArray(post.categories) && typeof post.categories[0] === 'object'
      ? post.categories[0].title
      : null

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link href={href} className="relative aspect-[16/10] w-full overflow-hidden bg-earth-100 block">
        {imageResource && typeof imageResource === 'object' ? (
          <Media
            resource={imageResource}
            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            fill
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-canopy-800/10 text-canopy-800 px-6 text-center font-semibold">
            {post.title}
          </div>
        )}
        {firstCategory && (
          <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-canopy-900 shadow-xs">
            {firstCategory}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        {post.publishedAt && (
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 text-leaf-600" />
            <time dateTime={post.publishedAt}>{formatDateTime(post.publishedAt)}</time>
          </div>
        )}

        <h3 className="text-lg font-bold leading-snug text-card-foreground group-hover:text-canopy-800 dark:group-hover:text-leaf-400 transition-colors line-clamp-2">
          <Link href={href}>{post.title}</Link>
        </h3>

        {summaryText && (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground flex-1">
            {summaryText}
          </p>
        )}

        <div className="mt-5 pt-4 border-t border-border/70">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-canopy-800 dark:text-leaf-400 group-hover:gap-2.5 transition-all"
          >
            Read Story
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}
