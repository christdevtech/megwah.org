import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type {
  ArchiveBlock as ArchiveBlockProps,
  Post,
  Project,
  Report,
} from '@/payload-types'
import RichText from '@/components/RichText'
import { SectionShell } from '@/components/megwah/SectionShell'
import { ProjectCard } from '@/components/megwah/ProjectCard'
import { PostCard } from '@/components/megwah/PostCard'
import { ReportCard } from '@/components/megwah/ReportCard'
import { Button } from '@/components/ui/button'

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: string
  }
> = async (props) => {
  const {
    id,
    categories,
    introContent,
    limit: limitFromProps,
    populateBy,
    relationTo = 'posts',
    selectedDocs,
  } = props

  const limit = limitFromProps || 6
  let posts: Post[] = []
  let projects: Project[] = []
  let reports: Report[] = []

  try {
    if (populateBy === 'collection') {
      const payload = await getPayload({ config: configPromise })

      if (relationTo === 'projects') {
        const res = await payload.find({
          collection: 'projects',
          where: { _status: { equals: 'published' } },
          sort: 'sortOrder',
          depth: 1,
          limit,
        })
        projects = res.docs
      } else if (relationTo === 'reports') {
        const res = await payload.find({
          collection: 'reports',
          where: { _status: { equals: 'published' } },
          sort: '-publishedAt',
          depth: 1,
          limit,
        })
        reports = res.docs
      } else {
        const flattenedCategories = categories?.map((category) =>
          typeof category === 'object' ? category.id : category,
        )
        const res = await payload.find({
          collection: 'posts',
          where: {
            _status: { equals: 'published' },
            ...(flattenedCategories && flattenedCategories.length > 0
              ? { categories: { in: flattenedCategories } }
              : {}),
          },
          sort: '-publishedAt',
          depth: 1,
          limit,
        })
        posts = res.docs
      }
    } else if (selectedDocs?.length) {
      for (const item of selectedDocs) {
        if (typeof item.value !== 'object' || !item.value) continue
        if (item.relationTo === 'projects') projects.push(item.value as Project)
        else if (item.relationTo === 'reports') reports.push(item.value as Report)
        else posts.push(item.value as Post)
      }
    }
  } catch {
    // Offline build fallback
  }

  const isProjects = relationTo === 'projects' || projects.length > 0
  const isReports = relationTo === 'reports' || reports.length > 0

  if (!projects.length && !reports.length && !posts.length) return null

  return (
    <SectionShell
      id={id ? `block-${id}` : undefined}
      theme="light"
      eyebrow={isProjects ? 'Grassroots Action' : isReports ? 'Transparency' : 'Field Stories'}
      heading={
        isProjects
          ? 'Featured Conservation Projects'
          : isReports
            ? 'Annual & Activity Reports'
            : 'Latest News & Stories'
      }
    >
      {introContent && (
        <div className="mb-10 max-w-3xl">
          <RichText data={introContent} enableGutter={false} />
        </div>
      )}

      {isProjects && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="rounded-full px-6 font-bold">
              <Link href="/our-projects">
                View All Projects
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </>
      )}

      {isReports && (
        <div className="grid gap-6 md:grid-cols-2">
          {reports.map((rep) => (
            <ReportCard key={rep.id} report={rep} />
          ))}
        </div>
      )}

      {!isProjects && !isReports && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="rounded-full px-6 font-bold">
              <Link href="/our-blogs">
                Read All Blog Stories
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </>
      )}
    </SectionShell>
  )
}
