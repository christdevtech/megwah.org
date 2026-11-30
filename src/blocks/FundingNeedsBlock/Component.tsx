import React from 'react'
import Link from 'next/link'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { ArrowRight, Globe2, HeartHandshake } from 'lucide-react'

import type { FundingNeed, FundingNeedsBlockProps } from '@/payload-types'
import { Media } from '@/components/Media'
import { CMSLink } from '@/components/Link'
import { Button } from '@/components/ui/button'
import { SectionShell } from '@/components/megwah/SectionShell'

export const FundingNeedsBlockComponent: React.FC<FundingNeedsBlockProps> = async ({
  eyebrow,
  heading,
  intro,
  showAmbassadorBanner,
  ambassadorHeading,
  ambassadorDescription,
  ambassadorLink,
}) => {
  let needs: FundingNeed[] = []
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'funding-needs',
      where: { status: { equals: 'active' } },
      sort: 'sortOrder',
      limit: 12,
      depth: 1,
    })
    needs = res.docs
  } catch {
    needs = []
  }

  return (
    <SectionShell theme="light" eyebrow={eyebrow} heading={heading} subtitle={intro}>
      {needs.length > 0 && (
        <div className="grid gap-8 md:grid-cols-2">
          {needs.map((need, idx) => {
            const pct =
              need.targetAmountUSD > 0
                ? Math.min(Math.round(((need.raisedAmountUSD || 0) / need.targetAmountUSD) * 100), 100)
                : 0
            return (
              <article
                key={need.id || idx}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
              >
                <div className="relative aspect-[16/9] w-full bg-earth-100 overflow-hidden">
                  {need.image && typeof need.image === 'object' && (
                    <Media
                      resource={need.image}
                      fill
                      imgClassName="h-full w-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/75 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 rounded-full bg-leaf-400 px-3.5 py-1 text-xs font-black text-canopy-950 shadow-sm">
                    Goal: ${need.targetAmountUSD.toLocaleString('en-US')} USD
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-leaf-600 mb-2">
                    <HeartHandshake className="h-4 w-4" />
                    Priority Appeal #{idx + 1}
                  </div>
                  <h3 className="text-2xl font-extrabold text-card-foreground">{need.title}</h3>
                  <p className="mt-3 text-sm md:text-base leading-relaxed text-muted-foreground flex-1">
                    {need.summary}
                  </p>

                  {pct > 0 && (
                    <div className="mt-5">
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <span>${(need.raisedAmountUSD || 0).toLocaleString('en-US')} raised</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-earth-100 overflow-hidden">
                        <div className="h-full bg-leaf-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}

                  <div className="mt-6">
                    <Button asChild className="rounded-full font-bold">
                      <Link href="#donate-section">
                        {need.ctaLabel || 'Fund This Need'}
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Ambassador Banner */}
      {showAmbassadorBanner && (
        <div className="mt-14 rounded-3xl bg-canopy-900 text-white p-8 md:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-leaf-400">
              <Globe2 className="h-4 w-4" />
              Global Solidarity Network
            </span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-white">
              {ambassadorHeading || 'Become a Meg Wah Ambassador'}
            </h3>
            {ambassadorDescription && (
              <p className="text-sm md:text-base leading-relaxed text-white/85">
                {ambassadorDescription}
              </p>
            )}
          </div>
          {ambassadorLink && (
            <div className="shrink-0">
              <CMSLink
                {...ambassadorLink}
                appearance={ambassadorLink.appearance || 'default'}
                size="lg"
                className="rounded-full bg-leaf-400 hover:bg-leaf-500 text-canopy-950 dark:bg-leaf-400 dark:hover:bg-leaf-500 dark:text-canopy-950 font-extrabold px-7 shadow-md"
              />
            </div>
          )}
        </div>
      )}
    </SectionShell>
  )
}
