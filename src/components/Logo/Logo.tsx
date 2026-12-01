import clsx from 'clsx'
import React from 'react'
import type { Media as MediaType } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
  logoMedia?: MediaType | string | null
  lightText?: boolean
}

export const Logo: React.FC<Props> = ({
  className,
  loading = 'lazy',
  priority = 'low',
  logoMedia,
  lightText = false,
}) => {
  const uploadedUrl =
    typeof logoMedia === 'object' && logoMedia?.url
      ? getMediaUrl(logoMedia.url, logoMedia.updatedAt)
      : null

  return (
    <span className={clsx('inline-flex items-center gap-3 select-none', className)}>
      {uploadedUrl ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          alt={
            (typeof logoMedia === 'object' && logoMedia?.alt) || 'Meg Wah – My Earth Logo'
          }
          className="h-11 w-11 rounded-xl object-cover shadow-sm ring-1 ring-black/5 bg-white"
          decoding="async"
          fetchPriority={priority}
          height={44}
          loading={loading}
          src={uploadedUrl}
          width={44}
        />
      ) : (
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-800 text-leaf-400 shadow-sm ring-1 ring-white/15">
          <svg
            aria-hidden="true"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        </span>
      )}
      <span className="flex flex-col leading-tight">
        <span
          className={clsx(
            'text-lg font-extrabold tracking-tight',
            lightText ? 'text-white' : 'text-canopy-950 dark:text-white',
          )}
        >
          Meg Wah
        </span>
        <span
          className={clsx(
            'text-[11px] font-semibold uppercase tracking-[0.18em]',
            lightText ? 'text-leaf-400' : 'text-leaf-600 dark:text-leaf-400',
          )}
        >
          My Earth
        </span>
      </span>
    </span>
  )
}
