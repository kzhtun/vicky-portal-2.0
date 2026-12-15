# Decisions & Open Questions

## Open — confirm with Vicky
| # | Item | Current assumption |
|---|------|--------------------|
| 1 | Fees S$368 / S$1,668 | Annual; renewal same price |
| 2 | VIP benefits | VIP-only courses, events, offers |
| 3 | Diamond $500k / Car $400k | Example high-value listings → Enquire |
| 4 | Annual report $50,000 / $1M | Configurable report targets |
| 5 | Loyalty earn/redeem rules | Configurable in settings |
| 6 | Company member price | Not in notes — configurable; **needed before Slice 2** |
| 7 | 10 GB per member | Cap, not expected usage |
| 8 | Brand colours, logo, font | Indigo accent + grey surfaces + Inter until provided |
| 9 | Membership fees GST-inclusive or exclusive? | Treat as GST-inclusive until confirmed; **needed before Slice 2** |
| 10 | "Points credited immediately" | Credited when Finance confirms payment (manual payments make checkout-time impossible) |

## Open — team
| # | Item | Current assumption |
|---|------|--------------------|
| T1 | Expired members reaching `/account/status` to renew | Allowed: the status page is outside the gate for pending, unpaid AND expired |
| T2 | Entry points for directory, live video, library, loyalty (no bottom-nav tab) | Home quick links + Account menu |
| T3 | "Payment confirmed" email in Slice 2 or Phase 4 | Slice 2 sends it (Mailpit locally); Phase 4 adds the rest |

