import type { Metadata } from 'next'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { ArrowLeft, Calendar, User as UserIcon } from 'lucide-react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Category, Comment, Post } from '@/payload-types'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { CommentSection } from '@/components/megwah/CommentSection'
import { PostCard } from '@/components/megwah/PostCard'
import { formatAuthors } from '@/utilities/formatAuthors'
import { formatDateTime } from '@/utilities/formatDateTime'
import { generateMeta } from '@/utilities/generateMeta'

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const posts = await payload.find({
      collection: 'posts',
      draft: false,
      limit: 500,
      overrideAccess: false,
      pagination: false,
      select: { slug: true },
    })
    return posts.docs.map(({ slug }) => ({ slug: slug || '' })).filter((p) => Boolean(p.slug))
  } catch {
    return []
  }
}

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function BlogPostDetailPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const url = `/our-blogs/${decodedSlug}`

  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) {
    return <PayloadRedirects url={url} />
  }

  let approvedComments: Array<
    Pick<Comment, 'id' | 'authorName' | 'website' | 'body' | 'createdAt'>
  > = []
  let recentPosts: Post[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const [commentsRes, recentRes] = await Promise.all([
      payload.find({
        collection: 'comments',
        where: {
          post: { equals: post.id },
          status: { equals: 'approved' },
        },
        sort: 'createdAt',
        limit: 100,
        depth: 0,
        select: {
          authorName: true,
          website: true,
          body: true,
          createdAt: true,
        },
      }),
      payload.find({
        collection: 'posts',
        where: {
          _status: { equals: 'published' },
          id: { not_equals: post.id },
        },
        sort: '-publishedAt',
        limit: 3,
        depth: 1,
      }),
    ])
    approvedComments = commentsRes.docs
    recentPosts = recentRes.docs
  } catch {
    approvedComments = []
    recentPosts = []
  }

  const categories = (post.categories || []).filter(
    (c): c is Category => typeof c === 'object' && c !== null,
  )
  const authorNames = post.populatedAuthors?.length
    ? formatAuthors(post.populatedAuthors)
    : 'MegWah Editorial Team'

  return (
    <article className="pb-20">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      {/* Article Header */}
      <header className="bg-canopy-950 text-white py-16 md:py-24">
        <div className="container max-w-4xl">
          <Link
            href="/our-blogs"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-leaf-400 hover:underline mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Our Blog
          </Link>

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {categories.map((cat) => (
                <span
                  key={cat.id}
                  className="rounded-full bg-leaf-400/20 px-3 py-1 text-xs font-bold text-leaf-400 ring-1 ring-leaf-400/30"
                >
                  {cat.title}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
            {post.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-white/80">
            <span className="inline-flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-leaf-400" />
              {authorNames}
            </span>
            {post.publishedAt && (
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-leaf-400" />
                <time dateTime={post.publishedAt}>{formatDateTime(post.publishedAt)}</time>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Featured Image & Body */}
      <div className="container max-w-4xl mt-10">
        {post.heroImage && typeof post.heroImage === 'object' && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-lg mb-10 bg-earth-100">
            <Media
              resource={post.heroImage}
              fill
              priority
              imgClassName="h-full w-full object-cover"
            />
          </div>
        )}

        <RichText
          className="max-w-none prose-headings:text-canopy-950 dark:prose-headings:text-white prose-p:leading-relaxed"
          data={post.content}
          enableGutter={false}
        />

        {post.allowComments !== false && (
          <CommentSection postId={String(post.id)} initialComments={approvedComments} />
        )}
      </div>

      {/* Recent Stories */}
      {recentPosts.length > 0 && (
        <div className="container mt-20 pt-14 border-t border-border">
          <h2 className="text-2xl md:text-3xl font-extrabold text-canopy-950 dark:text-white mb-8">
            More Stories from MegWah
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((rp) => (
              <PostCard key={rp.id} post={rp} />
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const post = await queryPostBySlug({ slug: decodeURIComponent(slug) })
  return generateMeta({ doc: post })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  try {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'posts',
      draft,
      limit: 1,
      depth: 2,
      pagination: false,
      overrideAccess: draft,
      where: {
        slug: { equals: slug },
      },
    })
    return result.docs?.[0] || null
  } catch {
    return null
  }
})
