/**
 * Canonical Meg Wah (My Earth) dataset extracted from https://megwah.org live audit.
 * Used by the WordPress migration script to enrich live WP REST API documents with structured
 * pillars, partner links, funding appeals, forms, and 301 redirects (with full offline fallbacks).
 */

export interface PartnerSeedItem {
  name: string
  logoUrl: string
  websiteUrl: string
  sortOrder: number
}

export const MEGWAH_PARTNERS: PartnerSeedItem[] = [
  {
    name: 'Earth Rising Foundation',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/er10transp.png',
    websiteUrl: 'https://earthrisingfoundation.org/',
    sortOrder: 1,
  },
  {
    name: 'New England Biolabs Foundation (NEBF)',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/NEBF_origBlue.webp',
    websiteUrl: 'https://www.nebf.org/',
    sortOrder: 2,
  },
  {
    name: 'World Centric',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/WC_new_site_logo.png',
    websiteUrl: 'https://www.worldcentric.com/',
    sortOrder: 3,
  },
  {
    name: 'See Beautiful',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/homepage-banner-with-stats-jan21.png',
    websiteUrl: 'https://seebeautiful.com/see-beautiful-grant-application.html',
    sortOrder: 4,
  },
  {
    name: 'Lush Charity Pot',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/commerce-site-logo_22.webp',
    websiteUrl: 'https://www.lush.com/uk/en/c/charity-pot-collection',
    sortOrder: 5,
  },
  {
    name: 'Omprakash',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/omprakash-logo-small-nav@2x.png',
    websiteUrl: 'https://www.omprakash.org/global/meg-wah',
    sortOrder: 6,
  },
  {
    name: 'kanthari',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/kanthari_logo_2D-2.png',
    websiteUrl: 'https://www.kanthari.org/',
    sortOrder: 7,
  },
  {
    name: 'Voice of Nature (VoNat)',
    logoUrl: 'https://megwah.org/wp-content/uploads/2023/10/vonat.jpg',
    websiteUrl: 'https://vonat.org/',
    sortOrder: 8,
  },
]

export const MEGWAH_FUNDING_NEEDS = [
  {
    title: 'Water Pump for Bulu Blind Center',
    targetAmountUSD: 1000,
    raisedAmountUSD: 0,
    status: 'active' as const,
    summary:
      'Over 40 visually impaired students at the Bulu Blind Center in Buea face daily danger crossing a busy highway to fetch water. Funding a reliable water pressure pump restores safe, on-campus clean water access.',
    imageUrl: 'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_123440-scaled.jpg',
    ctaLabel: 'Help Fund the Water Pump ($1,000)',
    sortOrder: 1,
  },
  {
    title: 'Land for Our Indigenous Seed & Demonstration Farm',
    targetAmountUSD: 3000,
    raisedAmountUSD: 0,
    status: 'active' as const,
    summary:
      'Acquire dedicated community demonstration farmland in Buea to conserve threatened indigenous food crops, train local smallholder farmers in permaculture and agroforestry, and protect local seed sovereignty.',
    imageUrl: 'https://megwah.org/wp-content/uploads/2023/05/produce-11.jpg',
    ctaLabel: 'Help Secure Farm Land ($3,000)',
    sortOrder: 2,
  },
]

export interface ProjectSeedMeta {
  slug: string
  title: string
  pillar: 'eco-school' | 'youth-leadership' | 'community-intervention' | 'policy-advocacy'
  location: string
  beneficiaries: string
  summary: string
  featured: boolean
  showInNav: boolean
  sortOrder: number
  fallbackImageUrl: string
  fallbackParagraphs: string[]
}

