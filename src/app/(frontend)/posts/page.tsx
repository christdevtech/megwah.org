import { permanentRedirect } from 'next/navigation'

export default function LegacyPostsIndexRedirect() {
  permanentRedirect('/our-blogs')
}
