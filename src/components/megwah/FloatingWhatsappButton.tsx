import React from 'react'
import { MessageCircle } from 'lucide-react'
import type { SiteSetting } from '@/payload-types'

export const FloatingWhatsappButton: React.FC<{
  siteSettings?: Partial<SiteSetting> | null
}> = ({ siteSettings }) => {
  if (siteSettings?.enableFloatingWhatsapp === false) return null

  const digits = (siteSettings?.whatsappNumber || '237680528108').replace(/\D/g, '')
  if (!digits) return null

  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Meg Wah on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg ring-2 ring-white/80 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canopy-800"
    >
      <MessageCircle className="h-5 w-5 fill-current" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  )
}
