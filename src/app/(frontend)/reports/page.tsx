import type { Metadata } from 'next'
import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Report } from '@/payload-types'
import { PageBannerHero } from '@/heros/PageBanner'
import { SectionShell } from '@/components/megwah/SectionShell'
import { ReportCard } from '@/components/megwah/ReportCard'

export const dynamic = 'force-dynamic'

export default async function ReportsIndexPage() {
  let reports: Report[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'reports',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 24,
      depth: 1,
    })
    reports = res.docs
  } catch {
    reports = []
  }

  return (
    <article>
      <PageBannerHero
        type="pageBanner"
        eyebrow="Accountability & Transparency"
        heading="Activities & Impact Reports"
        subheading="Download official Meg Wah annual activity reports and explore photographic documentation from our field programs across Cameroon."
      />

      <SectionShell theme="light">
        {reports.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
            Run the content seed from the Payload Admin dashboard (<code>/admin</code>) or{' '}
            <code>pnpm migrate:wp</code> to load the 2023–2024 Activities Report PDF and gallery.
          </div>
        )}
      </SectionShell>
    </article>
  )
}

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = {
  title: 'Activities Reports | Meg Wah – My Earth',
  description:
    'Download Meg Wah’s official annual activity reports and explore field photo highlights from Cameroon.',
  openGraph: mergeOpenGraph({
    title: 'Activities Reports | Meg Wah – My Earth',
    description:
      'Download Meg Wah’s official annual activity reports and explore field photo highlights from Cameroon.',
    url: '/reports',
  }),
  twitter: {
    card: 'summary_large_image',
    title: 'Activities Reports | Meg Wah – My Earth',
    description:
      'Download Meg Wah’s official annual activity reports and explore field photo highlights from Cameroon.',
  },
}
