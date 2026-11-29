# MegWah (`megwah.org`) Rebuild Plan — Payload CMS 3.x + Microsoft Azure

> [!IMPORTANT]
> **Engineering Conventions Applied Throughout This Plan**
> - **Package Manager**: `pnpm` exclusively across local scripts, Docker builds, type generation, linting, and GitHub Actions (`cmd` preferred on Windows).
> - **Single Source of Truth for UI & Content**: Every repeated data element (contact details, donation embeds, bank wire info, shared photo albums, UI cards, CTAs) lives in one Payload Global, Collection, or reusable React component—never duplicated across templates.
> - **Centralized Type Safety**: All data types in frontend blocks and components are imported directly from Payload's generated `src/payload-types.ts` (`pnpm payload generate:types`).
> - **Git Discipline**: Descriptive, atomic commits after every completed task/milestone.

---

## 1. Live Site Audit Summary (`https://megwah.org`)

The current website runs on **WordPress (`Neve` theme + `Elementor Pro` + `JetEngine` + `Slider Revolution`)** for **MegWah (My Earth)**, a UNEP-accredited and UN ECOSOC Special Consultative environmental NGO based in Buea, Cameroon.

### 1.1 Existing Pages Inventory (21 WP Pages Total)
| Category | Live URL(s) | Current Content & Role | Rebuild Action |
| :--- | :--- | :--- | :--- |
| **Home** | `/` | 4-slide Hero carousel, UNEP/ECOSOC intro + sticky YouTube video (`LqduBTdtKII`), Background + 4 Operational Pillars, 7 Impact Counters, 8-logo Partner carousel | Rebuild via `Pages` layout blocks with modernized UI |
| **About** | `/about/` | Hero banner, Why Our Mission Is Crucial, Vision/Mission/Objectives (`I–III`), What We Do (6 areas), Core Activities (7 icon cards) | Rebuild via `Pages` layout blocks (+ optional Team block) |
| **Projects Index** | `/our-projects/` | Hero banner + alphabetical card grid of 10 tagged projects | Rebuild with pillar filter tabs, summaries, and all **11** projects |
| **Project Details (11)** | `/agroforestry-project/`, `/community-orchard-for-kids-by-kids/`, `/eco-camp/`, `/ecokids/`, `/harnessing-and-promoting-local-and-traditional-knowledge-in-conservation/`, `/leadership-training/`, `/wash-project/`, `/eco-innovators-project/`, `/human-elephant-conflict-project/`, `/eco-tech-climate-innovators-project/`, `/disposables-against-deforestation/` *(currently unlisted!)* | Narrative rich text + filterable multi-album lightbox photo galleries (3–54 photos per project) | Migrate all **11** into `projects` + shared `gallery-albums` collections |
| **Annual Reports** | `/activities-report-2023-2024/` | Downloadable PDF (`megwah-activity-report-2023-2024.pdf`) + 16-photo highlight gallery | Migrate into `reports` collection + add `/reports` index |
| **Partner With Us** | `/partner-with-us/` | Hero, 2 Funding Needs (\$1,000 Water Pump, \$3,000 Demo Farm Land), Ambassador CTA, Volunteer Form, Ecobank Wire Details + Omprakash Donation Embed | Rebuild via `Pages` blocks + `funding-needs` & shared `DonationHub` |
| **Contact** | `/contact/` | Hero, Buea address/phone/email, Facebook/YouTube/WhatsApp links, Contact Form, Google Map (`Sosoloso, Molyko, Buea`) | Rebuild reading contact metadata from `SiteSettings` Global |
| **Donate** | `/donate/` | Full-width Omprakash fiscal sponsorship donation iframe | Rebuild using shared `DonationHub` (Omprakash + Ecobank wire tab) |
| **Blog Index & Posts** | `/our-blogs/` + **18 posts** at `/:year/:month/:day/:slug/` (2023–2025) | Blog grid + single article views with author, date, image, body, comments, search/archives | Migrate all **18** posts into `posts` collection with proper cards & categories |
| **Orphan Pages (2)** | `/portfolio/` (empty `"No data was found"`), `/nots/` (blank) | Legacy scratch/broken pages | 301 redirect `/portfolio` -> `/our-projects`; retire `/nots` |

