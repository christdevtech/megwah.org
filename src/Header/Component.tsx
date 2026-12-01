import React, { cache } from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'

const getNavProjects = cache(async () => {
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
})

const getNavReports = cache(async () => {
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
})

export async function Header() {
  const [headerData, siteSettings, projects, reports] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getCachedGlobal('site-settings', 1)(),
    getNavProjects(),
    getNavReports(),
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
