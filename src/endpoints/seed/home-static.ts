import type { RequiredDataFromCollectionSlug } from 'payload'
import { MEGWAH_IMPACT_STATS, MEGWAH_PILLARS } from './megwahData'

// Pre-seeded fallback for the Meg Wah Home page so '/' renders Meg Wah immediately even before running `pnpm migrate:wp`
export const homeStatic: RequiredDataFromCollectionSlug<'pages'> = {
  slug: 'home',
  _status: 'published',
  title: 'Meg Wah – My Earth',
  hero: {
    type: 'pageBanner',
    eyebrow: 'UNEP Accredited • UN ECOSOC Consultative Status',
    heading: 'Humans Thriving in Harmony With Nature',
    subheading:
      'Empowering local communities, children, and young people across Cameroon to restore ecosystems, lead climate action, and protect our shared Earth.',
    links: [
      {
        link: {
          type: 'custom',
          appearance: 'default',
          label: 'Explore Our Projects',
          url: '/our-projects',
        },
      },
      {
        link: {
          type: 'custom',
          appearance: 'outline',
          label: 'Donate Now',
          url: '/donate',
        },
      },
    ],
  },
  meta: {
    title: 'Meg Wah – My Earth | Grassroots Environmental Conservation in Cameroon',
    description:
      'Meg Wah (My Earth) is a UNEP-accredited environmental organization in Buea, Cameroon empowering youth and communities through Eco-Schools, reforestation, WASH, and policy advocacy.',
  },
  layout: [
    {
      blockType: 'accreditationVideo',
      eyebrow: 'UN Accredited Grassroots Organization',
      heading: 'Learning To Build a Better World Together',
      description:
        'Meg Wah (My Earth) is accredited by the United Nations Environment Programme (UNEP) and holds Special Consultative Status with the UN Economic and Social Council (ECOSOC). Rooted in Buea, Cameroon, we bridge local action with global ecological stewardship.',
      highlights: [
        { label: 'UNEP Accredited Organization' },
        { label: 'UN ECOSOC Special Consultative Status' },
        { label: 'US 501(c)(3) Fiscal Sponsorship via Omprakash' },
      ],
      youtubeVideoId: 'LqduBTdtKII',
      videoTitle: 'Ako Peter – Meg Wah, Cameroon',
      enableStickyMiniPlayer: true,
    },
    {
      blockType: 'missionPillars',
      watermarkText: 'Background',
      heading: 'Meg Wah Background & Four Operational Pillars',
      leadParagraph:
        'Cameroon sits at the crossroads of the Congo Basin rainforest and West African biodiversity hotspots—yet faces accelerating deforestation, watershed degradation, and climate vulnerability.',
      secondaryParagraph:
        'We envision a Cameroon and a world where humans live and thrive in harmony with nature, operationalized through four interconnected pillars:',
      pillars: MEGWAH_PILLARS.map((p) => ({
        title: p.title,
        icon: p.icon,
        description: p.description,
        enableLink: false,
      })),
    },
    {
      blockType: 'impactStats',
      eyebrow: 'Measurable Grassroots Impact',
      heading: 'Our Footprint Across Cameroon',
      stats: MEGWAH_IMPACT_STATS,
    },
    {
      blockType: 'partnersCarousel',
      eyebrow: 'Global & Local Solidarity',
      heading: 'Our Partners & Funders',
      subtitle:
        'Working hand-in-hand with philanthropic foundations, grassroots movements, and conservation allies worldwide.',
    },
  ],
}
