import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const pages = await payload.find({
      collection: 'pages',
      draft: false,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    return (
      pages.docs
        ?.filter((doc) => doc.slug && doc.slug !== 'home')
        .map(({ slug }) => ({ slug: [slug!] })) || []
    )
  } catch {
    return []
  }
}

type Args = {
  params: Promise<{
    slug?: string[]
  }>
}

function isLegacyWpDatePost(segments: string[]): string | null {
  if (segments.length !== 4) return null
  const [year, month, day, postSlug] = segments
  if (/^\d{4}$/.test(year) && /^\d{1,2}$/.test(month) && /^\d{1,2}$/.test(day) && postSlug) {
    return decodeURIComponent(postSlug)
  }
  return null
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug: rawSegments = ['home'] } = await paramsPromise
  const segments = Array.isArray(rawSegments) ? rawSegments : [rawSegments]

  const legacyPostSlug = isLegacyWpDatePost(segments)
  if (legacyPostSlug) {
    permanentRedirect(`/our-blogs/${encodeURIComponent(legacyPostSlug)}`)
  }

  if (segments.length > 1) {
    const multiSegmentUrl = '/' + segments.map((s) => decodeURIComponent(s)).join('/')
    return <PayloadRedirects url={multiSegmentUrl} />
  }

  const decodedSlug = decodeURIComponent(segments[0] || 'home')
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
  })

  if (!page && decodedSlug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <article>
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug: rawSegments = ['home'] } = await paramsPromise
  const segments = Array.isArray(rawSegments) ? rawSegments : [rawSegments]
  if (segments.length !== 1) {
    return {}
  }

  const decodedSlug = decodeURIComponent(segments[0] || 'home')
  const page =
    (await queryPageBySlug({
      slug: decodedSlug,
    })) ||
    (decodedSlug === 'home'
      ? (homeStatic as Partial<RequiredDataFromCollectionSlug<'pages'>>)
      : null)

  return generateMeta({ doc: page })
}

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  try {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'pages',
      draft,
      limit: 1,
      pagination: false,
      overrideAccess: draft,
      where: {
        slug: {
          equals: slug,
        },
      },
    })

    return result.docs?.[0] || null
  } catch {
    return null
  }
})