### 1.2 Live Bugs & Content Drift Fixed by This Architecture
1. **Mismatched Contact Links**: Header top-bar displays `+237 675970806` while `href` dials `+237680528108`, and `info@megwah.org` links to the current page instead of `mailto:info@megwah.org`. Centralizing into `SiteSettings` fixes this everywhere.
2. **Inconsistent Donation Experience**: Header `DONATE NOW` goes to `/donate/` (iframe only, no Cameroon bank details), while Footer `Donate to us` goes to `/partner-with-us/`. A single `<DonationHub />` component solves both.
3. **Missing Blog Titles on `/our-blogs/`**: Current cards only render thumbnail + truncated excerpt without post title or date.
4. **Unlisted 11th Project**: *Disposables Against Deforestation* exists in the sitemap with 9 photos but lacked the JetEngine taxonomy tag, hiding it from `/our-projects/` and navigation.
5. **Duplicated Project Photo Albums**: Albums like *Climate Drawdown*, *Eco Innovators*, and *Regenerative Agriculture Workshop* are manually duplicated across 4 project pages (~42–54 photos each). Extracting `gallery-albums` eliminates media duplication.
6. **Form Input Bugs**: Placeholder typo `"Enter Nuber"` using `<input type="number">` (blocks `+237` formatting). Replaced by Payload Form Builder with proper `tel` validation.
7. **Broken Third-Party Script**: `Buttonizer` throws `HTTP 400` on every page load; replaced by a lightweight native quick-action bar (WhatsApp / Donate) toggleable in `SiteSettings`.

---

## 2. Target System Architecture (Payload CMS 3.x + Microsoft Azure)

Payload CMS 3.x runs natively inside the **Next.js App Router** as a single unified TypeScript application—eliminating the need to maintain or pay for two separate frontend and backend servers on Azure while enabling **Local API** zero-latency Server Components, **On-Demand ISR**, and **Live Preview**.

```mermaid
flowchart LR
    Visitors["Global Visitors & Donors"] --> AFD["Azure Front Door / DNS (TLS + CDN)"]
    Admins["MegWah Editors"] --> AFD
    AFD --> ACA["Azure Container Apps (Next.js 15 + Payload CMS 3.x)"]
    ACA --> Mongo["Azure Cosmos DB for MongoDB (vCore)"]
    ACA --> Blob["Azure Blob Storage (@payloadcms/storage-azure)"]
    Blob --> AFD
    ACA --> ACS["Azure Communication Services Email"]
    ACA -.-> KV["Azure Key Vault (Secrets via Managed Identity)"]
```

### Core Technical Stack
- **Framework & CMS**: Next.js 15 (App Router, React 19, `output: 'standalone'`) + **Payload CMS 3.x** (`@payloadcms/next`, Lexical RichText)
- **Styling & UI**: Tailwind CSS v4 + Radix UI / `shadcn/ui` primitives + `lucide-react` icons + `motion` (subtle scroll/counter animations) + `yet-another-react-lightbox` (accessible galleries)
- **Database**: `@payloadcms/db-mongodb` (**MongoDB** locally via Docker & **Azure Cosmos DB for MongoDB vCore** in production)
- **Storage & Media**: `@payloadcms/storage-azure` + `sharp` (auto-generating `thumbnail`, `card`, `gallery`, `hero` WebP variants + serving PDF reports)
- **Transactional Email**: **Azure Communication Services Email** (`@azure/communication-email` custom Payload email adapter / ACS SMTP) for Contact & Volunteer form notifications and Payload admin invites/password resets
- **Official Payload Plugins**:
  - `@payloadcms/plugin-seo` — SEO metadata & OpenGraph tags across all collections
  - `@payloadcms/plugin-form-builder` — CMS-configurable Contact, Volunteer & Ambassador forms with submission storage + email notifications
  - `@payloadcms/plugin-redirects` — 301 redirect management for legacy WordPress slugs
  - `@payloadcms/plugin-search` — Fast unified search across Posts, Projects, and Reports

