'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ChevronDown,
  Heart,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  X,
} from 'lucide-react'

import type { Header, Media, Project, Report, SiteSetting } from '@/payload-types'
import { Logo } from '@/components/Logo/Logo'
import { CMSLink } from '@/components/Link'
import { MegwahIcon } from '@/components/megwah/icons/MegwahIcon'
import { Button } from '@/components/ui/button'
import { cn } from '@/utilities/ui'

interface HeaderClientProps {
  data: Partial<Header>
  siteSettings: Partial<SiteSetting>
  projects: Array<Pick<Project, 'id' | 'title' | 'slug'>>
  reports: Array<Pick<Report, 'id' | 'title' | 'slug' | 'period'>>
}

const DEFAULT_NAV: Array<{
  label: string
  href: string
  dropdownSource: 'none' | 'projects' | 'reports'
}> = [
  { label: 'Home', href: '/', dropdownSource: 'none' },
  { label: 'About', href: '/about', dropdownSource: 'none' },
  { label: 'Our Projects', href: '/our-projects', dropdownSource: 'projects' },
  { label: 'Reports', href: '/reports', dropdownSource: 'reports' },
  { label: 'Partner With Us', href: '/partner-with-us', dropdownSource: 'none' },
  { label: 'Contact', href: '/contact', dropdownSource: 'none' },
  { label: 'Our Blog', href: '/our-blogs', dropdownSource: 'none' },
]

