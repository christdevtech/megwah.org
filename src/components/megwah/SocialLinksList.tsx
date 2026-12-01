import React from 'react'
import { ExternalLink } from 'lucide-react'
import type { SiteSetting } from '@/payload-types'
import { MegwahIcon } from '@/components/megwah/icons/MegwahIcon'
import { cn } from '@/utilities/ui'

type SocialLinkItem = NonNullable<SiteSetting['socialLinks']>[number]

const FALLBACK_SOCIAL_LINKS: SocialLinkItem[] = [
  { platform: 'facebook', label: 'Facebook', url: 'https://web.facebook.com/megwah.org/' },
  {
    platform: 'youtube',
    label: 'YouTube',
    url: 'https://www.youtube.com/channel/UCa-gmb-ZDsG9fIuMrh6g4Yw',
  },
]

interface SocialLinksListProps {
  socialLinks?: SiteSetting['socialLinks']
  variant?: 'compact' | 'circle' | 'surface-circle' | 'pill'
  className?: string
  ariaLabel?: string
}

/**
 * Single reusable social-links renderer driven directly by `SiteSettings.socialLinks`.
 * Always renders the icon selected in the backend `platform` IconPicker field via `<MegwahIcon />`.
 */
export const SocialLinksList: React.FC<SocialLinksListProps> = ({
  socialLinks,
  variant = 'pill',
  className,
  ariaLabel = 'Social media links',
}) => {
  const items = socialLinks?.length ? socialLinks : FALLBACK_SOCIAL_LINKS

  if (!items.length) return null

  return (
    <div
      aria-label={ariaLabel}
      className={cn(
        'flex flex-wrap items-center',
        variant === 'surface-circle' ? 'gap-2' : 'gap-2.5',
        className,
      )}
    >
      {items.map((item, idx) => {
        const key = item.id || `${item.platform}-${idx}`

        if (variant === 'circle') {
          return (
            <a
              key={key}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-canopy-950/50 text-white/90 ring-1 ring-white/15 hover:bg-leaf-500 hover:text-canopy-950 hover:ring-leaf-500 transition-colors"
            >
              <MegwahIcon name={item.platform} fallback="globe" className="h-4 w-4" />
            </a>
          )
        }

        if (variant === 'surface-circle') {
          return (
            <a
              key={key}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors"
            >
              <MegwahIcon name={item.platform} fallback="globe" className="h-3.5 w-3.5" />
            </a>
          )
        }

        if (variant === 'compact') {
          return (
            <a
              key={key}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className="inline-flex items-center gap-1.5 font-semibold hover:text-leaf-400 transition-colors"
            >
              <MegwahIcon name={item.platform} fallback="globe" className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only">{item.label}</span>
            </a>
          )
        }

        return (
          <a
            key={key}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-leaf-400 hover:text-canopy-950 px-4 py-2 text-xs font-bold transition-colors"
          >
            <MegwahIcon name={item.platform} fallback="globe" className="h-3.5 w-3.5 shrink-0" />
            <span>{item.label}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
          </a>
        )
      })}
    </div>
  )
}
