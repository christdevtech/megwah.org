import type { Metadata } from 'next'
import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Project } from '@/payload-types'
import { PageBannerHero } from '@/heros/PageBanner'
import { SectionShell } from '@/components/megwah/SectionShell'
import { ProjectsGridClient } from './ProjectsGridClient'
import { MEGWAH_PROJECTS } from '@/endpoints/seed/megwahData'

export const revalidate = 600

export default async function OurProjectsPage() {
  let projects: Project[] = []

  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'projects',
      where: { _status: { equals: 'published' } },
      sort: 'sortOrder',
      limit: 50,
      depth: 1,
    })
    projects = res.docs
  } catch {
    projects = []
  }

  // Pre-seed preview fallback so /our-projects renders all 11 initiatives immediately
  if (projects.length === 0) {
    projects = MEGWAH_PROJECTS.map((m, idx) => ({
      id: String(idx + 1),
      title: m.title,
      slug: m.slug,
      pillar: m.pillar,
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
        subheading="Explore MegWah’s 11 community-rooted initiatives spanning Eco-Schools, Youth Leadership, Agroforestry, Clean Water (WASH), Wildlife Coexistence, and Civic Eco-Tech across Cameroon."
      />

      <SectionShell theme="light">
        <ProjectsGridClient projects={projects} />
      </SectionShell>
    </article>
  )
}

export const metadata: Metadata = {
  title: 'Our Projects | MegWah – My Earth',
  description:
    'Explore all 11 MegWah grassroots conservation, Eco-School, youth leadership, WASH, and agroforestry projects across Cameroon.',
}
