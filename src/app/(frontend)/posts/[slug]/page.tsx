import { permanentRedirect } from 'next/navigation'

type Args = {
  params: Promise<{ slug?: string }>
}

export default async function LegacyPostDetailRedirect({ params }: Args) {
  const { slug = '' } = await params
  permanentRedirect(slug ? `/our-blogs/${encodeURIComponent(slug)}` : '/our-blogs')
}
