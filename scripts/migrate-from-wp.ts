import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { seed } from '../src/endpoints/seed'

async function main() {
  console.log('==============================================================')
  console.log(' MegWah (megwah.org) — WordPress to Payload CMS Migrator')
  console.log('==============================================================')

  const payload = await getPayload({ config })
  await seed({ payload })

  const [pages, projects, posts, reports, albums, partners, needs, redirects, media] =
    await Promise.all([
      payload.count({ collection: 'pages' }),
      payload.count({ collection: 'projects' }),
      payload.count({ collection: 'posts' }),
      payload.count({ collection: 'reports' }),
      payload.count({ collection: 'gallery-albums' }),
      payload.count({ collection: 'partners' }),
      payload.count({ collection: 'funding-needs' }),
      payload.count({ collection: 'redirects' }),
      payload.count({ collection: 'media' }),
    ])

  console.table({
    Pages: pages.totalDocs,
    Projects: projects.totalDocs,
    'Blog Posts': posts.totalDocs,
    Reports: reports.totalDocs,
    'Gallery Albums': albums.totalDocs,
    Partners: partners.totalDocs,
    'Funding Needs': needs.totalDocs,
    'Media Assets': media.totalDocs,
    '301 Redirects': redirects.totalDocs,
  })

  process.exit(0)
}

main().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
