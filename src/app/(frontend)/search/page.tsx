import type { Metadata } from 'next/types'
import Link from 'next/link'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Search as SearchDoc } from '@/payload-types'
import { Search } from '@/search/Component'
import { PageBannerHero } from '@/heros/PageBanner'
import { SectionShell } from '@/components/megwah/SectionShell'
import { Media } from '@/components/Media'
import PageClient from './page.client'

type Args = {
  searchParams: Promise<{
    q?: string
  }>
}

function getSearchResultHref(doc: SearchDoc): string {
  const col = doc.collectionSlug || doc.doc?.relationTo
  const slug = doc.slug || ''
  if (col === 'projects') return `/our-projects/${slug}`
  if (col === 'reports') return `/reports/${slug}`
  return `/our-blogs/${slug}`
}

function getCollectionBadge(doc: SearchDoc): string {
  const col = doc.collectionSlug || doc.doc?.relationTo
  if (col === 'projects') return 'Project'
  if (col === 'reports') return 'Report'
  return 'Blog Story'
}

export default async function SearchPage({ searchParams: searchParamsPromise }: Args) {
  const { q: query } = await searchParamsPromise
  let results: SearchDoc[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const found = await payload.find({
      collection: 'search',
      depth: 1,
      limit: 24,
      pagination: false,
      ...(query
        ? {
            where: {
              or: [
                { title: { like: query } },
                { 'meta.description': { like: query } },
                { 'meta.title': { like: query } },
                { slug: { like: query } },
              ],
            },
          }
        : {}),
    })
    results = found.docs
  } catch {
    results = []
  }

  return (
    <article>
      <PageClient />
      <PageBannerHero
        type="pageBanner"
        eyebrow="Knowledge & Field Archive"
        heading="Search Meg Wah"
        subheading="Search across all conservation projects, blog stories, and annual activity reports."
      />

      <SectionShell theme="light">
        <div className="max-w-2xl mx-auto mb-12">
          <Search />
        </div>

        {results.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((item) => {
              const href = getSearchResultHref(item)
              const badge = getCollectionBadge(item)
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs hover:shadow-lg transition-all"
                >
                  <Link href={href} className="relative aspect-[16/9] bg-earth-100 block overflow-hidden">
                    {item.meta?.image && typeof item.meta.image === 'object' ? (
                      <Media
                        resource={item.meta.image}
                        fill
                        imgClassName="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-canopy-800/10 text-canopy-800 font-semibold px-4 text-center">
                        {item.title}
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-canopy-950/85 px-3 py-1 text-xs font-bold text-leaf-400">
                      {badge}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-lg font-bold text-card-foreground group-hover:text-canopy-800 dark:group-hover:text-leaf-400">
                      <Link href={href}>{item.meta?.title || item.title}</Link>
                    </h2>
                    {item.meta?.description && (
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground flex-1">
                        {item.meta.description}
                      </p>
                    )}
                    <div className="mt-4 pt-3 border-t border-border/70">
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-canopy-800 dark:text-leaf-400"
                      >
                        Open {badge}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
            {query
              ? `No results found for "${query}". Try searching for agroforestry, eco-camp, or Buea.`
              : 'Enter a keyword above to search projects, blog posts, and reports.'}
          </div>
        )}
      </SectionShell>
    </article>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Search | Meg Wah – My Earth',
    description: 'Search Meg Wah conservation projects, stories, and activity reports.',
  }
}
