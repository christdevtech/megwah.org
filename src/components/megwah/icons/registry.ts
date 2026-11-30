import type { ComponentType } from 'react'
import {
  Apple,
  Award,
  Bird,
  BookOpen,
  Calendar,
  Camera,
  Compass,
  Droplets,
  ExternalLink,
  FileText,
  Fish,
  Flower2,
  Globe,
  GraduationCap,
  HandHeart,
  Heart,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Mail,
  MapPin,
  Megaphone,
  Microscope,
  Mountain,
  Phone,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  Target,
  TreePine,
  Trees,
  TrendingUp,
  UserCheck,
  Users,
  Wheat,
  Wind,
} from 'lucide-react'
import {
  FaFacebookF,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedinIn,
  FaTelegram,
  FaThreads,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'

export type IconCategory = 'nature' | 'community' | 'advocacy' | 'social'

export interface IconComponentProps {
  className?: string
  size?: number | string
  'aria-hidden'?: boolean
}

export interface IconRegistryEntry {
  name: string
  label: string
  category: IconCategory
  keywords: string[]
  Component: ComponentType<IconComponentProps>
}

const defineIcons = <T extends Record<string, Omit<IconRegistryEntry, 'name'>>>(
  entries: T,
): { [K in keyof T & string]: IconRegistryEntry & { name: K } } => {
  const result = {} as { [K in keyof T & string]: IconRegistryEntry & { name: K } }
  for (const key of Object.keys(entries) as Array<keyof T & string>) {
    result[key] = {
      name: key,
      ...entries[key],
    }
  }
  return result
}

export const MEGWAH_ICONS = defineIcons({
  // Nature & Conservation
  sprout: {
    label: 'Sprout / Eco-School',
    category: 'nature',
    keywords: ['plant', 'seedling', 'agroforestry', 'eco', 'growth'],
    Component: Sprout,
  },
  trees: {
    label: 'Trees / Reforestation',
    category: 'nature',
    keywords: ['forest', 'reforestation', 'congo basin', 'woodland'],
    Component: Trees,
  },
  treePine: {
    label: 'Pine / Indigenous Tree',
    category: 'nature',
    keywords: ['forest', 'conservation', 'tree'],
    Component: TreePine,
  },
  leaf: {
    label: 'Leaf / Conservation',
    category: 'nature',
    keywords: ['foliage', 'ecology', 'green', 'nature'],
    Component: Leaf,
  },
  flower2: {
    label: 'Flower / Biodiversity',
    category: 'nature',
    keywords: ['botany', 'biodiversity', 'flora'],
    Component: Flower2,
  },
  wheat: {
    label: 'Wheat / Organic Farming',
    category: 'nature',
    keywords: ['agriculture', 'harvest', 'food', 'farming'],
    Component: Wheat,
  },
  apple: {
    label: 'Orchard / Fruit Trees',
    category: 'nature',
    keywords: ['orchard', 'food security', 'harvest'],
    Component: Apple,
  },
  droplets: {
    label: 'Droplets / Clean Water (WASH)',
    category: 'nature',
    keywords: ['water', 'wash', 'river', 'watershed', 'sanitation'],
    Component: Droplets,
  },
  sun: {
    label: 'Sun / Climate & Energy',
    category: 'nature',
    keywords: ['climate', 'solar', 'weather', 'renewable'],
    Component: Sun,
  },
  wind: {
    label: 'Wind / Clean Air',
    category: 'nature',
    keywords: ['air', 'climate', 'atmosphere'],
    Component: Wind,
  },
  mountain: {
    label: 'Mountain / Mount Cameroon',
    category: 'nature',
    keywords: ['buea', 'landscape', 'ecosystem', 'habitat'],
    Component: Mountain,
  },
  bird: {
    label: 'Wildlife / Bird',
    category: 'nature',
    keywords: ['wildlife', 'coexistence', 'fauna', 'habitat'],
    Component: Bird,
  },
  fish: {
    label: 'Aquatic / Marine Life',
    category: 'nature',
    keywords: ['water', 'fish', 'river', 'biodiversity'],
    Component: Fish,
  },
  recycle: {
    label: 'Recycle / Zero Waste',
    category: 'nature',
    keywords: ['waste', 'plastic', 'disposables', 'circular'],
    Component: Recycle,
  },

  // Community & Leadership
  users: {
    label: 'Users / Youth & Community',
    category: 'community',
    keywords: ['people', 'youth', 'leadership', 'team', 'community'],
    Component: Users,
  },
  userCheck: {
    label: 'Trained Leader',
    category: 'community',
    keywords: ['member', 'graduate', 'fellow', 'ambassador'],
    Component: UserCheck,
  },
  heartHandshake: {
    label: 'Partnership / Solidarity',
    category: 'community',
    keywords: ['partner', 'collaboration', 'ngo', 'community'],
    Component: HeartHandshake,
  },
  heart: {
    label: 'Heart / Volunteers & Care',
    category: 'community',
    keywords: ['donate', 'volunteer', 'support', 'love'],
    Component: Heart,
  },
  handHeart: {
    label: 'Giving / Funding Appeal',
    category: 'community',
    keywords: ['donate', 'charity', 'aid', 'fundraising'],
    Component: HandHeart,
  },
  graduationCap: {
    label: 'Education / Eco-Camp',
    category: 'community',
    keywords: ['school', 'training', 'students', 'youth'],
    Component: GraduationCap,
  },
  bookOpen: {
    label: 'Knowledge / Curriculum',
    category: 'community',
    keywords: ['learn', 'education', 'story', 'guide'],
    Component: BookOpen,
  },
  award: {
    label: 'Award / Accreditation',
    category: 'community',
    keywords: ['ambassador', 'recognition', 'medal', 'unep'],
    Component: Award,
  },
  shieldCheck: {
    label: 'Verified / Accountability',
    category: 'community',
    keywords: ['trust', 'unep', 'ecosoc', 'protection'],
    Component: ShieldCheck,
  },
  sparkles: {
    label: 'Innovation / Impact',
    category: 'community',
    keywords: ['highlight', 'new', 'featured'],
    Component: Sparkles,
  },

  // Advocacy, Science & Impact
  scale: {
    label: 'Scale / Policy Advocacy',
    category: 'advocacy',
    keywords: ['law', 'governance', 'justice', 'policy', 'un'],
    Component: Scale,
  },
  globe: {
    label: 'Globe / Global & UN Forums',
    category: 'advocacy',
    keywords: ['earth', 'planet', 'international', 'ecosoc', 'world'],
    Component: Globe,
  },
  mapPin: {
    label: 'Location / Communities',
    category: 'advocacy',
    keywords: ['cameroon', 'buea', 'region', 'place', 'gis'],
    Component: MapPin,
  },
  compass: {
    label: 'Compass / GIS & Eco-Tech',
    category: 'advocacy',
    keywords: ['mapping', 'navigation', 'fieldwork', 'explore'],
    Component: Compass,
  },
  microscope: {
    label: 'Science / Field Research',
    category: 'advocacy',
    keywords: ['research', 'lab', 'conservation', 'data'],
    Component: Microscope,
  },
  megaphone: {
    label: 'Campaign / Outreach',
    category: 'advocacy',
    keywords: ['advocacy', 'awareness', 'voice', 'announcement'],
    Component: Megaphone,
  },
  lightbulb: {
    label: 'Innovation / Eco-Tech',
    category: 'advocacy',
    keywords: ['idea', 'solution', 'entrepreneurship'],
    Component: Lightbulb,
  },
  target: {
    label: 'Goal / SDG Target',
    category: 'advocacy',
    keywords: ['sdg', 'objective', 'mission', 'milestone'],
    Component: Target,
  },
  trendingUp: {
    label: 'Growth / Measurable Impact',
    category: 'advocacy',
    keywords: ['stats', 'progress', 'metrics'],
    Component: TrendingUp,
  },
  calendar: {
    label: 'Calendar / Events & Camps',
    category: 'advocacy',
    keywords: ['date', 'event', 'schedule'],
    Component: Calendar,
  },
  camera: {
    label: 'Photo / Field Gallery',
    category: 'advocacy',
    keywords: ['gallery', 'media', 'story'],
    Component: Camera,
  },
  fileText: {
    label: 'Report / Publication',
    category: 'advocacy',
    keywords: ['pdf', 'document', 'annual report'],
    Component: FileText,
  },
  mail: {
    label: 'Email / Contact',
    category: 'advocacy',
    keywords: ['message', 'inbox', 'newsletter'],
    Component: Mail,
  },
  phone: {
    label: 'Phone / Hotline',
    category: 'advocacy',
    keywords: ['call', 'contact', 'support'],
    Component: Phone,
  },
  externalLink: {
    label: 'External Link',
    category: 'advocacy',
    keywords: ['url', 'open', 'partner'],
    Component: ExternalLink,
  },

  // Social & Brand Icons (react-icons/fa6)
  facebook: {
    label: 'Facebook',
    category: 'social',
    keywords: ['social', 'meta', 'fb', 'community'],
    Component: FaFacebookF,
  },
  youtube: {
    label: 'YouTube',
    category: 'social',
    keywords: ['video', 'channel', 'social', 'media'],
    Component: FaYoutube,
  },
  whatsapp: {
    label: 'WhatsApp',
    category: 'social',
    keywords: ['chat', 'messaging', 'social', 'contact'],
    Component: FaWhatsapp,
  },
  instagram: {
    label: 'Instagram',
    category: 'social',
    keywords: ['social', 'photos', 'ig'],
    Component: FaInstagram,
  },
  linkedin: {
    label: 'LinkedIn',
    category: 'social',
    keywords: ['social', 'network', 'professional'],
    Component: FaLinkedinIn,
  },
  x: {
    label: 'X / Twitter',
    category: 'social',
    keywords: ['twitter', 'social', 'posts'],
    Component: FaXTwitter,
  },
  tiktok: {
    label: 'TikTok',
    category: 'social',
    keywords: ['social', 'short video'],
    Component: FaTiktok,
  },
  threads: {
    label: 'Threads',
    category: 'social',
    keywords: ['social', 'meta'],
    Component: FaThreads,
  },
  telegram: {
    label: 'Telegram',
    category: 'social',
    keywords: ['social', 'messaging', 'channel'],
    Component: FaTelegram,
  },
  github: {
    label: 'GitHub',
    category: 'social',
    keywords: ['code', 'open source', 'tech'],
    Component: FaGithub,
  },
  website: {
    label: 'Website / Web',
    category: 'social',
    keywords: ['url', 'link', 'social', 'homepage'],
    Component: FaGlobe,
  },
})

export type IconName = keyof typeof MEGWAH_ICONS

export const ICON_LIST: IconRegistryEntry[] = Object.values(MEGWAH_ICONS)

export const ICON_CATEGORY_LABELS: Record<IconCategory | 'all', string> = {
  all: 'All Icons',
  nature: 'Nature & Eco',
  community: 'Community',
  advocacy: 'Advocacy & Science',
  social: 'Social Brands',
}

export function getIconEntry(name?: string | null): IconRegistryEntry | null {
  if (!name) return null
  return (MEGWAH_ICONS as Record<string, IconRegistryEntry>)[name] ?? null
}
