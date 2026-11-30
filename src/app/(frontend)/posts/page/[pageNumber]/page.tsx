import { permanentRedirect } from 'next/navigation'

export default function LegacyPostsPageNumberRedirect() {
  permanentRedirect('/our-blogs')
}
