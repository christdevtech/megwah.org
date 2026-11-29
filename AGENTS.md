# Agents — MegWah (`megwah.org`) Project Guidelines

## 1. Primary Skill Mandate (Always Active Across Conversations)

This project **primarily uses the official Payload CMS skill** located at `.agents/skills/payload/`.
Whenever doing **anything** in this project (schema design, collections, globals, fields, hooks, access control, Local/REST API queries, adapters, endpoints, plugins, or debugging):

1. **Always consult `.agents/skills/payload/SKILL.md` first** for core patterns, security pitfalls, and architecture rules.
2. **Consult the detailed reference guides in `.agents/skills/payload/reference/`** before implementing or modifying Payload code:
   - `.agents/skills/payload/reference/FIELDS.md` & `FIELD-TYPE-GUARDS.md` — Field types, `slugField()`, validation, conditional admin UI
   - `.agents/skills/payload/reference/COLLECTIONS.md` — Auth, uploads, drafts/versioning, live preview
   - `.agents/skills/payload/reference/HOOKS.md` — Lifecycle hooks, Next.js revalidation with `context.disableRevalidate`, preventing infinite hook loops
   - `.agents/skills/payload/reference/ACCESS-CONTROL.md` & `ACCESS-CONTROL-ADVANCED.md` — Collection/field/global RBAC and row-level query constraints
   - `.agents/skills/payload/reference/QUERIES.md` — Local API (`overrideAccess: false` when passing `user`), `select`, `depth`
   - `.agents/skills/payload/reference/ADAPTERS.md` — MongoDB (`@payloadcms/db-mongodb`), Azure Blob Storage (`@payloadcms/storage-azure`), Email adapters, and threading `req` through nested hook operations
   - `.agents/skills/payload/reference/ENDPOINTS.md`, `ADVANCED.md`, `PLUGIN-DEVELOPMENT.md` — Custom endpoints, jobs, plugins

## 2. Project Engineering Rules

- **Package Manager & Shell**: Always use `pnpm` (prefer `cmd` on Windows for package manager, typecheck, and build commands).
- **Centralized Types**: Always import data types from `@/payload-types` (`src/payload-types.ts`) and run `pnpm generate:types` + `pnpm generate:importmap` after schema or component-path changes. Never duplicate CMS data interfaces manually.
- **Single Source of Truth (DRY)**: Never duplicate content or UI logic in multiple places. Use Payload Globals (`site-settings`, `header`, `footer`), shared collections (`gallery-albums`, `partners`), reusable field factories (`src/fields/`), and reusable React blocks/components.
- **Git Commits**: Make descriptive, atomic git commits after every completed task/milestone.
