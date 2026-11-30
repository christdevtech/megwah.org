import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'

const getCachedNavProjects = unstable_cache(
  async () => {
    try {
      const payload = await getPayload({ config: configPromise })
      const res = await payload.find({
        collection: 'projects',
        where: {
          _status: { equals: 'published' },
          showInNav: { equals: true },
        },
        sort: 'sortOrder',
        limit: 20,
        depth: 0,
        select: {
          title: true,
          slug: true,
        },
      })
      return res.docs
    } catch {
      return []
    }
  },
  ['header_nav_projects'],
  { tags: ['nav-projects'] },
)

const getCachedNavReports = unstable_cache(
  async () => {
    try {
      const payload = await getPayload({ config: configPromise })
      const res = await payload.find({
        collection: 'reports',
        where: {
          _status: { equals: 'published' },
          showInNav: { equals: true },
        },
        sort: '-publishedAt',
        limit: 10,
        depth: 0,
        select: {
          title: true,
          slug: true,
          period: true,
        },
      })
      return res.docs
    } catch {
      return []
    }
  },
  ['header_nav_reports'],
  { tags: ['nav-reports'] },
)

export async function Header() {
  const [headerData, siteSettings, projects, reports] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getCachedGlobal('site-settings', 1)(),
    getCachedNavProjects(),
    getCachedNavReports(),
  ])

  return (
    <HeaderClient
      data={headerData}
      siteSettings={siteSettings}
      projects={projects}
      reports={reports}
    />
  )
}
