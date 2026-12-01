import React from 'react'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'

import type { ContactDirectoryBlock as ContactDirectoryBlockProps } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { SectionShell } from '@/components/megwah/SectionShell'
import { FormBlock } from '@/blocks/Form/Component'

export const ContactDirectoryBlockComponent: React.FC<ContactDirectoryBlockProps> = async ({
  eyebrow,
  heading,
  intro,
  contactForm,
  showMap = true,
}) => {
  const siteSettings = await getCachedGlobal('site-settings', 1)()

  const address =
    siteSettings?.headquartersAddress ||
    'Kawah Street, Bomaka – Buea, South West Region, Cameroon'
  const primaryPhone = siteSettings?.primaryPhone || '+237 675 970 806'
  const secondaryPhone = siteSettings?.secondaryPhone || '+237 680 528 108'
  const email = siteSettings?.email || 'info@megwah.org'
  const whatsappDigits = (siteSettings?.whatsappNumber || '237680528108').replace(/\D/g, '')
  const mapUrl =
    siteSettings?.googleMapsEmbedUrl ||
    'https://www.google.com/maps/embed?origin=mfe&pb=!1m4!2m1!1sSosoloso,+molyko,+Buea!5e0!6i12'

  const socials = siteSettings?.socialLinks?.length
    ? siteSettings.socialLinks
    : [
        { platform: 'facebook', label: 'Facebook', url: 'https://web.facebook.com/megwah.org/' },
        {
          platform: 'youtube',
          label: 'YouTube',
          url: 'https://www.youtube.com/channel/UCa-gmb-ZDsG9fIuMrh6g4Yw',
        },
        { platform: 'whatsapp', label: 'WhatsApp', url: `https://wa.me/${whatsappDigits}` },
      ]

  const populatedForm =
    typeof contactForm === 'object' && contactForm ? (contactForm as unknown as FormType) : null

  return (
    <SectionShell theme="light" eyebrow={eyebrow} heading={heading} subtitle={intro}>
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Left: Contact Cards & Socials */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400">
              <MapPin className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-base text-card-foreground">Head Office Address</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{address}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400">
              <Phone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-base text-card-foreground">Phone & WhatsApp</h3>
              <div className="mt-1 flex flex-col gap-1 text-sm text-muted-foreground">
                <a
                  href={`tel:${primaryPhone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-canopy-800 font-medium"
                >
                  {primaryPhone}
                </a>
                <a
                  href={`tel:${secondaryPhone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-canopy-800 font-medium"
                >
                  {secondaryPhone}
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-base text-card-foreground">Official Email</h3>
              <a
                href={`mailto:${email}`}
                className="mt-1 inline-block text-sm font-semibold text-canopy-800 dark:text-leaf-400 hover:underline"
              >
                {email}
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-canopy-900 text-white p-6 space-y-4">
            <h3 className="text-base font-bold">Connect With Us Online</h3>
            <div className="flex flex-wrap gap-2.5">
              {socials.map((s, idx) => (
                <a
                  key={idx}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-leaf-400 hover:text-canopy-950 px-4 py-2 text-xs font-bold transition-colors"
                >
                  {s.platform === 'whatsapp' && <MessageCircle className="h-3.5 w-3.5" />}
                  {s.label}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
          <h3 className="text-2xl font-extrabold text-card-foreground mb-2">Send Us a Message</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Fill out the form below and our team in Buea will respond promptly.
          </p>
          {populatedForm ? (
            <FormBlock embedded enableIntro={false} form={populatedForm} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Email us directly at{' '}
              <a href={`mailto:${email}`} className="font-semibold text-canopy-800 underline">
                {email}
              </a>
              .
            </p>
          )}
        </div>
      </div>

      {/* Embedded Map */}
      {showMap && mapUrl && (
        <div className="mt-14 overflow-hidden rounded-3xl border border-border shadow-sm bg-earth-100">
          <iframe
            src={mapUrl}
            title="Meg Wah Headquarters Location in Buea, Cameroon"
            className="w-full h-96 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </SectionShell>
  )
}
