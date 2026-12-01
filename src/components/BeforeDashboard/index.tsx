import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>Meg Wah (My Earth) — Content Management Dashboard</h4>
      </Banner>
      Quick actions for managing megwah.org:
      <ul className={`${baseClass}__instructions`}>
        <li>
          <SeedButton />
          {' to import or sync all live Meg Wah pages, 11 projects, photo albums, 18 blog posts, 2023–2024 PDF report, partners, and 301 redirects (or run '}
          <code>pnpm migrate:wp</code>
          {' from the terminal), then '}
          <a href="/" target="_blank" rel="noreferrer">
            view the live website
          </a>
          {'.'}
        </li>
        <li>
          Update organization-wide phone numbers, email, WhatsApp, Omprakash embed, and Cameroon
          Ecobank wire details in one place under <strong>Administration → Site Settings</strong>.
        </li>
      </ul>
    </div>
  )
}

export default BeforeDashboard
