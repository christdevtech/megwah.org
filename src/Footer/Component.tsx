import React from 'react'
import Link from 'next/link'
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'

import type { Media } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { MegwahIcon } from '@/components/megwah/icons/MegwahIcon'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'

const FALLBACK_SUPPORT_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Our Projects', href: '/our-projects' },
  { label: 'Activities Reports', href: '/reports' },
  { label: 'Our Blog', href: '/our-blogs' },
  { label: 'Partner With Us', href: '/partner-with-us' },
  { label: 'Donate to Us', href: '/donate' },
  { label: 'Contact Us', href: '/contact' },
]

export async function Footer() {
  const [footerData, siteSettings] = await Promise.all([
    getCachedGlobal('footer', 1)(),
    getCachedGlobal('site-settings', 1)(),
  ])

  const navItems = footerData?.navItems || []
  const logoMedia = (siteSettings?.logo as Media | undefined) || null
  const address =
    siteSettings?.headquartersAddress ||
    'Kawah Street, Bomaka – Buea, South West Region, Cameroon'
  const primaryPhone = siteSettings?.primaryPhone || '+237 675 970 806'
  const secondaryPhone = siteSettings?.secondaryPhone || '+237 680 528 108'
  const email = siteSettings?.email || 'info@megwah.org'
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
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-auto bg-canopy-700 text-white">
      <div className="container py-16 grid gap-10 md:grid-cols-2 lg:grid-cols-12">
        {/* Column 1: Brand, Address & Accreditations */}
        <div className="lg:col-span-5 space-y-5">
          <Link href="/" className="inline-block">
            <Logo logoMedia={logoMedia} lightText />
          </Link>
          <p className="text-sm leading-relaxed text-white/85 max-w-md">
            {(footerData?.brandDescription ||
              'Empowering local communities, children, and young people across Cameroon to care for our natural environment through education, policy advocacy, and ecosystem restoration.'
            ).replace(/Meg\s*Wah/gi, 'Meg Wah')}
          </p>
          <div className="inline-flex items-start gap-2.5 rounded-xl bg-canopy-950/45 px-4 py-3 text-xs text-leaf-400 ring-1 ring-white/10 max-w-md">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {(siteSettings?.accreditationBadgeText ||
                'Accredited by UNEP • Special Consultative Status with UN ECOSOC'
              ).replace(/Meg\s*Wah/gi, 'Meg Wah')}
            </span>
          </div>

          {socials.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1" aria-label="Social media links">
              {socials.map((s, idx) => (
                <a
                  key={idx}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-canopy-950/50 text-white/90 ring-1 ring-white/15 hover:bg-leaf-500 hover:text-canopy-950 hover:ring-leaf-500 transition-colors"
                >
                  <MegwahIcon name={s.platform} fallback="globe" className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Contact Information */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-base font-bold uppercase tracking-wider text-leaf-400">
            Contact Information
          </h3>
          <p className="text-xs text-white/75">
            {footerData?.contactSubtitle || 'Feel free to contact and reach us!'}
          </p>
          <ul className="space-y-3 text-sm text-white/90">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-leaf-400 shrink-0 mt-1" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-leaf-400 shrink-0" />
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <a
                  href={`tel:${primaryPhone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-leaf-400 transition-colors"
                >
                  {primaryPhone}
                </a>
                <span className="text-white/40">•</span>
                <a
                  href={`tel:${secondaryPhone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-leaf-400 transition-colors"
                >
                  {secondaryPhone}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-leaf-400 shrink-0" />
              <a
                href={`mailto:${email}`}
                className="hover:text-leaf-400 transition-colors underline-offset-4 hover:underline"
              >
                {email}
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Support & Quick Links */}
        <div className="lg:col-span-3 space-y-4">
          <h3 className="text-base font-bold uppercase tracking-wider text-leaf-400">
            Support Links
          </h3>
          <nav className="flex flex-col space-y-2.5 text-sm" aria-label="Footer support links">
            {navItems.length > 0
              ? navItems.map(({ link }, i) => (
                  <CMSLink
                    key={i}
                    {...link}
                    className="text-white/85 hover:text-leaf-400 transition-colors"
                  />
                ))
              : FALLBACK_SUPPORT_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-white/85 hover:text-leaf-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
          </nav>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-canopy-950 border-t border-white/10">
        <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
          <p>
            Copyright © {currentYear}{' '}
            {(footerData?.copyrightText || 'Meg Wah (My Earth). All rights reserved.').replace(
              /Meg\s*Wah/gi,
              'Meg Wah',
            )}{' '}
            {footerData?.creditText && (
              <span className="text-white/50">{footerData.creditText}</span>
            )}
          </p>
          <div className="flex items-center gap-4">
            <ThemeSelector />
          </div>
        </div>
      </div>
    </footer>
  )
}
