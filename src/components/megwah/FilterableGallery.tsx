'use client'

import React, { useMemo, useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import { Calendar, FolderOpen, Grid, Images, Layers, Maximize2 } from 'lucide-react'
import type { GalleryAlbum, Media as MediaType } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

export interface AdditionalGalleryItem {
  image: string | MediaType
  albumTag?: string | null
  caption?: string | null
}

interface NormalizedPhoto {
  id: string
  src: string
  alt: string
  caption?: string
  albumTitle: string
}

interface AlbumGroup {
  title: string
  description?: string | null
  eventDate?: string | null
  photos: NormalizedPhoto[]
}

interface Props {
  heading?: string
  albums?: Array<string | GalleryAlbum> | null
  additionalPhotos?: AdditionalGalleryItem[] | null
}

function formatAlbumDate(dateStr?: string | null): string | null {
  if (!dateStr) return null
  try {
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return null
    return d.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return null
  }
}

export const FilterableGallery: React.FC<Props> = ({
  heading = 'Project Galleries',
  albums,
  additionalPhotos,
}) => {
  const [activeAlbum, setActiveAlbum] = useState<string>('ALL')
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grouped')
  const [lightboxState, setLightboxState] = useState<{
    slides: Array<{ src: string; alt: string; title: string }>
    index: number
  } | null>(null)

  const { allPhotos, uniqueAllPhotos, albumGroups } = useMemo(() => {
    const photos: NormalizedPhoto[] = []
    const seenPerAlbum = new Set<string>()
    const groupMap = new Map<string, AlbumGroup>()

    const ensureGroup = (
      title: string,
      description?: string | null,
      eventDate?: string | null,
    ): AlbumGroup => {
      const existing = groupMap.get(title)
      if (existing) {
        if (!existing.description && description) existing.description = description
        if (!existing.eventDate && eventDate) existing.eventDate = eventDate
        return existing
      }
      const created: AlbumGroup = {
        title,
        description: description || null,
        eventDate: eventDate || null,
        photos: [],
      }
      groupMap.set(title, created)
      return created
    }

    const registerPhoto = (
      media: MediaType,
      albumTitle: string,
      caption?: string | null,
      description?: string | null,
      eventDate?: string | null,
    ) => {
      if (!media?.url) return
      const fullSrc = getMediaUrl(media.url, media.updatedAt)
      const dedupeKey = `${albumTitle}::${fullSrc}`
      if (seenPerAlbum.has(dedupeKey)) return
      seenPerAlbum.add(dedupeKey)

      const photo: NormalizedPhoto = {
        id: `${media.id}-${albumTitle}-${photos.length}`,
        src: fullSrc,
        alt: media.alt || albumTitle,
        caption: caption || undefined,
        albumTitle,
      }
      photos.push(photo)
      const group = ensureGroup(albumTitle, description, eventDate)
      group.photos.push(photo)
    }

    for (const albumEntry of albums || []) {
      if (typeof albumEntry !== 'object' || !albumEntry) continue
      const title = albumEntry.title || 'Gallery'
      for (const item of albumEntry.images || []) {
        if (typeof item.media === 'object' && item.media) {
          registerPhoto(
            item.media,
            title,
            item.caption,
            albumEntry.description,
            albumEntry.eventDate,
          )
        }
      }
    }

    for (const extra of additionalPhotos || []) {
      if (typeof extra.image === 'object' && extra.image) {
        const tag = extra.albumTag?.trim() || 'Highlights'
        registerPhoto(extra.image, tag, extra.caption)
      }
    }

    const uniqueBySrc = new Map<string, NormalizedPhoto>()
    for (const p of photos) {
      if (!uniqueBySrc.has(p.src)) uniqueBySrc.set(p.src, p)
    }

    return {
      allPhotos: photos,
      uniqueAllPhotos: Array.from(uniqueBySrc.values()),
      albumGroups: Array.from(groupMap.values()).filter((g) => g.photos.length > 0),
    }
  }, [albums, additionalPhotos])

  const visibleGroups = useMemo(() => {
    if (activeAlbum === 'ALL') return albumGroups
    return albumGroups.filter((g) => g.title === activeAlbum)
  }, [activeAlbum, albumGroups])

  const openLightbox = (photosList: NormalizedPhoto[], index: number) => {
    setLightboxState({
      slides: photosList.map((p) => ({
        src: p.src,
        alt: p.alt,
        title: p.caption ? `${p.caption} — ${p.albumTitle}` : p.albumTitle,
      })),
      index,
    })
  }

  if (allPhotos.length === 0) return null

  const hasMultipleGroups = albumGroups.length > 1
  const showGroupedSections =
    (hasMultipleGroups && activeAlbum === 'ALL' && viewMode === 'grouped') ||
    (hasMultipleGroups && activeAlbum !== 'ALL')

  return (
    <section className="mt-14 pt-12 border-t border-border">
      {/* Header & Controls Bar */}
      <div className="flex flex-col gap-5 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-leaf-600 dark:text-leaf-400 mb-2">
              <Images className="h-4 w-4" />
              Field Documentation
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-canopy-950 dark:text-white">
              {heading}
            </h2>
          </div>

          {/* View Mode Toggle when multiple albums exist and "ALL" is active */}
          {hasMultipleGroups && activeAlbum === 'ALL' && (
            <div
              className="inline-flex items-center rounded-xl border border-border bg-earth-100/80 dark:bg-card p-1 self-start md:self-auto"
              role="group"
              aria-label="Gallery layout view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer',
                  viewMode === 'grouped'
                    ? 'bg-canopy-800 text-white shadow-xs dark:bg-leaf-400 dark:text-canopy-950'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Layers className="h-3.5 w-3.5" />
                Grouped by Album ({albumGroups.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer',
                  viewMode === 'grid'
                    ? 'bg-canopy-800 text-white shadow-xs dark:bg-leaf-400 dark:text-canopy-950'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Grid className="h-3.5 w-3.5" />
                All Photos ({uniqueAllPhotos.length})
              </button>
            </div>
          )}
        </div>

        {/* Album Filter Pills */}
        {hasMultipleGroups && (
          <div
            role="tablist"
            aria-label="Filter gallery by album"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeAlbum === 'ALL'}
              onClick={() => setActiveAlbum('ALL')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer border',
                activeAlbum === 'ALL'
                  ? 'bg-canopy-800 text-white border-canopy-800 shadow-xs dark:bg-leaf-400 dark:text-canopy-950 dark:border-leaf-400'
                  : 'bg-card text-foreground border-border hover:border-canopy-700/40 hover:bg-earth-100/70 dark:hover:bg-accent',
              )}
            >
              <span>All Albums</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none',
                  activeAlbum === 'ALL'
                    ? 'bg-white/20 text-white dark:bg-canopy-950/20 dark:text-canopy-950'
                    : 'bg-earth-100 text-muted-foreground dark:bg-white/10',
                )}
              >
                {uniqueAllPhotos.length}
              </span>
            </button>
            {albumGroups.map((group) => {
              const isSelected = activeAlbum === group.title
              return (
                <button
                  key={group.title}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveAlbum(group.title)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer border',
                    isSelected
                      ? 'bg-canopy-800 text-white border-canopy-800 shadow-xs dark:bg-leaf-400 dark:text-canopy-950 dark:border-leaf-400'
                      : 'bg-card text-foreground border-border hover:border-canopy-700/40 hover:bg-earth-100/70 dark:hover:bg-accent',
                  )}
                >
                  <FolderOpen className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  <span>{group.title}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none',
                      isSelected
                        ? 'bg-white/20 text-white dark:bg-canopy-950/20 dark:text-canopy-950'
                        : 'bg-earth-100 text-muted-foreground dark:bg-white/10',
                    )}
                  >
                    {group.photos.length}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Mode 1: Grouped by Album Sections */}
      {showGroupedSections ? (
        <div className="space-y-8">
          {visibleGroups.map((group, groupIdx) => {
            const formattedDate = formatAlbumDate(group.eventDate)
            return (
              <div
                key={group.title}
                className="rounded-3xl border border-border bg-earth-100/40 dark:bg-card/60 p-5 sm:p-7 shadow-xs"
              >
                {/* Album Group Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-border/80">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-canopy-800 text-leaf-400 shadow-xs">
                      <FolderOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-leaf-600 dark:text-leaf-400">
                          Album {groupIdx + 1}
                        </span>
                        {formattedDate && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-card border border-border px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {formattedDate}
                          </span>
                        )}
                        <span className="inline-flex items-center rounded-full bg-canopy-800/10 dark:bg-leaf-400/15 px-2.5 py-0.5 text-[11px] font-bold text-canopy-800 dark:text-leaf-400">
                          {group.photos.length} {group.photos.length === 1 ? 'Photo' : 'Photos'}
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-canopy-950 dark:text-white">
                        {group.title}
                      </h3>
                      {group.description && (
                        <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-3xl">
                          {group.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openLightbox(group.photos, 0)}
                    className="inline-flex items-center gap-2 self-start sm:self-center shrink-0 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-xs hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    View Album Slideshow
                  </button>
                </div>

                {/* Album Photo Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {group.photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => openLightbox(group.photos, index)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-earth-100 dark:bg-canopy-950 ring-1 ring-border shadow-xs hover:shadow-md hover:ring-leaf-600/60 focus-visible:outline-2 focus-visible:outline-leaf-600 transition-all cursor-pointer text-left"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-canopy-950/70 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white/90">
                        {index + 1} / {group.photos.length}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/80 via-canopy-950/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5">
                        <span className="text-xs font-semibold text-white line-clamp-2 pr-2">
                          {photo.caption || photo.albumTitle}
                        </span>
                        <Maximize2 className="h-4 w-4 text-leaf-400 shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Mode 2: Unified Grid (Single Album or "All Photos" Grid Mode) */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {uniqueAllPhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(uniqueAllPhotos, index)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-earth-100 dark:bg-canopy-950 ring-1 ring-border shadow-xs hover:shadow-md hover:ring-leaf-600/60 focus-visible:outline-2 focus-visible:outline-leaf-600 transition-all cursor-pointer text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {hasMultipleGroups && (
                <span className="absolute top-2.5 left-2.5 max-w-[75%] truncate rounded-full bg-canopy-950/75 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold text-leaf-400">
                  {photo.albumTitle}
                </span>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/80 via-canopy-950/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3.5">
                <span className="text-xs font-semibold text-white line-clamp-2 pr-2">
                  {photo.caption || photo.albumTitle}
                </span>
                <Maximize2 className="h-4 w-4 text-leaf-400 shrink-0" />
              </div>
            </button>
          ))}
        </div>
      )}

      <Lightbox
        open={Boolean(lightboxState)}
        close={() => setLightboxState(null)}
        index={lightboxState?.index ?? 0}
        slides={lightboxState?.slides ?? []}
      />
    </section>
  )
}
