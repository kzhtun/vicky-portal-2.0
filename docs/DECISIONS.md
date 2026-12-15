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
<!-- Agents: append new rows above this line -->