export const MEGWAH_PROJECTS: ProjectSeedMeta[] = [
  {
    slug: 'agroforestry-project',
    title: 'Agroforestry Project',
    pillar: 'community-intervention',
    location: 'South West Region, Cameroon',
    beneficiaries: 'Smallholder farmers & forest-adjacent communities',
    summary:
      'Integrating nitrogen-fixing and fruit trees into local farmlands to restore degraded soils, sequester carbon, and improve rural household food security.',
    featured: true,
    showInNav: true,
    sortOrder: 1,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_123440-scaled.jpg',
    fallbackParagraphs: [
      'Meg Wah’s Agroforestry Project works alongside rural smallholder farmers across the Mount Cameroon landscape to replace slash-and-burn practices with regenerative tree-crop systems.',
      'By combining indigenous timber species, soil-enriching leguminous trees, and high-value fruit trees with staple food crops, farmers restore degraded watersheds while diversifying family income.',
    ],
  },
  {
    slug: 'community-orchard-for-kids-by-kids',
    title: 'Community Orchard for Kids by Kids',
    pillar: 'eco-school',
    location: 'Buea & Surrounding Villages, Cameroon',
    beneficiaries: 'Over 300 vulnerable & underserved children',
    summary:
      'Hands-on fruit tree orchards planted and stewarded by children—nourishing over 300 underserved kids while teaching practical ecology and food sovereignty.',
    featured: true,
    showInNav: true,
    sortOrder: 2,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_130927.jpg',
    fallbackParagraphs: [
      'Through Community Orchard for Kids by Kids, children design, plant, and care for fruit orchards directly within their schools and neighborhoods.',
      'Five thriving community orchards have already been established, providing free nutritious fruit to over 300 children while cultivating lifelong environmental stewardship.',
    ],
  },
  {
    slug: 'eco-camp',
    title: 'Eco-Camp',
    pillar: 'eco-school',
    location: 'Buea & Limbe Botanic Garden, Cameroon',
    beneficiaries: 'Children & adolescents aged 7–17',
    summary:
      'Immersive holiday nature camps uniting young people through biodiversity field excursions, creative eco-arts, tree planting, and conservation leadership.',
    featured: true,
    showInNav: true,
    sortOrder: 3,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/05/Home2edited.jpg',
    fallbackParagraphs: [
      'Meg Wah’s Eco-Camp brings young people out of traditional classrooms and directly into Cameroon’s rich rainforest and coastal ecosystems.',
      'Campers participate in guided biodiversity walks, waste-to-art workshops, indigenous storytelling, and hands-on tree nursery propagation to build an enduring love for nature.',
    ],
  },
  {
    slug: 'ecokids',
    title: 'EcoKids',
    pillar: 'eco-school',
    location: 'Primary & Secondary Schools in Buea, Cameroon',
    beneficiaries: 'Schoolchildren aged 5–15',
    summary:
      'Experiential school-based environmental clubs nurturing Cameroon’s youngest generation of Environmental Ambassadors through gardening, poetry, and nature play.',
    featured: false,
    showInNav: true,
    sortOrder: 4,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/Gp-pic-LWC-scaled.jpg',
    fallbackParagraphs: [
      'EcoKids introduces school-aged children to ecological literacy through weekly interactive club sessions, school gardens, nature poetry, and plastic-free campus drives.',
      'Nearly a thousand Young Environmental Ambassadors have grown through Meg Wah’s school programs, carrying conservation habits back to their households.',
    ],
  },
  {
    slug: 'harnessing-and-promoting-local-and-traditional-knowledge-in-conservation',
    title: 'Harnessing and Promoting Local and Traditional Knowledge in Conservation',
    pillar: 'policy-advocacy',
    location: 'Manyu & Mount Cameroon Communities',
    beneficiaries: 'Indigenous elders, forest custodians & youth',
    summary:
      'Documenting and elevating ancestral ecological wisdom, taboos, and traditional forest governance alongside modern conservation science and policy.',
    featured: false,
    showInNav: true,
    sortOrder: 5,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_123440-scaled.jpg',
    fallbackParagraphs: [
      'For generations, indigenous communities across Cameroon protected sacred forests, watersheds, and endangered wildlife through customary laws and traditional ecological knowledge.',
      'This initiative bridges intergenerational dialogue between community elders, youth researchers, and municipal policymakers so local voices shape conservation decisions.',
    ],
  },
  {
    slug: 'leadership-training',
    title: 'Leadership Training',
    pillar: 'youth-leadership',
    location: 'South West Region, Cameroon',
    beneficiaries: 'Emerging youth leaders aged 18–35',
    summary:
      'Equipping young Cameroonians aged 18–35 with project design, community mobilization, environmental policy, and social entrepreneurship skills.',
    featured: false,
    showInNav: true,
    sortOrder: 6,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/Gp-pic-LWC-scaled.jpg',
    fallbackParagraphs: [
      'Meg Wah’s Youth Leadership Training transforms passionate young adults into capable grassroots conservation leaders and green social entrepreneurs.',
      'Participants receive intensive mentoring in ecological restoration, stakeholder facilitation, grant writing, and civic advocacy.',
    ],
  },
  {
    slug: 'wash-project',
    title: 'WASH Project',
    pillar: 'community-intervention',
    location: 'Bulu & Underserved Communities in Buea',
    beneficiaries: 'Vulnerable households, schools & visually impaired students',
    summary:
      'Delivering safe community water infrastructure, watershed protection, and sanitation & hygiene education for vulnerable populations.',
    featured: false,
    showInNav: true,
    sortOrder: 7,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_130927.jpg',
    fallbackParagraphs: [
      'Clean water access and healthy forested watersheds are inseparable. Meg Wah’s WASH Project pairs spring-catchment protection with practical water, sanitation, and hygiene improvements.',
      'Flagship interventions include clean water access initiatives supporting visually impaired learners at the Bulu Blind Center and surrounding neighborhoods.',
    ],
  },
  {
    slug: 'eco-innovators-project',
    title: 'Eco Innovators Project',
    pillar: 'youth-leadership',
    location: 'Buea, Limbe & Tiko, Cameroon',
    beneficiaries: '45+ young conservation innovators',
    summary:
      'Incubating youth-led climate and biodiversity micro-projects—from community nurseries to circular waste solutions—raising 45+ young conservation leaders.',
    featured: true,
    showInNav: true,
    sortOrder: 8,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/Gp-pic-LWC-scaled.jpg',
    fallbackParagraphs: [
      'The Eco Innovators Project trains and seeds cohorts of young changemakers to design and execute tangible environmental solutions in their own communities.',
      'More than 45 young conservation leaders have graduated from the fellowship, launching local reforestation, plastic recovery, and climate awareness initiatives.',
    ],
  },
  {
    slug: 'human-elephant-conflict-project',
    title: 'Human Elephant Conflict Project',
    pillar: 'community-intervention',
    location: 'Mount Cameroon National Park Corridor (Bakingili & Surrounding Villages)',
    beneficiaries: 'Forest-edge farming families & endangered forest elephants',
    summary:
      'Promoting peaceful coexistence between forest-edge farming communities and endangered Mount Cameroon forest elephants through early-warning and eco-deterrent strategies.',
    featured: true,
    showInNav: true,
    sortOrder: 9,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/05/Home2edited.jpg',
    fallbackParagraphs: [
      'Encroachment and habitat fragmentation around Mount Cameroon have intensified crop-raiding incidents and dangerous encounters between rural farmers and endangered forest elephants.',
      'Meg Wah collaborates with local communities and conservation partners like VoNat to deploy non-lethal bio-fencing, community sensitization, and livelihood resilience measures.',
    ],
  },
  {
    slug: 'eco-tech-climate-innovators-project',
    title: 'ECO-TECH Climate Innovators Project',
    pillar: 'policy-advocacy',
    location: 'Buea Municipality, Cameroon',
    beneficiaries: 'Youth civic technologists & municipal decision-makers',
    summary:
      'Empowering young people with GIS mapping, mobile data collection, and satellite monitoring tools to present evidence-based climate findings to municipal officials.',
    featured: true,
    showInNav: true,
    sortOrder: 10,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/Gp-pic-LWC-scaled.jpg',
    fallbackParagraphs: [
      'The ECO-TECH Climate Innovators Project equips Cameroonian youth with digital mapping, GIS, and environmental monitoring tools to document deforestation, flood risks, and waste hotspots.',
      'Participants synthesize field data into actionable policy briefs and present their findings directly to Buea municipal council officials and regional stakeholders.',
    ],
  },
  {
    slug: 'disposables-against-deforestation',
    title: 'Disposables Against Deforestation',
    pillar: 'community-intervention',
    location: 'Buea & Bokwai Communities, Cameroon',
    beneficiaries: 'Tree nurseries, households & youth volunteers',
    summary:
      'Upcycling single-use disposable containers and cups into biodegradable/reusable tree-nursery pots—turning urban waste streams directly into tens of thousands of forest seedlings.',
    featured: false,
    showInNav: true,
    sortOrder: 11,
    fallbackImageUrl: 'https://megwah.org/wp-content/uploads/2023/06/IMG_20220726_123440-scaled.jpg',
    fallbackParagraphs: [
      'Disposables Against Deforestation tackles plastic and disposable cup litter while slashing the cost of purchasing polythene nursery bags for community tree nurseries.',
      'Volunteers collect discarded disposable cups and containers from events and streets, transforming them into propagation vessels that nurture thousands of agroforestry and native tree seedlings.',
    ],
  },
]

