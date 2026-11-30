import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { ExternalLink } from 'lucide-react'

import type { Partner, PartnersCarouselBlock as PartnersCarouselBlockProps } from '@/payload-types'
import { SectionShell } from '@/components/megwah/SectionShell'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { MEGWAH_PARTNERS } from '@/endpoints/seed/megwahData'

export const PartnersCarouselBlockComponent: React.FC<PartnersCarouselBlockProps> = async ({
  eyebrow,
  heading,
  subtitle,
}) => {
  let partners: Partner[] = []
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'partners',
      where: { featuredOnHome: { equals: true } },
      sort: 'sortOrder',
      limit: 24,
      depth: 1,
    })
    partners = res.docs
  } catch {
    partners = []
  }

  const items =
    partners.length > 0
      ? partners.map((p) => ({
          name: p.name,
          href: p.websiteUrl || '#',
          logoSrc:
            typeof p.logo === 'object' && p.logo?.url
              ? getMediaUrl(p.logo.url, p.logo.updatedAt)
              : null,
        }))
      : MEGWAH_PARTNERS.map((p) => ({
          name: p.name,
          href: p.websiteUrl,
          logoSrc: p.logoUrl,
        }))

  return (
    <SectionShell
      theme="earth"
      align="center"
      eyebrow={eyebrow}
      heading={heading}
      subtitle={subtitle}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.map((partner, idx) => (
          <a
            key={idx}
            href={partner.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col items-center justify-center rounded-2xl border border-border bg-white p-6 h-36 shadow-xs hover:-translate-y-0.5 hover:shadow-md hover:border-leaf-600/40 transition-all"
          >
            {partner.logoSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={partner.logoSrc}
                alt={partner.name}
                loading="lazy"
                className="max-h-16 max-w-[170px] object-contain transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="text-center text-sm font-bold text-canopy-900">{partner.name}</span>
            )}
            <span className="mt-2.5 text-[11px] font-semibold text-muted-foreground group-hover:text-canopy-800 inline-flex items-center gap-1 text-center line-clamp-1">
              {partner.name}
              <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            </span>
          </a>
        ))}
      </div>
    </SectionShell>
  )
}
