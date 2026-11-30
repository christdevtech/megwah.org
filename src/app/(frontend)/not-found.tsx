import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="container py-28 text-center max-w-2xl">
      <span className="inline-block rounded-full bg-canopy-800/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400 mb-4">
        404 — Page Not Found
      </span>
      <h1 className="text-4xl md:text-5xl font-extrabold text-canopy-950 dark:text-white">
        This Path Leads Off the Trail
      </h1>
      <p className="mt-4 text-base text-muted-foreground">
        The page you are looking for may have moved or no longer exists. Explore our active
        conservation projects, reports, or return home below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-full px-6 font-bold">
          <Link href="/">Return Home</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full px-6 font-bold">
          <Link href="/our-projects">View Our Projects</Link>
        </Button>
      </div>
    </div>
  )
}