export const MEGWAH_CATEGORIES = [
  {
    slug: 'events-commemorations',
    title: 'Events & Commemorations',
    description: 'World Environment Day, Biodiversity Day, Youth Day, and Humanitarian Day actions.',
  },
  {
    slug: 'community-engagement',
    title: 'Community Engagement',
    description: 'Grassroots restoration, clean water, agroforestry, and rural resilience.',
  },
  {
    slug: 'youth-leadership',
    title: 'Youth Leadership & Innovation',
    description: 'Eco-Tech, Eco Innovators, GYBN representation, and youth policy dialogues.',
  },
  {
    slug: 'conservation-wildlife',
    title: 'Conservation & Wildlife',
    description: 'Human-wildlife coexistence, forest protection, and biodiversity conservation.',
  },
  {
    slug: 'stories-testimonials',
    title: 'Stories & Testimonials',
    description: 'Voices, poems, and reflections from EcoKids, campers, and community members.',
  },
]

export function inferCategorySlugForPost(title: string, slug: string): string {
  const text = `${title} ${slug}`.toLowerCase()
  if (
    text.includes('day') ||
    text.includes('commemorate') ||
    text.includes('celebrating')
  ) {
    return 'events-commemorations'
  }
  if (text.includes('poem') || text.includes('testimonial') || text.includes('shared-experience')) {
    return 'stories-testimonials'
  }
  if (text.includes('chimpanzee') || text.includes('elephant') || text.includes('wildlife')) {
    return 'conservation-wildlife'
  }
  if (
    text.includes('eco-tech') ||
    text.includes('gybn') ||
    text.includes('leadership') ||
    text.includes('eco-chat')
  ) {
    return 'youth-leadership'
  }
  return 'community-engagement'
}

