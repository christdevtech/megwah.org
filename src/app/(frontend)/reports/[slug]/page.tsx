import type { Metadata } from 'next'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { ArrowLeft, Download, FileText } from 'lucide-react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import RichText from '@/components/RichText'
import { FilterableGallery } from '@/components/megwah/FilterableGallery'
import { Button } from '@/components/ui/button'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { generateMeta } from '@/utilities/generateMeta'
import { REPORT_2023_2024_PDF_URL } from '@/endpoints/seed/megwahData'

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const reports = await payload.find({
      collection: 'reports',
      draft: false,
      limit: 100,
      overrideAccess: false,
      pagination: false,
      select: { slug: true },
    })
    return reports.docs.map(({ slug }) => ({ slug: slug || '' })).filter((r) => Boolean(r.slug))
  } catch {
    return []
  }
}

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function ReportDetailPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const url = `/reports/${decodedSlug}`

  const report = await queryReportBySlug({ slug: decodedSlug })

  if (!report) {
    return <PayloadRedirects url={url} />
  }

  const pdfUrl =
    typeof report.pdfDocument === 'object' && report.pdfDocument?.url
      ? getMediaUrl(report.pdfDocument.url, report.pdfDocument.updatedAt)
      : REPORT_2023_2024_PDF_URL

  return (
    <article className="pb-20">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      {/* Report Header & Primary Download CTA */}
      <header className="bg-canopy-950 text-white py-20 md:py-24">
        <div className="container max-w-4xl">
          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-leaf-400 hover:underline mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Reports & Publications
          </Link>

          <div className="inline-flex items-center gap-2 rounded-full bg-leaf-400/20 px-3.5 py-1 text-xs font-bold text-leaf-400 ring-1 ring-leaf-400/30 mb-4 ml-3">
            <FileText className="h-3.5 w-3.5" />
            {report.period}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
            {report.title}
          </h1>

          {report.summary && (
            <p className="mt-4 text-base md:text-lg text-white/80 leading-relaxed max-w-3xl">
              {report.summary}
            </p>
          )}

          <div className="mt-8">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-leaf-400 hover:bg-leaf-500 text-canopy-950 dark:bg-leaf-400 dark:hover:bg-leaf-500 dark:text-canopy-950 font-extrabold px-8 shadow-lg"
            >
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" download>
                <Download className="mr-2 h-5 w-5" />
                Click Here to Download Report (PDF)
              </a>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mt-14">
        {report.content && (
          <div className="max-w-3xl mb-10">
            <RichText data={report.content} enableGutter={false} />
          </div>
        )}

        <FilterableGallery
          heading="Activity Highlights Gallery"
          albums={report.galleryAlbums}
          additionalPhotos={report.highlightPhotos?.map((hp) => ({
            image: hp.image,
            caption: hp.caption,
          }))}
        />

        {/* Bottom Download Callout */}
        <div className="mt-16 rounded-3xl bg-earth-100 dark:bg-card border border-border p-8 md:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-canopy-950 dark:text-white">
              Read the Complete {report.period} Report
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Download the full illustrated PDF publication for detailed project metrics and stories.
            </p>
          </div>
          <Button asChild size="lg" className="rounded-full font-bold px-7 shrink-0">
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" download>
              <Download className="mr-2 h-4 w-4" />
              Download PDF Report
            </a>
          </Button>
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const report = await queryReportBySlug({ slug: decodeURIComponent(slug) })
  return generateMeta({ doc: report })
}

const queryReportBySlug = cache(async ({ slug }: { slug: string }) => {
  try {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'reports',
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
