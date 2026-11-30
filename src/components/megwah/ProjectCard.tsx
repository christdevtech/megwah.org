import React from 'react'
import Link from 'next/link'
import { ArrowUpRight, MapPin } from 'lucide-react'
import type { Project } from '@/payload-types'
import { Media } from '@/components/Media'

const PILLAR_LABELS: Record<Project['pillar'], string> = {
  'eco-school': 'Eco-School',
  'youth-leadership': 'Youth Leadership',
  'community-intervention': 'Community Intervention',
  'policy-advocacy': 'Policy Advocacy',
}

export const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const href = `/our-projects/${project.slug}`
  const pillarLabel = PILLAR_LABELS[project.pillar] || 'Conservation'

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={href} className="relative aspect-[16/10] w-full overflow-hidden bg-earth-100 block">
        {project.featuredImage && typeof project.featuredImage === 'object' ? (
          <Media
            resource={project.featuredImage}
            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            fill
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-canopy-900/10 text-canopy-800 font-semibold">
            {project.title}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/65 via-transparent to-transparent" />
        <span className="absolute top-3.5 left-3.5 inline-flex items-center rounded-full bg-canopy-950/85 px-3 py-1 text-xs font-semibold text-leaf-400 backdrop-blur-xs">
          {pillarLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        {project.location && (
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-leaf-600" />
            <span className="line-clamp-1">{project.location}</span>
          </div>
        )}

        <h3 className="text-xl font-bold tracking-tight text-card-foreground group-hover:text-canopy-800 dark:group-hover:text-leaf-400 transition-colors">
          <Link href={href}>{project.title}</Link>
        </h3>

        {project.summary && (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground flex-1">
            {project.summary}
          </p>
        )}

        <div className="mt-5 pt-4 border-t border-border/70 flex items-center justify-between">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-canopy-800 dark:text-leaf-400 group-hover:gap-2 transition-all"
          >
            Explore Project
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}
