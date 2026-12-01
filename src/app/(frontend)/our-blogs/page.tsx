import type { Metadata } from 'next'
import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Category, Post } from '@/payload-types'
import { PageBannerHero } from '@/heros/PageBanner'
import { SectionShell } from '@/components/megwah/SectionShell'
import { BlogsFilterClient } from './BlogsFilterClient'

export const dynamic = 'force-dynamic'

export default async function OurBlogsPage() {
  let posts: Post[] = []
  let categories: Category[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const [postsRes, catsRes] = await Promise.all([
      payload.find({
        collection: 'posts',
        where: { _status: { equals: 'published' } },
        sort: '-publishedAt',
        limit: 60,
        depth: 1,
      }),
      payload.find({
        collection: 'categories',
        sort: 'title',
        limit: 30,
        depth: 0,
      }),
    ])
    posts = postsRes.docs
    categories = catsRes.docs
  } catch {
    posts = []
    categories = []
  }

  return (
    <article>
      <PageBannerHero
        type="pageBanner"
        eyebrow="Field Updates, Voices & Insights"
        heading="Our Blog"
        subheading="Stories from our communities, Young Environmental Ambassadors, Eco-School classrooms, reforestation sites, and international conservation forums."
      />

      <SectionShell theme="light">
        <BlogsFilterClient posts={posts} categories={categories} />
      </SectionShell>
    </article>
  )
}

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = {
  title: 'Our Blog | Meg Wah – My Earth',
  description:
    'Read field updates, youth conservation stories, community restoration milestones, and environmental advocacy news from Meg Wah in Cameroon.',
  openGraph: mergeOpenGraph({
    title: 'Our Blog | Meg Wah – My Earth',
    description:
      'Read field updates, youth conservation stories, community restoration milestones, and environmental advocacy news from Meg Wah in Cameroon.',
    url: '/our-blogs',
  }),
  twitter: {
    card: 'summary_large_image',
    title: 'Our Blog | Meg Wah – My Earth',
    description:
      'Read field updates, youth conservation stories, community restoration milestones, and environmental advocacy news from Meg Wah in Cameroon.',
  },
}