export const HeaderClient: React.FC<HeaderClientProps> = ({
  data,
  siteSettings,
  projects,
  reports,
}) => {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null)
  const [prevPathname, setPrevPathname] = useState(pathname)

  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setMobileOpen(false)
    setMobileSubmenu(null)
  }

  const phone = siteSettings?.primaryPhone || '+237 675 970 806'
  const phoneHref = `tel:${phone.replace(/[^+\d]/g, '')}`
  const email = siteSettings?.email || 'info@megwah.org'
  const cityLabel = siteSettings?.cityLabel || 'Molyko, Buea'
  const socials = siteSettings?.socialLinks?.length
    ? siteSettings.socialLinks
    : [
        { platform: 'facebook', label: 'Facebook', url: 'https://web.facebook.com/megwah.org/' },
        {
          platform: 'youtube',
          label: 'YouTube',
          url: 'https://www.youtube.com/channel/UCa-gmb-ZDsG9fIuMrh6g4Yw',
        },
      ]

  const hasCmsNav = Boolean(data?.navItems && data.navItems.length > 0)
  const logoMedia = (siteSettings?.logo as Media | undefined) || null

  const ctaHref = data?.ctaButton?.url || '/donate'
  const ctaLabel = data?.ctaButton?.label || 'Donate Now'

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Utility Bar */}
      {data?.showTopBar !== false && (
        <div className="bg-canopy-950 text-white/85 text-xs border-b border-white/10">
          <div className="container py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 md:gap-6">
              <a
                href={phoneHref}
                className="inline-flex items-center gap-1.5 hover:text-leaf-400 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-leaf-400" />
                <span>{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 hover:text-leaf-400 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-leaf-400" />
                <span>{email}</span>
              </a>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-white/70">
                <MapPin className="h-3.5 w-3.5 text-leaf-400" />
                <span>{cityLabel}</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden lg:inline text-[11px] font-medium text-leaf-400">
                UNEP & UN ECOSOC Accredited
              </span>
              <div className="flex items-center gap-2.5">
                {socials.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="inline-flex items-center gap-1.5 font-semibold hover:text-leaf-400 transition-colors"
                  >
                    <MegwahIcon name={s.platform} fallback="globe" className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only">{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="bg-white/95 dark:bg-canopy-950/95 backdrop-blur-md shadow-sm border-b border-border">
        <div className="container h-20 flex items-center justify-between gap-4">
          <Link href="/" aria-label="MegWah Home">
            <Logo loading="eager" priority="high" logoMedia={logoMedia} />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {hasCmsNav
              ? data.navItems!.map((item, idx) => {
                  const dropdownSource = item.dropdownSource || 'none'
                  const subItems =
                    dropdownSource === 'projects'
                      ? projects.map((p) => ({
                          label: p.title,
                          href: `/our-projects/${p.slug}`,
                        }))
                      : dropdownSource === 'reports'
                        ? reports.map((r) => ({
                            label: r.title,
                            href: `/reports/${r.slug}`,
                          }))
                        : (item.subLinks || []).map((sl) => ({
                            label: sl.link?.label || '',
                            href: sl.link?.url || '#',
                          }))

                  if (subItems.length > 0) {
                    return (
                      <div key={idx} className="relative group">
                        <div className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold text-foreground hover:text-canopy-800 hover:bg-earth-100/80 dark:hover:text-leaf-400 transition-colors">
                          <CMSLink {...item.link} appearance="inline" />
                          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-hover:rotate-180" />
                        </div>
                        <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-2 w-72 z-50">
                          <div className="rounded-xl border border-border bg-card p-2 shadow-xl max-h-[70vh] overflow-y-auto">
                            {subItems.map((sub, sIdx) => (
                              <Link
                                key={sIdx}
                                href={sub.href}
                                className="block rounded-lg px-3 py-2 text-sm font-medium text-card-foreground hover:bg-earth-100 hover:text-canopy-800 dark:hover:bg-accent dark:hover:text-leaf-400 transition-colors"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <CMSLink
                      key={idx}
                      {...item.link}
                      appearance="inline"
                      className="px-3.5 py-2 rounded-lg text-sm font-semibold text-foreground hover:text-canopy-800 hover:bg-earth-100/80 dark:hover:text-leaf-400 transition-colors"
                    />
                  )
                })
              : DEFAULT_NAV.map((item) => {
                  const isActive =
                    item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href)
                  const subItems =
                    item.dropdownSource === 'projects'
                      ? projects.map((p) => ({
                          label: p.title,
                          href: `/our-projects/${p.slug}`,
                        }))
                      : item.dropdownSource === 'reports'
                        ? reports.map((r) => ({
                            label: r.title,
                            href: `/reports/${r.slug}`,
                          }))
                        : []

                  if (subItems.length > 0) {
                    return (
                      <div key={item.href} className="relative group">
                        <Link
                          href={item.href}
                          className={cn(
                            'inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors',
                            isActive
                              ? 'text-canopy-800 bg-earth-100 dark:text-leaf-400 dark:bg-accent'
                              : 'text-foreground hover:text-canopy-800 hover:bg-earth-100/80',
                          )}
                        >
                          {item.label}
                          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-hover:rotate-180" />
                        </Link>
                        <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-2 w-72 z-50">
                          <div className="rounded-xl border border-border bg-card p-2 shadow-xl max-h-[70vh] overflow-y-auto">
                            {subItems.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                className="block rounded-lg px-3 py-2 text-sm font-medium text-card-foreground hover:bg-earth-100 hover:text-canopy-800 dark:hover:bg-accent transition-colors"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors',
                        isActive
                          ? 'text-canopy-800 bg-earth-100 dark:text-leaf-400 dark:bg-accent'
                          : 'text-foreground hover:text-canopy-800 hover:bg-earth-100/80',
                      )}
                    >
                      {item.label}
                    </Link>
                  )
                })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/search"
              aria-label="Search site"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground hover:bg-earth-100 transition-colors"
            >
              <Search className="h-4 w-4" />
            </Link>

            <Button asChild className="hidden sm:inline-flex rounded-full px-5 font-bold shadow-xs">
              <Link href={ctaHref}>
                <Heart className="mr-1.5 h-4 w-4 fill-current" />
                {ctaLabel}
              </Link>
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground hover:bg-earth-100"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-card px-5 py-5 space-y-2 max-h-[80vh] overflow-y-auto">
            {DEFAULT_NAV.map((item) => {
              const subItems =
                item.dropdownSource === 'projects'
                  ? projects.map((p) => ({
                      label: p.title,
                      href: `/our-projects/${p.slug}`,
                    }))
                  : item.dropdownSource === 'reports'
                    ? reports.map((r) => ({
                        label: r.title,
                        href: `/reports/${r.slug}`,
                      }))
                    : []

              if (subItems.length > 0) {
                const expanded = mobileSubmenu === item.label
                return (
                  <div key={item.href} className="rounded-xl border border-border/60">
                    <div className="flex items-center justify-between px-3.5 py-2.5">
                      <Link href={item.href} className="font-semibold text-sm text-foreground">
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileSubmenu(expanded ? null : item.label)}
                        aria-label={`Expand ${item.label}`}
                        className="p-1 text-muted-foreground"
                      >
                        <ChevronDown
                          className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')}
                        />
                      </button>
                    </div>
                    {expanded && (
                      <div className="border-t border-border/60 bg-earth-50/70 dark:bg-background px-3 py-2 space-y-1">
                        {subItems.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-foreground hover:bg-earth-100"
                >
                  {item.label}
                </Link>
              )
            })}

            <div className="pt-3">
              <Button asChild className="w-full rounded-full font-bold">
                <Link href={ctaHref}>
                  <Heart className="mr-1.5 h-4 w-4 fill-current" />
                  {ctaLabel}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
