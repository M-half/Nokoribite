<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Nokoribite Mandatory Development Rules

## 1. Development Order
1. **Frontend components 1 by 1** (`components/` or `components/ui/`), verified visually at `/showcase`.
2. **Assemble into Sections** (Hero, Stats, 4W1H, Safety, CTA, Footer).
3. **Assemble into Pages** (`app/(public)/`, `app/(konsumen)/`, `app/(crew)/`, `app/(admin)/`).
4. **Backend integration in Ubuntu/WSL** (PostgreSQL, Drizzle ORM, NextAuth, Server Actions).
