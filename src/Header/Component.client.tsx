'use client'

import React, { useEffect, useState } from 'react'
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

  useEffect(() => {
    if (!mobileOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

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
    <>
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
          <div className="container h-20 flex items-center justify-between gap-3">
            <Link href="/" aria-label="Meg Wah Home" className="shrink-0">
              <Logo loading="eager" priority="high" logoMedia={logoMedia} />
            </Link>

            {/* Desktop Nav — switches at xl (1280px) with whitespace-nowrap so items never wrap onto 2 lines */}
            <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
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
                          <div className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap text-foreground hover:text-canopy-800 hover:bg-earth-100/80 dark:hover:text-leaf-400 dark:hover:bg-accent transition-colors">
                            <CMSLink {...item.link} appearance="inline" className="whitespace-nowrap" />
                            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:rotate-180" />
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
                        className="px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap text-foreground hover:text-canopy-800 hover:bg-earth-100/80 dark:hover:text-leaf-400 dark:hover:bg-accent transition-colors"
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
                              'inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors',
                              isActive
                                ? 'text-canopy-800 bg-earth-100 dark:text-leaf-400 dark:bg-accent'
                                : 'text-foreground hover:text-canopy-800 hover:bg-earth-100/80 dark:hover:text-leaf-400 dark:hover:bg-accent',
                            )}
                          >
                            {item.label}
                            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:rotate-180" />
                          </Link>
                          <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-2 w-72 z-50">
                            <div className="rounded-xl border border-border bg-card p-2 shadow-xl max-h-[70vh] overflow-y-auto">
                              {subItems.map((sub) => (
                                <Link
                                  key={sub.href}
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
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors',
                          isActive
                            ? 'text-canopy-800 bg-earth-100 dark:text-leaf-400 dark:bg-accent'
                            : 'text-foreground hover:text-canopy-800 hover:bg-earth-100/80 dark:hover:text-leaf-400 dark:hover:bg-accent',
                        )}
                      >
                        {item.label}
                      </Link>
                    )
                  })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/search"
                aria-label="Search site"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground hover:bg-earth-100 dark:hover:bg-accent transition-colors"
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
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground hover:bg-earth-100 dark:hover:bg-accent transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Height Slide-Out Mobile & Tablet Navigation Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={cn(
          'fixed inset-0 z-50 xl:hidden transition-visibility',
          mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none',
        )}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className={cn(
            'fixed inset-0 bg-canopy-950/65 backdrop-blur-xs transition-opacity duration-300',
            mobileOpen ? 'opacity-100' : 'opacity-0',
          )}
        />

        {/* Slide-Out Panel (Right Side, Full Height) */}
        <aside
          aria-label="Mobile navigation drawer"
          className={cn(
            'fixed inset-y-0 right-0 z-50 flex h-dvh w-[88vw] max-w-sm flex-col bg-card text-card-foreground shadow-2xl border-l border-border transition-transform duration-300 ease-in-out',
            mobileOpen ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-label="Meg Wah Home"
              className="shrink-0"
            >
              <Logo loading="eager" priority="high" logoMedia={logoMedia} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground hover:bg-earth-100 dark:hover:bg-accent transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Navigation Links */}
          <nav
            className="flex-1 overflow-y-auto px-5 py-5 space-y-2"
            aria-label="Mobile navigation"
          >
            {hasCmsNav
              ? data.navItems!.map((item, idx) => {
                  const itemLabel = item.link?.label || `Item ${idx + 1}`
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
                    const expanded = mobileSubmenu === itemLabel
                    return (
                      <div key={idx} className="rounded-xl border border-border/70 overflow-hidden">
                        <div className="flex items-center justify-between px-3.5 py-2.5 bg-card">
                          <div onClick={() => setMobileOpen(false)} className="flex-1">
                            <CMSLink
                              {...item.link}
                              appearance="inline"
                              className="font-semibold text-sm text-foreground"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setMobileSubmenu(expanded ? null : itemLabel)}
                            aria-label={`Expand ${itemLabel}`}
                            className="p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <ChevronDown
                              className={cn(
                                'h-4 w-4 transition-transform duration-200',
                                expanded && 'rotate-180',
                              )}
                            />
                          </button>
                        </div>
                        {expanded && (
                          <div className="border-t border-border/60 bg-earth-50/70 dark:bg-background px-3 py-2 space-y-1">
                            {subItems.map((sub, sIdx) => (
                              <Link
                                key={sIdx}
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-earth-100/70 dark:hover:bg-accent transition-colors"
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
                    <div key={idx} onClick={() => setMobileOpen(false)}>
                      <CMSLink
                        {...item.link}
                        appearance="inline"
                        className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-foreground hover:bg-earth-100 dark:hover:bg-accent transition-colors"
                      />
                    </div>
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
                    const expanded = mobileSubmenu === item.label
                    return (
                      <div
                        key={item.href}
                        className="rounded-xl border border-border/70 overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-3.5 py-2.5 bg-card">
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              'font-semibold text-sm flex-1',
                              isActive
                                ? 'text-canopy-800 dark:text-leaf-400'
                                : 'text-foreground',
                            )}
                          >
                            {item.label}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMobileSubmenu(expanded ? null : item.label)}
                            aria-label={`Expand ${item.label}`}
                            className="p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <ChevronDown
                              className={cn(
                                'h-4 w-4 transition-transform duration-200',
                                expanded && 'rotate-180',
                              )}
                            />
                          </button>
                        </div>
                        {expanded && (
                          <div className="border-t border-border/60 bg-earth-50/70 dark:bg-background px-3 py-2 space-y-1">
                            {subItems.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-earth-100/70 dark:hover:bg-accent transition-colors"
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
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-earth-100 text-canopy-800 dark:bg-accent dark:text-leaf-400'
                          : 'text-foreground hover:bg-earth-100 dark:hover:bg-accent',
                      )}
                    >
                      {item.label}
                    </Link>
                  )
                })}
          </nav>

          {/* Drawer Footer: Contact + Social + Donate CTA */}
          <div className="border-t border-border bg-earth-50/70 dark:bg-background/60 p-5 space-y-4">
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <a
                href={phoneHref}
                className="flex items-center gap-2 font-medium hover:text-foreground"
              >
                <Phone className="h-3.5 w-3.5 text-leaf-600 dark:text-leaf-400" />
                <span>{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 font-medium hover:text-foreground"
              >
                <Mail className="h-3.5 w-3.5 text-leaf-600 dark:text-leaf-400" />
                <span>{email}</span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              {socials.map((s, idx) => (
                <a
                  key={idx}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-canopy-800 hover:text-white dark:hover:bg-leaf-400 dark:hover:text-canopy-950 transition-colors"
                >
                  <MegwahIcon name={s.platform} fallback="globe" className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>

            <Button asChild className="w-full rounded-full font-bold shadow-sm">
              <Link href={ctaHref} onClick={() => setMobileOpen(false)}>
                <Heart className="mr-1.5 h-4 w-4 fill-current" />
                {ctaLabel}
              </Link>
            </Button>
          </div>
        </aside>
      </div>
    </>
  )
}
