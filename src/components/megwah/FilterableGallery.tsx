'use client'

import React, { useMemo, useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import { Images, Maximize2 } from 'lucide-react'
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

interface Props {
  heading?: string
  albums?: Array<string | GalleryAlbum> | null
  additionalPhotos?: AdditionalGalleryItem[] | null
}

export const FilterableGallery: React.FC<Props> = ({
  heading = 'Project Galleries',
  albums,
  additionalPhotos,
}) => {
  const [activeAlbum, setActiveAlbum] = useState<string>('ALL')
  const [lightboxIndex, setLightboxIndex] = useState<number>(-1)

  const { allPhotos, albumTabs } = useMemo(() => {
    const photos: NormalizedPhoto[] = []
    const seenUrls = new Set<string>()
    const tabCounts = new Map<string, number>()

    const registerPhoto = (media: MediaType, albumTitle: string, caption?: string | null) => {
      if (!media?.url) return
      const fullSrc = getMediaUrl(media.url, media.updatedAt)
      const dedupeKey = `${albumTitle}::${fullSrc}`
      if (seenUrls.has(dedupeKey)) return
      seenUrls.add(dedupeKey)

      photos.push({
        id: `${media.id}-${albumTitle}-${photos.length}`,
        src: fullSrc,
        alt: media.alt || albumTitle,
        caption: caption || undefined,
        albumTitle,
      })
      tabCounts.set(albumTitle, (tabCounts.get(albumTitle) || 0) + 1)
    }

    for (const albumEntry of albums || []) {
      if (typeof albumEntry !== 'object' || !albumEntry) continue
      const title = albumEntry.title || 'Gallery'
      for (const item of albumEntry.images || []) {
        if (typeof item.media === 'object' && item.media) {
          registerPhoto(item.media, title, item.caption)
        }
      }
    }

    for (const extra of additionalPhotos || []) {
      if (typeof extra.image === 'object' && extra.image) {
        const tag = extra.albumTag?.trim() || 'Highlights'
        registerPhoto(extra.image, tag, extra.caption)
      }
    }

    return {
      allPhotos: photos,
      albumTabs: Array.from(tabCounts.entries()).map(([title, count]) => ({ title, count })),
    }
  }, [albums, additionalPhotos])

  const filteredPhotos = useMemo(() => {
    if (activeAlbum === 'ALL') {
      // Deduplicate across albums when viewing "All"
      const uniqueBySrc = new Map<string, NormalizedPhoto>()
      for (const p of allPhotos) {
        if (!uniqueBySrc.has(p.src)) uniqueBySrc.set(p.src, p)
      }
      return Array.from(uniqueBySrc.values())
    }
    return allPhotos.filter((p) => p.albumTitle === activeAlbum)
  }, [activeAlbum, allPhotos])

  if (allPhotos.length === 0) return null

  return (
    <section className="mt-14 pt-12 border-t border-border">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-leaf-600 dark:text-leaf-400 mb-2">
            <Images className="h-4 w-4" />
            Field Documentation
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-canopy-950 dark:text-white">
            {heading}
          </h2>
        </div>

        {albumTabs.length > 1 && (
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
                'rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer',
                activeAlbum === 'ALL'
                  ? 'bg-canopy-800 text-white shadow-sm'
                  : 'bg-earth-100 text-foreground hover:bg-earth-200 dark:bg-card dark:hover:bg-accent',
              )}
            >
              All ({filteredPhotos.length})
            </button>
            {albumTabs.map((tab) => (
              <button
                key={tab.title}
                type="button"
                role="tab"
                aria-selected={activeAlbum === tab.title}
                onClick={() => setActiveAlbum(tab.title)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer',
                  activeAlbum === tab.title
                    ? 'bg-canopy-800 text-white shadow-sm'
                    : 'bg-earth-100 text-foreground hover:bg-earth-200 dark:bg-card dark:hover:bg-accent',
                )}
              >
                {tab.title} ({tab.count})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredPhotos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightboxIndex(index)}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-earth-100 ring-1 ring-border focus-visible:outline-2 focus-visible:outline-leaf-600 cursor-pointer text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-canopy-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
              <span className="text-xs font-medium text-white line-clamp-1">
                {photo.caption || photo.albumTitle}
              </span>
              <Maximize2 className="h-4 w-4 text-leaf-400 shrink-0" />
            </div>
          </button>
        ))}
      </div>

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={filteredPhotos.map((p) => ({
          src: p.src,
          alt: p.alt,
          title: p.caption || p.albumTitle,
        }))}
      />
    </section>
  )
}
