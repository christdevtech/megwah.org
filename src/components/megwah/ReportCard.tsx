import React from 'react'
import Link from 'next/link'
import { Download, FileText, ArrowUpRight } from 'lucide-react'
import type { Report } from '@/payload-types'
import { Media } from '@/components/Media'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { Button } from '@/components/ui/button'

export const ReportCard: React.FC<{ report: Report }> = ({ report }) => {
  const detailHref = `/reports/${report.slug}`
  const pdfUrl =
    typeof report.pdfDocument === 'object' && report.pdfDocument?.url
      ? getMediaUrl(report.pdfDocument.url, report.pdfDocument.updatedAt)
      : null

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:shadow-lg">
      <Link
        href={detailHref}
        className="relative aspect-[16/9] w-full overflow-hidden bg-canopy-900 block"
      >
        {report.coverImage && typeof report.coverImage === 'object' ? (
          <Media
            resource={report.coverImage}
            imgClassName="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
            fill
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/85 via-canopy-950/30 to-transparent" />
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-leaf-400 px-3 py-1 text-xs font-bold text-canopy-950">
          <FileText className="h-3.5 w-3.5" />
          {report.period}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold text-card-foreground">
          <Link href={detailHref} className="hover:text-canopy-800 dark:hover:text-leaf-400">
            {report.title}
          </Link>
        </h3>
        {report.summary && (
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground flex-1">
            {report.summary}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {pdfUrl && (
            <Button asChild size="sm">
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" download>
                <Download className="mr-1.5 h-4 w-4" />
                Download PDF
              </a>
            </Button>
          )}
          <Button asChild size="sm" variant="outline">
            <Link href={detailHref}>
              View Gallery & Details
              <ArrowUpRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}
