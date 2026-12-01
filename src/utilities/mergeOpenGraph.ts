import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'Meg Wah (My Earth) is a UNEP-accredited and UN ECOSOC consultative environmental organization in Buea, Cameroon empowering communities, children, and young people.',
  images: [
    {
      url: `${getServerSideURL()}/api/favicon`,
      alt: 'Meg Wah – My Earth',
    },
  ],
  siteName: 'Meg Wah – My Earth',
  title: 'Meg Wah – My Earth | Grassroots Conservation in Cameroon',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
