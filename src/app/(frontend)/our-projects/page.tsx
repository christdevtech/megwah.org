import type { Metadata } from 'next'
import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Project, ProjectPillar } from '@/payload-types'
import { PageBannerHero } from '@/heros/PageBanner'
import { SectionShell } from '@/components/megwah/SectionShell'
import { ProjectsGridClient } from './ProjectsGridClient'
import { MEGWAH_PILLARS, MEGWAH_PROJECTS } from '@/endpoints/seed/megwahData'

export const dynamic = 'force-dynamic'

export default async function OurProjectsPage() {
  let projects: Project[] = []
  let pillars: ProjectPillar[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const [projectsRes, pillarsRes] = await Promise.all([
      payload.find({
        collection: 'projects',
        where: { _status: { equals: 'published' } },
        sort: 'sortOrder',
        limit: 50,
        depth: 1,
      }),
      payload.find({
        collection: 'project-pillars',
        sort: 'sortOrder',
        limit: 50,
        depth: 0,
      }),
    ])
    projects = projectsRes.docs
    pillars = pillarsRes.docs
  } catch {
    projects = []
    pillars = []
  }

  // Pre-seed preview fallback so /our-projects renders all pillars & 11 initiatives immediately
  if (pillars.length === 0) {
    pillars = MEGWAH_PILLARS.map((p, idx) => ({
      id: p.slug || String(idx + 1),
      title: p.title,
      slug: p.slug,
      description: p.description,
      icon: p.icon,
      sortOrder: p.sortOrder,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    })) as ProjectPillar[]
  }

  if (projects.length === 0) {
    const pillarBySlug = new Map(pillars.map((p) => [p.slug, p]))
    projects = MEGWAH_PROJECTS.map((m, idx) => ({
      id: String(idx + 1),
      title: m.title,
      slug: m.slug,
      pillar: pillarBySlug.get(m.pillar) || m.pillar,
      location: m.location,
      beneficiaries: m.beneficiaries,
      summary: m.summary,
      featuredImage: '',
      content: {
        root: {
          type: 'root',
          children: [],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    })) as Project[]
  }

  return (
    <article>
      <PageBannerHero
        type="pageBanner"
        eyebrow="Field Programs & Conservation Action"
        heading="Our Projects"
        subheading="Explore Meg Wah’s 11 community-rooted initiatives spanning Eco-Schools, Youth Leadership, Agroforestry, Clean Water (WASH), Wildlife Coexistence, and Civic Eco-Tech across Cameroon."
      />

      <SectionShell theme="light">
        <ProjectsGridClient projects={projects} pillars={pillars} />
      </SectionShell>
    </article>
  )
}

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = {
  title: 'Our Projects | Meg Wah – My Earth',
  description:
    'Explore all 11 Meg Wah grassroots conservation, Eco-School, youth leadership, WASH, and agroforestry projects across Cameroon.',
  openGraph: mergeOpenGraph({
    title: 'Our Projects | Meg Wah – My Earth',
    description:
      'Explore all 11 Meg Wah grassroots conservation, Eco-School, youth leadership, WASH, and agroforestry projects across Cameroon.',
    url: '/our-projects',
  }),
  twitter: {
    card: 'summary_large_image',
    title: 'Our Projects | Meg Wah – My Earth',
    description:
      'Explore all 11 Meg Wah grassroots conservation, Eco-School, youth leadership, WASH, and agroforestry projects across Cameroon.',
  },
}