export const MEGWAH_IMPACT_STATS = [
  { value: 30000, suffix: '+', icon: 'trees' as const, label: 'Trees planted across degraded landscapes' },
  {
    value: 45,
    suffix: '+',
    icon: 'leaf' as const,
    label: 'Young conservation leaders raised through our Eco Innovators program',
  },
  { value: 20, suffix: '+', icon: 'mapPin' as const, label: 'Communities served across Cameroon' },
  {
    value: 40000,
    suffix: '+',
    icon: 'users' as const,
    label: 'People informed & sensitized on environment and sustainable development',
  },
  { value: 950, suffix: '+', icon: 'award' as const, label: 'Young Environmental Ambassadors raised' },
  { value: 60, suffix: '+', icon: 'heart' as const, label: 'Volunteers groomed at home and abroad' },
  {
    value: 5,
    suffix: '',
    icon: 'apple' as const,
    label: 'Community Orchards planted benefiting over 300 underserved children',
  },
]

export const MEGWAH_PILLARS = [
  {
    slug: 'eco-school',
    title: 'Eco-School',
    icon: 'sprout' as const,
    sortOrder: 1,
    description:
      'Experiential environmental education that connects children and adolescents directly with nature through EcoKids clubs, holiday Eco-Camps, and child-led Community Orchards.',
  },
  {
    slug: 'youth-leadership',
    title: 'Youth Leadership Training',
    icon: 'users' as const,
    sortOrder: 2,
    description:
      'Equipping young people aged 18–35 with conservation leadership, GIS & Eco-Tech mapping, climate innovation, and green entrepreneurship skills.',
  },
  {
    slug: 'community-intervention',
    title: 'Community Intervention',
    icon: 'trees' as const,
    sortOrder: 3,
    description:
      'Curative and preventive field restoration including agroforestry, indigenous seed preservation, clean water (WASH) infrastructure, and human-wildlife coexistence.',
  },
  {
    slug: 'policy-advocacy',
    title: 'Policy Advocacy',
    icon: 'scale' as const,
    sortOrder: 4,
    description:
      'Engaging municipal councils, traditional authorities, and global UN forums (UNEP & ECOSOC) to embed indigenous knowledge and environmental accountability into policy.',
  },
]

export const MEGWAH_ACTIVITIES = [
  {
    title: 'Youth Leadership Training',
    icon: 'users' as const,
    description: 'Mentoring 18–35 year-old Environmental Ambassadors and Eco Innovators.',
  },
  {
    title: 'Tree Planting & Reforestation',
    icon: 'trees' as const,
    description: 'Restoring Congo Basin watersheds and degraded community lands with 30,000+ trees.',
  },
  {
    title: 'Policy Level Advocacy',
    icon: 'scale' as const,
    description: 'Championing environmental governance locally in Cameroon and at UN forums.',
  },
  {
    title: 'Agroforestry Systems',
    icon: 'sprout' as const,
    description: 'Pairing fruit and nitrogen-fixing trees with smallholder farms for lasting resilience.',
  },
  {
    title: 'Organic Farming & Seed Sovereignty',
    icon: 'wheat' as const,
    description: 'Protecting indigenous food crops and promoting chemical-free regenerative farming.',
  },
  {
    title: 'WASH Activities',
    icon: 'droplets' as const,
    description: 'Expanding safe water access, watershed protection, and hygiene in vulnerable communities.',
  },
  {
    title: 'Conservation & Research',
    icon: 'microscope' as const,
    description: 'GIS mapping, traditional ecological knowledge documentation, and wildlife coexistence.',
  },
]

export const REPORT_2023_2024_PDF_URL =
  'https://megwah.org/wp-content/uploads/2024/12/megwah-activity-report-2023-2024.pdf'