---

## 3. Data Model: Collections, Globals & Reusable Blocks

All schemas generate types directly into `src/payload-types.ts`. Shared field groups (`slugField`, `linkField`, `heroFields`) are authored once as reusable field factories in `src/fields/`.

```mermaid
erDiagram
    PAGES ||--o{ LAYOUT_BLOCKS : "composes"
    PROJECTS }o--|| PILLARS : "belongs to"
    PROJECTS }o--o{ GALLERY_ALBUMS : "reuses albums"
    PROJECTS }o--o{ PARTNERS : "funded by"
    POSTS }o--o{ USERS : "authored by"
    POSTS }o--o{ CATEGORIES : "tagged in"
    POSTS }o--o| PROJECTS : "relates to"
    POSTS ||--o{ COMMENTS : "has moderated"
    REPORTS }o--o{ GALLERY_ALBUMS : "highlights"
    REPORTS }o--|| MEDIA : "PDF download"
```

### 3.1 Globals (Single Source of Truth)
1. **`SiteSettings` (`site-settings`)**:
   - **Identity & Accreditations**: Org name, tagline (*My Earth*), UNEP & UN ECOSOC accreditation badges/copy, logos.
   - **Contact & Location**: Primary & secondary phones (`+237 675 970 806`, `+237 680 528 108`), email (`info@megwah.org`), physical address, WhatsApp link, Facebook & YouTube URLs, Google Maps embed URL.
   - **Donation Hub Config**: Omprakash embed URL (`https://www.omprakash.org/global/meg-wah/donate/embed`), fiscal sponsor disclosure, and structured Cameroon wire details (`Ecobank, Buea branch`, IBAN, SWIFT, Account #).
   - **Floating Action Widget**: Optional toggle for quick WhatsApp / Donate button.
2. **`Header` (`header`)**: Top utility bar toggle, main nav items (with option to auto-populate `Our Projects` and `Reports` dropdowns directly from published collection items), and CTA button.
3. **`Footer` (`footer`)**: Mission blurb, dynamic contact column (pulled from `SiteSettings`), quick support links, copyright template.

### 3.2 Custom Collections (9 Collections)
| Slug | Purpose & Key Fields | Count to Migrate |
| :--- | :--- | :--- |
| **`users`** | Admin/editor auth (`role: admin \| editor`), author display `name`, `avatar`, `bio` | 2 (`admin`, `Enow Cynthia`) |
| **`media`** | Images & PDFs (`alt`, `caption`, focal point, auto `imageSizes`, Azure Blob sync) | ~180+ unique photos + 1 PDF + 8 logos |
| **`pages`** | Static/landing pages built with Payload `blocks`, drafts, ISR revalidation & SEO | 7 core pages |
| **`projects`** | `title`, `slug`, `pillar` (`eco-school \| youth-leadership \| community-intervention \| policy-advocacy`), `summary`, `location`, `featuredImage`, `content` (Lexical), `galleryAlbums` (rel), `extraPhotos`, `partners` (rel), `showInNav`, `featured` | **11 projects** |
| **`gallery-albums`** | Shared photo albums (`title`, `slug`, `eventDate`, `images[]` with captions) used by Filterable Lightbox Galleries across Projects & Reports without re-uploading | ~11 distinct named albums |
| **`posts`** | `title`, `slug`, `publishedAt`, `legacyUrl`, `authors` (rel), `categories` (rel), `relatedProject` (rel), `featuredImage`, `excerpt`, `content` (Lexical), `allowComments` | **18 blog posts** |
| **`categories`** | Structured taxonomy (`title`, `slug`, `description`) replacing WP's `Uncategorized` | 5–6 curated categories |
| **`comments`** | Public blog comments (`post` rel, `authorName`, `authorEmail`, `website`, `comment`, `status: pending \| approved \| spam`) | Moderated workflow ready |
| **`reports`** | Annual/activity reports (`title`, `slug`, `period`, `summary`, `coverImage`, `pdfFile` upload, `highlightImages` / `galleryAlbums`, `publishedAt`) | **1 report** (`2023-2024`), ready for future years |
| **`partners`** | Institutional partners & funders (`name`, `logo`, `websiteUrl`, `featuredOnHome`, `sortOrder`) | **8+ partners** |
| **`funding-needs`** | Specific project funding appeals (`title`, `targetAmountUSD`, `raisedAmountUSD`, `summary`, `image`, `status`, `ctaLink`) rendered on `/partner-with-us` | **2 active appeals** (\$1,000 & \$3,000) |

*(Plus plugin-managed `forms`, `form-submissions`, `redirects`, and `search` collections.)*

---

## 4. Component Redesign & Reusable Design System

### 4.1 Visual Direction: *"Canopy & Earth Editorial"*
- **Refined Brand Palette** (CSS variables / Tailwind v4 `@theme` tokens):
  - `canopy-950` (`#0D2101`) & `canopy-800` (`#204E03` / `#245A03`) — deep authoritative forest backgrounds & headings
  - `leaf-600` (`#5D9A02`) & `leaf-400` (`#98D242`) — interactive accents, badges, active indicators, progress bars
  - `earth-50` (`#F7F8F4`) & `earth-100` (`#EEF1E8`) — warm organic page surfaces replacing sterile page-builder white
  - `ink-900` (`#1C2419`) & `ink-600` (`#4A5546`) — high-contrast accessible body copy (WCAG AA/AAA)
- **Streamlined Typography** (`next/font/google` — zero layout shift, down from 5 heavy fonts to 2):
  - **Display / Headings**: `Plus Jakarta Sans` (or `Outfit`) — bold, geometric, human warmth
  - **Body & UI**: `Inter` (or `DM Sans`) — crisp legibility across dense project narratives and mobile screens

### 4.2 Reusable Block & UI Component Architecture (`src/components/` & `src/blocks/`)
Every component accepts props typed strictly via `Extract<Page['layout'][number], { blockType: '...' }>` or collection types from `@/payload-types`:
1. **Primitives (`src/components/ui/` & `src/components/shared/`)**:
   - `<SectionShell />` — standardized spacing, background theme (`light | warm | canopy-dark | image-overlay`), and eyebrow/heading layout
   - `<CMSLink />` — unified internal (`pages`, `projects`, `posts`, `reports`) & external link resolver
   - `<MediaResource />` — responsive Next.js `<Image>` / PDF link renderer backed by Payload `Media` type
   - `<RichText />` — custom Lexical serializer supporting headings, callouts, embedded media, and lists
2. **Domain & Layout Blocks (`src/blocks/`)**:
   - `HeroCarouselBlock` — accessible, fast cross-fade hero with real deep-links to `/eco-camp`, `/ecokids`, `/our-projects`, and `/donate` (replacing heavy jQuery Slider Revolution)
   - `PageHeroBlock` — inner-page breadcrumb + atmospheric photo header
   - `AccreditationVideoBlock` — UNEP/ECOSOC trust badges + lightweight YouTube facade (`LqduBTdtKII`) with optional Picture-in-Picture mini-player
   - `PillarsGridBlock` — interactive 4-pillar showcase (*Eco-School*, *Youth Leadership*, *Community Intervention*, *Policy Advocacy*) linking directly to filtered projects
   - `ImpactStatsBlock` — viewport-triggered animated counters for all 7 MegWah impact metrics
   - `PartnersMarqueeBlock` — smooth infinite/pause-on-hover partner logo strip powered by `partners` collection
   - `FilterableGallery` — shared component powering both Project multi-album tab galleries and Annual Report photo grids with keyboard/touch lightbox
   - `FundingNeedsBlock` — visual appeal cards with goal badges (\$1,000, \$3,000) & one-click pre-filled donor notes
   - `DonationHubBlock` — tabbed/dual experience combining **Online Tax-Deductible Giving (Omprakash 501(c)(3) iframe)** + **Direct Cameroon Bank/Wire Transfer (copy-to-clipboard IBAN/SWIFT from `SiteSettings`)**, reused identically on `/donate` and `/partner-with-us`
   - `FormBlock` — dynamic renderer for `@payloadcms/plugin-form-builder` (Contact & Volunteer forms) with `react-hook-form`, client/server validation, honeypot spam protection, and toast confirmation

---

## 5. Step-by-Step Execution Roadmap (Start to Finish)

### Phase 1: Project Scaffolding & Local Dev Infrastructure
1. Initialize Git repository in `c:\Users\MICHAEL\Documents\GitHub\megwah.org` and bootstrap **Payload CMS 3.x + Next.js 15** (`@payloadcms/db-mongodb`) using `pnpm`.
2. Configure `docker-compose.dev.yml` with local **MongoDB 7** and **Azurite** (local Azure Blob Storage emulator) so database and media upload testing mirror Azure locally.
3. Set up Tailwind CSS v4 design tokens, `shadcn/ui` primitives, ESLint, Prettier, strict TypeScript, and `pnpm generate:types` workflow.
4. *Commit*: `chore: scaffold payload cms 3 nextjs app with mongodb, pnpm, and local docker stack`

### Phase 2: Schema Engineering (Globals, Collections, Fields & Plugins)
1. Build reusable field factories (`slug`, `link`, `hero`, `auditMetadata`).
2. Implement `Users`, `Media`, `Categories`, `Partners`, `GalleryAlbums`, `FundingNeeds`, `Projects`, `Posts`, `Comments`, `Reports`, and `Pages` collections + `SiteSettings`, `Header`, and `Footer` globals.
3. Configure `@payloadcms/plugin-seo`, `@payloadcms/plugin-form-builder`, `@payloadcms/plugin-redirects`, `@payloadcms/plugin-search`, and `@payloadcms/storage-azure` (conditionally enabled when Azure credentials are present).
4. Configure Next.js On-Demand Revalidation (`revalidatePath` / `revalidateTag`) in Payload `afterChange` / `afterDelete` hooks and run `pnpm payload generate:types`.
5. *Commit*: `feat(cms): define collections, globals, layout blocks, and payload plugins`

### Phase 3: Automated WordPress-to-Payload Content & Media Migration
1. Build `scripts/migrate-megwah.ts` using Payload's Local API:
   - Pulls structured JSON from `https://megwah.org/wp-json/wp/v2/` (`pages`, `posts`, `media`, `users`, `categories`) + parses Elementor HTML for multi-tab project galleries, impact counters, funding appeals, and the 2023–2024 PDF report.
   - Deduplicates media files by source URL hash, downloads originals, uploads into Payload `media` (generating optimized sizes), and builds shared `gallery-albums`.
   - Converts post & project HTML cleanly into Payload **Lexical JSON** AST.
   - Populates all **11 projects**, **18 blog posts**, **1 annual report**, **8 partners**, **2 funding needs**, **7 core pages**, **2 forms** (Contact & Volunteer), `SiteSettings`/`Header`/`Footer`, and **301 redirects** (including `/portfolio` -> `/our-projects` and legacy post/project URLs).
2. Verify 100% content & asset parity in Payload Admin (`/admin`).
3. *Commit*: `feat(migration): add automated wordpress content and media migration pipeline`

### Phase 4: Frontend Design System & Redesigned Blocks/Templates
1. Build Global `<Header />` (top utility bar, responsive mega/dropdown menus for Projects & Reports, mobile sheet drawer, Donate CTA) and `<Footer />` driven by Globals + `SiteSettings`.
2. Build all reusable layout blocks (`HeroCarouselBlock`, `AccreditationVideoBlock`, `PillarsGridBlock`, `ImpactStatsBlock`, `PartnersMarqueeBlock`, `ActivitiesGridBlock`, `FundingNeedsBlock`, `DonationHubBlock`, `FormBlock`, `ContactMapBlock`).
3. Build collection archive & detail templates:
   - `/our-projects` (filterable by the 4 Operational Pillars + search) & `/our-projects/[slug]` (hero, metadata sidebar, rich narrative, multi-album `FilterableGallery`, related posts)
   - `/our-blogs` (featured story + categorized post grid with titles/dates/excerpts, search & pagination) & single post view (author bio, reading time, social share, moderated comments, related stories)
   - `/reports` & `/reports/[slug]` (embedded PDF preview/download card + highlight gallery)
4. Add SEO `generateMetadata`, dynamic `sitemap.ts`, `robots.ts`, OpenGraph image fallbacks, and Payload Live Preview.
5. *Commit series*: Atomic commits per layer (`feat(ui): ...`, `feat(blocks): ...`, `feat(routes): ...`).

### Phase 5: Quality Assurance, Accessibility & Performance Verification
1. Run `pnpm payload generate:types`, `pnpm tsc --noEmit`, `pnpm lint`, and production `pnpm build`.
2. Verify every route from the original sitemap + 301 redirects, form submissions, mobile responsiveness (`375px`, `768px`, `1280px+`), Lighthouse accessibility/SEO/performance, and admin CRUD workflows.
3. *Commit*: `test(qa): verify build, redirects, types, and responsive layouts`

### Phase 6: Microsoft Azure Infrastructure, Containerization & Cutover
1. Create production multi-stage `Dockerfile` (Node 22 Alpine, `corepack enable pnpm`, Next.js `standalone` build, `/api/health` endpoint) and `.dockerignore`.
2. Author Azure Infrastructure-as-Code (`infra/main.bicep`):
   - **Azure Container Registry (ACR)**
   - **Azure Cosmos DB for MongoDB (vCore)** (or MongoDB Atlas on Azure, TLS enforced, automated backups)
   - **Azure Storage Account** (`media` Blob container for `@payloadcms/storage-azure`)
   - **Azure Communication Services** (Email service + verified domain `megwah.org`)
   - **Azure Key Vault** + User-Assigned Managed Identity
   - **Azure Container Apps** (HTTPS ingress, min replicas `1` to prevent cold starts, secret bindings)
3. Create `.github/workflows/deploy-azure.yml` (runs `pnpm` typecheck/lint -> builds & pushes image to ACR -> updates Container App revision).
4. Run production migration/seed against Azure MongoDB & Blob Storage, verify on staging URL, bind custom domain `megwah.org` + managed TLS certificate, and cut over DNS.
5. *Commit*: `ci(azure): add multi-stage dockerfile, bicep iac, and github actions deployment`

---

## 6. Confirmed Architectural Decisions

- **Database Engine**: **MongoDB** via `@payloadcms/db-mongodb` (local MongoDB 7 container in development; **Azure Cosmos DB for MongoDB vCore** / MongoDB Atlas on Azure in production).
- **URL Routing & SEO**: **Clean hierarchical URLs** (`/our-projects/[slug]`, `/our-blogs/[slug]`, `/reports/[slug]`) paired with automatic **301 redirects** from all legacy WordPress URLs (`/agroforestry-project/`, `/:year/:month/:day/:slug/`, `/activities-report-2023-2024/`, `/portfolio/`).
- **Blog Comments**: **Moderated comments** stored in Payload's `comments` collection (`pending` status by default, requiring admin approval before appearing publicly).
- **Email Delivery**: **Azure Communication Services Email** integrated directly into Payload CMS for Contact/Volunteer form alerts and admin authentication emails.
