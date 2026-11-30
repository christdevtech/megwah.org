'use client'

import React, { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Project, ProjectPillar } from '@/payload-types'
import { ProjectCard } from '@/components/megwah/ProjectCard'
import { Input } from '@/components/ui/input'
import { cn } from '@/utilities/ui'

const getProjectPillarId = (pillar: Project['pillar']): string | null => {
  if (!pillar) return null
  return typeof pillar === 'object' ? pillar.id : pillar
}

export const ProjectsGridClient: React.FC<{
  projects: Project[]
  pillars: ProjectPillar[]
}> = ({ projects, pillars }) => {
  const [selectedPillar, setSelectedPillar] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = useMemo(() => {
    return projects.filter((proj) => {
      const matchesPillar =
        selectedPillar === 'ALL' || getProjectPillarId(proj.pillar) === selectedPillar
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        (proj.summary || '').toLowerCase().includes(q) ||
        (proj.location || '').toLowerCase().includes(q)
      return matchesPillar && matchesQuery
    })
  }, [projects, selectedPillar, searchQuery])

  return (
    <div>
      {/* Filter Controls */}
      <div className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter projects by pillar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedPillar === 'ALL'}
            onClick={() => setSelectedPillar('ALL')}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer',
              selectedPillar === 'ALL'
                ? 'bg-canopy-800 text-white shadow-sm'
                : 'bg-earth-100 text-foreground hover:bg-earth-200 dark:bg-card',
            )}
          >
            All Pillars ({projects.length})
          </button>
          {pillars.map((pillar) => {
            const count = projects.filter((p) => getProjectPillarId(p.pillar) === pillar.id).length
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={selectedPillar === pillar.id}
                onClick={() => setSelectedPillar(pillar.id)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer',
                  selectedPillar === pillar.id
                    ? 'bg-canopy-800 text-white shadow-sm'
                    : 'bg-earth-100 text-foreground hover:bg-earth-200 dark:bg-card',
                )}
              >
                {pillar.title} ({count})
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter projects..."
            className="pl-10 rounded-full"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
          No projects matched your current filter.
        </div>
      )}
    </div>
  )
}