## Decided
| Date | Decision | Reason |
|---|---|---|
| 2026-12-11 | Stack: Next.js + PostgreSQL (Drizzle) + Better Auth + R2 + Resend | Industry-standard, lightweight, cheap to host, no vendor lock-in — **auth/DB layer superseded 2026-12-14 (Payload)** |
| 2026-12-11 | Not using Supabase | Simpler local setup (1 DB container), standard architecture |
| 2026-12-11 | Local: Docker Compose (Postgres, RustFS, Mailpit) | Same code path as production |
| 2026-12-11 | Payments v1: QR + invoice, manual Finance confirmation | From brief |
| 2026-12-11 | No crypto, no card gateway in v1 | From brief |
| 2026-12-11 | UI: Tailwind + shadcn/ui as the single design system (no Ant Design) | Mobile-first member app, one look across app, best AI-agent support — **admin part superseded 2026-12-14 (Payload admin UI)** |
| 2026-12-11 | GST per product: inclusive/exclusive flag | From brief |
| 2026-12-11 | Unit tests: Vitest 5, config `vitest.config.mts`, tests in `src/**/*.test.ts` | Stack choice; `.mts` avoids Vite CJS-config warning |
| 2026-12-11 | `@types/node` ^20 → ^22 | Required by Vitest 5; matches local Node 22 |
| 2026-12-11 | shadcn style `base-nova` (Base UI + `cn` package), not `new-york` (Radix) | Current shadcn default; already initialised; same component API |
| 2026-12-11 | Forms use shadcn `Field` + react-hook-form `Controller` (no `Form` wrapper in base-nova) | base-nova replaces `Form` with `Field` |
| 2026-12-11 | `use-mobile.ts` rewritten with `useSyncExternalStore` | Generated version fails `react-hooks/set-state-in-effect` lint |
| 2026-12-11 | Font: Inter (`--font-sans`) + Geist Mono; placeholder "VD" logo | Until Vicky provides brand assets (open item 8) |
| 2026-12-11 | Member Home URL is `/home`; `/` stays the public landing page | Route groups can't share a URL |
| 2026-12-11 | Nav items defined once in `src/components/app/{member,admin}-nav.ts` | Bottom nav, sidebar and page titles read the same list — **admin-nav superseded 2026-12-14 (Payload builds the admin nav)** |
| 2026-12-11 | `/account/status` (unpaid/pending applicants) must live outside the `(member)` layout | Otherwise the access gate would block it; handle with guards |
| 2026-12-14 | Light / Dark / System theme switching (next-themes, default System) for public, member and admin areas — replaces "light mode only for v1" | Requested by Kevin; dark tokens already in `globals.css`, no new dependency |
| 2026-12-14 | Theme colours: very light grey page / very dark grey (not black) in dark mode, white/dark-grey cards and bars, navy-indigo accent; logo recoloured indigo | Chosen by Kevin; placeholder until Vicky confirms brand (open item 8); all text ≥ 4.5:1 contrast |
| 2026-12-14 | Switchable accent colour: Indigo (default), Emerald, Gold, Burgundy — in the Appearance menu for members and admin/finance; saved per browser (localStorage), not per user yet | Requested by Kevin; per-user saving and an admin-set default come later with profiles/settings |
| 2026-12-14 | Build order: vertical slices (Login → Apply/approve/pay → Access gate + Home → Courses → Referrals → Shop → Loyalty → Content/Live → Reports), member + admin together | Each feature works end to end; member and admin stay in step; no throwaway sample screens. Scope unchanged |
| 2026-12-14 | Native mobile app (React Native/Expo): deferred until after v1; mobile web + PWA first | Brief §11 excludes native; would need an API layer, second UI and App Store payment review. Revisit with Vicky after launch |
| 2026-12-14 | **Payload 3 inside the Next.js app** replaces Better Auth, hand-written Drizzle schemas and the hand-built admin. Postgres via `@payloadcms/db-postgres`, files via `@payloadcms/storage-s3` (RustFS/R2), email via `@payloadcms/email-nodemailer` (Mailpit/Resend SMTP) | Team is not familiar with Drizzle or Better Auth; the backoffice (~15 sections) is half the project and Payload generates its CRUD screens, auth and access control. Still one codebase, own Postgres, open source, no vendor lock-in |
| 2026-12-14 | Admin/finance backoffice = Payload admin at `/admin` (its own UI, themed with the indigo accent). shadcn/ui stays the design system for public + member pages. The Phase 0 placeholder admin shell is removed | Payload's admin is generated; rebuilding it in shadcn would undo the time saved |
| 2026-12-14 | Route groups: `(frontend)` (public + member, own root layout) and `(payload)` (Payload admin + API). Existing root layout moves into `(frontend)` | Payload requires its own root layout |
| 2026-12-14 | `profiles` table from the brief = Payload `users` auth collection (profile fields + `role`); `settings` = Payload global | Payload's auth collection is the user record |
| 2026-12-14 | Local API rule: when acting for a user, always pass `user` and `overrideAccess: false` | Payload's Local API skips access control by default |
| 2026-12-14 | Each module is built as backend (collection + access + hooks) → admin (generated + custom buttons) → mobile page → tests, then plugged in before the next module | Kevin's plan: admin and mobile in parallel per module |
| 2026-12-14 | Local Postgres: compose project name `vicky-portal`, `postgres:17`, DB `vicky_portal`, user/password `vicky`/`vicky` (local only), named volume `postgres-data`, port overridable via `POSTGRES_PORT`; compose reads the same `.env` as the app | Fixed project name keeps the volume stable if the folder is renamed; one env file for app + Docker; dev-only credentials, production uses Neon via `DATABASE_URL` |
| 2026-12-14 | Mobile UI mockups (6 screens, `docs/design/mockups/`) approved as the design reference; `docs/DESIGN.md` records the visual language. Light / Dark / System applies to the member app AND the Payload admin (Payload's built-in theme switch, themed with our accent) | Provided by Kevin; one look across member and admin |

| 2026-12-15 | Start from scratch with `create-payload-app` blank template + PostgreSQL (not create-next-app + installing Payload). Earlier Phase 0 code not reused | Kevin chose to rebuild step by step; template gives Payload's official `(frontend)`/`(payload)` wiring, so the "install Payload" and "move into route groups" steps are not needed |
| 2026-12-15 | Node 24 (`.nvmrc` = 24, `engines` `>=24.22.3 <25`) replaces Node 22 | Payload 3.96 needs Node ≥22.23.5 or ≥24.22.3; 24 is the current LTS and is supported on Vercel |
| 2026-12-15 | Env var `DATABASE_URL` (Payload template name) replaces `DATABASE_URI` in `.env`, `.env.example` and docs | Follow the generated code rather than edit it |
| 2026-12-15 | Template's `docker-compose.yml`, `Dockerfile`, `.env`, `.git`, `.yarnrc` dropped (ours kept); `test` script uses npm not pnpm; root `CLAUDE.md` points to `docs/AGENTS.md` and Payload's skill in `.claude/skills/payload/` | One package manager (npm); our compose already set up |
| 2026-12-15 | npm 11 install scripts for `esbuild` / `fsevents` left unapproved | Not needed: esbuild loads its platform binary from optional deps (checked); revisit only if a build step fails |
| 2026-12-15 | Users access: `/admin` = admin + finance; create & delete users = admin; read = staff (all) or self; update = admin (all) or self; `role` field set/changed by admin only, stored in the login token (`saveToJWT`) | Members must never reach /admin or promote themselves; finance needs to see members but not manage accounts |
| 2026-12-15 | First-ever user becomes `admin` automatically (Users `beforeChange` hook); the existing local first user (id 1) was set to admin by SQL once | Default role is `member`, which would lock the first account out of /admin |
| 2026-12-15 | `fullName` optional in the database for now | Making it required would block the schema update on the existing user row; the apply form (Slice 2) will require it with Zod |
| 2026-12-15 | Role checks: pure functions in `src/lib/roles.ts`; Payload access functions in `src/access/` | Pure logic is unit-testable; `src/access/` is Payload's usual place for reusable access rules |
| 2026-12-15 | Tests: Vitest 4.0.18 (from the Payload template, not 5). `npm run test:unit` = `src/**/*.test.ts` (no DB); `npm run test` = unit + DB integration `tests/int/*.int.spec.ts` (needs Docker Postgres up); e2e (`npm run test:e2e`, Playwright) run separately | Keep the template's tested versions; DB tests prove access rules really work |
| 2026-12-15 | Admin theme lives in `src/app/(payload)/custom.scss` (Payload's intended custom-CSS file, imported by the generated layout) inside `@layer payload`; only CSS variables + a few class overrides, no Payload files patched | Survives Payload upgrades; same look as `docs/DESIGN.md` |
| 2026-12-15 | Admin light/dark = Payload's own theme switch (`admin.theme: 'all'`, per user in Account; cookie `payload-theme`), separate from the member app's switch | Built in, no extra code; linking both switches can come later |
| 2026-12-15 | Admin font Inter via `next/font/google` in a Payload provider (`src/admin/components/FontProvider.tsx`) | Self-hosted at build time (no browser calls to Google); same font as member app |
| 2026-12-15 | Dark accent is a lighter indigo (`#4F46E5`, links `#A5B4FC`) than light (`#3730A3`) | Navy indigo is too dark to read on a dark page; white-on-accent stays ≥ 4.5:1 |
| 2026-12-15 | GraphQL disabled: `graphQL: { disable: true }` in `payload.config.ts`; `src/app/(payload)/api/graphql` and `graphql-playground` routes deleted (REST `api/[...slug]` kept). `graphql` package stays installed (Payload peer dependency) | Member pages use the Local API and the admin uses REST; a second public API is extra attack surface we don't use. Deliberate exception to "don't hand-edit `(payload)`" |
| 2026-12-15 | Sample users `admin@` / `finance@` / `member@sample.test`, shared password from `SEED_PASSWORD` in `.env`; seed is re-runnable and refuses `NODE_ENV=production` | `.test` is a reserved domain (no real mail); no secrets in code; sample data never reaches production |
| 2026-12-15 | Member/public UI: Tailwind 4 + shadcn `base-nova` (shadcn 4.24 has no `base-nova` preset flag: `init -b base -p nova` produces style `base-nova`). Tailwind CSS only imported by `(frontend)` layout, so the Payload admin is unaffected (checked) | Matches the stack; keeps admin styling separate |
| 2026-12-15 | Theme tokens: light page `#F4F4F6`, cards white; dark page `#161618`, cards `#202024`; `--radius` 12px; accents via `<html data-accent>` — indigo `#3730A3` (dark `#4F46E5`), emerald `#047857`, gold `#A16207`, burgundy `#9F1239`, each with a soft tint; status badge variants (soft, neutral, success, success-solid, warning, danger) as in DESIGN.md | From the mockups; white text on every accent ≥ 4.5:1 |
| 2026-12-15 | Accent saved in localStorage (`vd-accent`) and applied by a tiny inline `<head>` script before paint; theme by `next-themes` (`theme` key) | No colour flash on load; per-user saving comes later |
| 2026-12-15 | shadcn components edited where the mockups differ: `Button` size `xl` (48px, rounded-xl) and white `outline` buttons; `Badge` status variants | shadcn components are owned code; matches mockups |
| 2026-12-15 | `/design` dev-only preview page (404 in production) | Quick phone check of theme/accents/components without real data |
| 2026-12-15 | Root `AGENTS.md` is generated by `next dev` (Next.js agent rules) and kept/committed; it points to `docs/AGENTS.md` for project rules | Next re-creates it on every `dev` run; removing it only leaves an uncommitted change |
| 2026-12-15 | Lighter UI, less rounded (Kevin): base radius 8px — buttons/inputs 8px, cards ≈ 12px; buttons 44px tall; 1px borders, no shadows; titles and big numbers ~24px bold, card titles 16px semibold. Admin corners matched (6 / 8 / 12px). Replaces the 12px / 16px radius and 48px buttons above | Measured from the mockups (2× screenshots); the first pass was too round and heavy |
| 2026-12-15 | Font: **Lato** (weights 300 / 400 / 700) for member app and Payload admin, via `next/font/google` (self-hosted). Replaces Inter. No 500/600 weights: `font-medium` → 400, `font-semibold` → 700 | Chosen by Kevin after comparing Inter, Playfair Display, Plus Jakarta Sans, Cormorant Garamond on a sample page; brand font still open item 8 |
| 2026-12-15 | Native app palette (Kevin: previous colours too strong / "AI-looking"): iOS system colours — page `#F2F2F7`, borderless white cards, hairlines `#E5E5EA`, secondary text `#6C6C70`; dark `#111113` / `#1C1C1E` / `#2C2C2E`. Accents: indigo `#5856D6` (dark `#5E5CE6`), emerald `#1E7B34`, gold `#8F6400`, burgundy `#A3214A`; badges are 12–18% tints. Admin accent + grey matched. Replaces the earlier navy `#3730A3` palette | Familiar native look; every text/background pair checked ≥ 4.5:1 |
| 2026-12-15 | Reference apps saved in `docs/design/references/` (gym dark app, insurance light app) define the look; mockups still define screen content. Light: white page `#FFFFFF`, borderless grey cards `#F5F5F8`, filled inputs `#F2F2F6`; dark: `#0E0E10` / `#1A1A1D` / `#242428`; radius 10px (buttons/inputs) / 14px (cards); `eyebrow` + `display-number` (Lato 300) helpers; outline buttons sit on the page colour. Accents unchanged. Replaces the grouped-grey page / white-card variant | Kevin supplied references for a native, non-"AI" feel; all text pairs still ≥ 4.5:1 |
| 2026-12-15 | References 06–09 added (indigo task app, soft lavender, learning progress, affiliate dashboard). Light page → `#F5F6FA` with **white cards on a very soft shadow** (replaces grey tonal cards on white); dark → `#0F1016` / `#1A1B24` with a faint card edge. New: `hero-gradient` (deeper accent → accent), `IconTile`, `ProgressRing`, pill chips; outline buttons white | Kevin likes these styles in both themes; gradient direction chosen so white text stays ≥ 4.5:1 for every accent |
| 2026-12-15 | Admin uses the member-app theme too (Kevin): Payload `--color-base-*` replaced by the same blue-tinted greys (page `#F5F6FA` / `#0F1016`, cards white / `#1A1B24`), cards/tables/auth block on a soft shadow without borders, filled inputs, radius 8 / 10 / 14px, indigo accent, gradient VD mark | One look across member app and backoffice |
| 2026-12-15 | Member `/login` uses a **Server Action** that calls Payload's own `login()` from `@payloadcms/next/auth` (same check, lockout after 5 tries / 10 min, same httpOnly `payload-token` cookie) instead of posting to `/api/users/login` from the browser | Lets us validate with Zod, show friendly errors and redirect by role on the server; works without JavaScript. ARCHITECTURE "posts to `/api/users/login`" now means "uses Payload login" |
| 2026-12-15 | `zod` (v4) added as a direct dependency (it was only installed indirectly) | Rules require Zod for every Server Action input |
| 2026-12-15 | Login redirects: staff → `/admin`, members → `/home`; an optional `?next=` is honoured only if it is a same-site path, and never sends members to `/admin`, `/login` or `/api` (`src/lib/auth-redirect.ts`, unit-tested). Wrong email and wrong password show the same message | Blocks open redirects and does not reveal which emails have accounts |
| 2026-12-15 | `src/server/guards.ts`: `requireActiveMember` is a stub (login + role `member`) until memberships exist in Slice 2. The `(member)` route-group layout calls it, so every member page is gated on the server | Gate in one place now; Slice 2 adds the membership status check |
| 2026-12-15 | Placeholder `/home` with a plain Log out button (Server Action calling Payload `logout()`) so each sample user can be tested; the avatar menu + bottom tab bar come with the member shell | Testing needs a way to switch users before the shell exists |
| 2026-12-15 | `next.config` `allowedDevOrigins: ['192.168.18.224']` (dev only) | Test the member app on a phone on the same Wi-Fi |
| 2026-12-15 | Dev server pinned to port **9000** (`next dev -p 9000`; Playwright, e2e tests, docs updated). Planned local RustFS moves to :9100 (console :9101) | Kevin's other project uses :3000, so Next silently fell back to :3001; a fixed port keeps URLs stable |
| 2026-12-15 | Member shell: floating bottom tab bar (reference 01) in the order of mockup 03 (Home · Courses · Shop · Referrals · Account); avatar menu lives in each page's `PageHeader`, not a fixed top bar; tabs for later slices show a "Coming soon" card | Matches mockups + references; no empty top bar |
| 2026-12-15 | Every `(member)` page calls `requireActiveMember()` itself, as well as the `(member)` layout | Next.js does not re-render a shared layout on client-side navigation, so a layout-only check is not enough |
| 2026-12-15 | `next.config` `devIndicators: false` | The dev "N" button covered the Account tab; runtime errors still open the dev overlay |
<!-- Agents: append new rows above this line -->
