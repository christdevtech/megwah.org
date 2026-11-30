import type { Metadata } from 'next'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { ArrowLeft, Heart, MapPin, Users } from 'lucide-react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Partner, Project } from '@/payload-types'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { FilterableGallery } from '@/components/megwah/FilterableGallery'
import { ProjectCard } from '@/components/megwah/ProjectCard'
import { Button } from '@/components/ui/button'
import { generateMeta } from '@/utilities/generateMeta'

const PILLAR_LABELS: Record<Project['pillar'], string> = {
  'eco-school': 'Eco-School',
  'youth-leadership': 'Youth Leadership Training',
  'community-intervention': 'Community Intervention',
  'policy-advocacy': 'Policy Advocacy',
}

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const projects = await payload.find({
      collection: 'projects',
      draft: false,
      limit: 200,
      overrideAccess: false,
      pagination: false,
      select: { slug: true },
    })
    return projects.docs.map(({ slug }) => ({ slug: slug || '' })).filter((p) => Boolean(p.slug))
  } catch {
    return []
  }
}

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function ProjectDetailPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const url = `/our-projects/${decodedSlug}`

  const project = await queryProjectBySlug({ slug: decodedSlug })

  if (!project) {
    return <PayloadRedirects url={url} />
  }

  let moreProjects: Project[] = []
  try {
    const payload = await getPayload({ config: configPromise })
    const related = await payload.find({
      collection: 'projects',
      where: {
        _status: { equals: 'published' },
        id: { not_equals: project.id },
      },
      limit: 3,
      depth: 1,
    })
    moreProjects = related.docs
  } catch {
    moreProjects = []
  }

  const partners = (project.partners || []).filter(
    (p): p is Partner => typeof p === 'object' && p !== null,
  )

  return (
    <article className="pb-20">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      {/* Project Hero */}
      <header className="relative bg-canopy-950 text-white py-20 md:py-28 overflow-hidden">
        {project.featuredImage && typeof project.featuredImage === 'object' && (
          <div className="absolute inset-0 z-0">
            <Media
              resource={project.featuredImage}
              fill
              priority
              imgClassName="h-full w-full object-cover opacity-35"
            />
          </div>
        )}
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-canopy-950 via-canopy-950/85 to-canopy-950/55" />

        <div className="container relative z-10">
          <Link
            href="/our-projects"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-leaf-400 hover:underline mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All MegWah Projects
          </Link>

          <div className="max-w-4xl space-y-4">
            <span className="inline-block rounded-full bg-leaf-400/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-leaf-400 ring-1 ring-leaf-400/35">
              {PILLAR_LABELS[project.pillar] || 'Conservation'}
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-white">
              {project.title}
            </h1>

            {project.summary && (
              <p className="text-base md:text-lg text-white/85 leading-relaxed max-w-3xl">
                {project.summary}
              </p>
            )}

            <div className="pt-3 flex flex-wrap items-center gap-6 text-sm text-white/80">
              {project.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-leaf-400" />
                  {project.location}
                </span>
              )}
              {project.beneficiaries && (
                <span className="inline-flex items-center gap-2">
                  <Users className="h-4 w-4 text-leaf-400" />
                  {project.beneficiaries}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content & Sidebar */}
      <div className="container mt-14">
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8">
            <RichText
              className="max-w-none prose-headings:text-canopy-950 dark:prose-headings:text-white prose-p:leading-relaxed"
              data={project.content}
              enableGutter={false}
            />
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="rounded-2xl bg-canopy-900 text-white p-6 space-y-4 shadow-md">
              <h2 className="text-lg font-extrabold">Support This Project</h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Help MegWah expand {project.title} to reach more communities, schools, and fragile
                ecosystems in Cameroon.
              </p>
              <Button
                asChild
                className="w-full rounded-full bg-leaf-500 hover:bg-leaf-400 text-canopy-950 font-extrabold"
              >
                <Link href="/donate">
                  <Heart className="mr-1.5 h-4 w-4 fill-current" />
                  Donate to MegWah
                </Link>
              </Button>
            </div>

            {partners.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Supporting Partners
                </h3>
                <ul className="space-y-2 text-sm font-semibold text-card-foreground">
                  {partners.map((partner) => (
                    <li key={partner.id}>
                      {partner.websiteUrl ? (
                        <a
                          href={partner.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-canopy-800 dark:hover:text-leaf-400 hover:underline"
                        >
                          {partner.name}
                        </a>
                      ) : (
                        partner.name
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {/* Multi-Album Filterable Lightbox Gallery */}
        <FilterableGallery
          heading="Project Galleries"
          albums={project.galleryAlbums}
          additionalPhotos={project.additionalImages}
        />

        {/* More Projects */}
        {moreProjects.length > 0 && (
          <section className="mt-20 pt-14 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-extrabold text-canopy-950 dark:text-white mb-8">
              Explore More MegWah Projects
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {moreProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const project = await queryProjectBySlug({ slug: decodeURIComponent(slug) })
  return generateMeta({ doc: project })
}

const queryProjectBySlug = cache(async ({ slug }: { slug: string }) => {
  try {
    const { isEnabled: draft } = await draftMode()
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'projects',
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
