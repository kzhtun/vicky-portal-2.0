# Roadmap & Progress

Agents: tick items when finished and add a short dated note.

**How we build (from 2026-12-14):** module by module (**vertical slices**). Each slice is built through
every layer in this order, then plugged in before the next slice starts:
**Backend** (Payload collection + access rules + hooks) → **Admin** (generated screens + custom buttons/views)
→ **Mobile** (member pages, phone first) → **Tests** (unit + manual on phone and desktop).
Shared components are built when a slice first needs them. Scope = `docs/PROJECT_BRIEF.md` (unchanged).
Stack = Payload 3 inside Next.js (see `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` 2026-12-14).

## Phase 0 — Foundation (rebuilding from scratch, 2026-12-15)
> 2026-12-15: restarted in a new folder from Payload's blank template; the earlier Phase 0 code (`../vicky-portal-not-use`) is not reused. Items below are redone step by step.
- [x] Next.js scaffold — 2026-12-15: `create-payload-app -t blank`, PostgreSQL (Next.js 16.4.6, Payload 3.96.0); ESLint config switched to flat imports (template's FlatCompat crashed on Next 16); `typecheck` script added; Node 24 pinned (`.nvmrc`, `engines`)
- [x] shadcn init — 2026-12-15: Tailwind 4.3.5 (`@tailwindcss/postcss`), shadcn 4.24.1 style `base-nova` (Base UI), `components.json`; template `styles.css` replaced by `src/app/(frontend)/globals.css`
- [x] Vitest set up; `test` script runs unit tests (`src/**/*.test.ts`) — 2026-12-15: done in Slice 1 Step B (`test:unit`, `test`)
- [x] shadcn base components, Inter font, placeholder "VD" logo, colours from `docs/DESIGN.md` — 2026-12-15: button (+ `xl` size), card, input, label, field, badge (+ status variants soft/neutral/success/success-solid/warning/danger), tabs, separator, avatar, dropdown-menu, radio-group, skeleton, sonner; Inter via `next/font` (`--font-inter`) — **2026-12-15: changed to Lato (`--font-lato`), lighter + less rounded (radius 8px)**; tokens in `globals.css` (grey page / white cards, dark #161618 / #202024); placeholder landing at `/`; dev-only preview `/design` (404 in production)
- [ ] Member shell (mobile, bottom nav: Home, Courses, Shop, Referrals, Account) with placeholder pages, matching `docs/design/mockups/`
- [x] Light / dark / system theme + switchable accent (indigo, emerald, gold, burgundy) in Account → Appearance (+ tests) — 2026-12-15: `next-themes` (class, default System), `src/lib/accents.ts` (+ 4 tests) with pre-paint init script, `use-accent`, `AppearanceSettings` component (placed on Account page in Step F; shown on `/design` now). Checked at 390×844 in light, dark, emerald, burgundy, gold

## Phase 1 — Core, built as slices (Master Prompt scope)

### Slice 1 — Payload setup + login & roles
Backend
- [x] `docker compose up -d` works (Postgres only for now); `.env` has `DATABASE_URL`, `PAYLOAD_SECRET` — 2026-12-14: `docker-compose.yml` (project `vicky-portal`, `postgres:17`, volume `postgres-data`, healthcheck, port 5432); `.env` (random `PAYLOAD_SECRET`) + `.env.example`; `.gitignore` ignores `.env*` except the example. Verified: container healthy, `psql $DATABASE_URL` connects to `vicky_portal`
- [x] ~~Install Payload into the existing app~~ — 2026-12-15: not needed, the Payload template ships Next.js + `payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`, `sharp`, `graphql`, `withPayload`.  `typecheck`, `lint` pass; `npm run dev` + `/admin` checked in the next step
- [x] Route groups `src/app/(frontend)` + `src/app/(payload)` — 2026-12-15: provided by the Payload template; `/admin` opened and first user created
- [x] `src/payload.config.ts` + `users` collection: `auth: true`, fields full name, phone, company, industry, avatar, `role` (member/admin/finance, default member); `access.admin` = admin or finance only — 2026-12-15: fields `fullName` (optional for now), `phone`, `company`, `industry`, `avatar` (→ media), `role` (`saveToJWT`, only admin may set/change it); access: admin panel = admin/finance, create/delete = admin, read = staff or self, update = admin or self; first-ever user auto-admin (hook); pure checks in `src/lib/roles.ts` (5 unit tests), Payload rules in `src/access/roles.ts`; DB integration test `tests/int/users-access.int.spec.ts` (8 tests: member refused at /admin, reads only self, cannot change own role or others' accounts, finance cannot change roles)
- [x] `src/server/payload.ts` (`getPayloadClient`) and `src/server/guards.ts`: `getCurrentUser`, `requireUser`, `requireRole`, `requireActiveMember` (stub: no memberships yet → only checks login + role member) — 2026-12-15: done with `/login`; `getCurrentUser` is cached per request; `(member)` layout calls `requireActiveMember()`; redirect rules in `src/lib/auth-redirect.ts`
- [x] Seed script (`npm run seed`): Sample Admin, Sample Finance, Sample Member (labelled Sample) — 2026-12-15: `src/seed.ts` via `payload run`; `admin@` / `finance@` / `member@sample.test`, password from `SEED_PASSWORD`; re-runnable; refuses production
Admin
- [x] ~~Remove the Phase 0 placeholder admin shell~~ — 2026-12-15: N/A, rebuilt from the Payload template so it never existed
- [x] Payload admin themed: indigo accent, "VD" logo, title "Vicky Deng Portal"; finance-only collections hidden from admin later via `admin.hidden` — 2026-12-15: `src/app/(payload)/custom.scss` (Inter, cool greys, indigo accent, 8/12/16px radius, grey page + white cards in light, very dark grey in dark, login as a card), `src/admin/components/{Logo,Icon,FontProvider}.tsx`, `admin.meta.titleSuffix`; Light / Dark / System via Payload `theme: 'all'` (Account → Admin theme). Checked with screenshots of login, dashboard, users list, user edit in both themes
Mobile
- [x] `/login` (shadcn, phone + desktop): posts to Payload login; members → `/home`, admin/finance → `/admin`; error states — 2026-12-15: Server Action + Payload `login()`, Zod input, show/hide password, pending state; errors: empty fields, bad email, wrong email/password (one message), locked account, unexpected. Safe `?next=`. Logged-in users skip `/login`. Placeholder `/home` + plain Log out. Checked in Chrome at 390×844, light + dark: member → `/home`, admin/finance → `/admin`, member on `/admin` → Payload "Unauthorized", staff on `/home` → `/admin`, after log out `/home` → `/login`, `?next=//evil.example` → `/home`
- [x] Log out + avatar menu in the member shell — 2026-12-15: `(member)` layout = shell + gate; floating bottom tab bar (Home · Courses · Shop · Referrals · Account from `src/components/app/member-nav.ts`); `PageHeader` with avatar menu (Account, Appearance, Log out); `/account` menu from mockup 03 (Profile / Orders & invoices / Loyalty points marked "Soon", Appearance, Log out); `/account/appearance` (theme + accent); Courses / Shop / Referrals "Coming soon". Checked in Chrome 390×844 light + dark: tabs + active state, both log outs → `/login`, `/account` after log out → `/login`, finance on `/account` or `/courses` → `/admin`
Tests
- [ ] Unit tests for guards (role checks) — 2026-12-15 partial: `auth-redirect.test.ts` (role homes, safe `next`, open-redirect cases); manual checks on a real phone still to do; manual: each sample user on phone + desktop; member typing `/admin` is refused
- [ ] Done when: all three sample users log in, land in the right place, and cannot reach another role's pages

### Slice 2 — Apply → approve → pay → active
Backend
- [ ] `settings` global + seed (368 / 1668 S$, GST 9, storage 10 GB, QR image, invoice details, crypto off); `src/lib/money.ts` + `src/lib/gst.ts` + unit tests
- [ ] Collections `applications`, `memberships`, `invoices` with access rules; status machines in `src/lib` (+ tests)
- [ ] `services/applications.approve()` and `services/payments.confirm()` — one transaction (same `req`) as in ARCHITECTURE
- [ ] Email adapter (`@payloadcms/email-nodemailer` → Mailpit); add Mailpit to docker compose
Admin
- [ ] Applications list (generated) + custom **Approve / Reject** buttons
- [ ] Invoices / memberships + custom **Confirm payment** button (finance only); invoice PDF
Mobile
- [ ] Public tiers page + apply form (creates user + application)
- [ ] `/account/status` outside the gate: pending → approved (QR or request invoice, upload proof) → active
Tests
- [ ] Services unit tests; acceptance "Apply → approve → pay → log in works"

### Slice 3 — Access gate + Home + membership card + renewal
- [ ] Backend: real `requireActiveMember` (pending/unpaid/expired cannot open member pages or call member actions); expired → `/account/status`
- [ ] Admin: dashboard custom view (counts); members list (tier, expiry, suspend); news collection
- [ ] Mobile: Home dashboard (tier, expiry, renewal reminder, points, upcoming, news), digital membership card, renewal (QR / invoice)
- [ ] Finance marks renewal paid → expiry extends
- [ ] Cron: `/api/cron/expire-memberships` (renewal reminder emails come in Phase 4)

### Slice 4 — Courses & events
- [ ] Backend: `courses`, `events`, `course_registrations`, `event_registrations`; storage adapter `@payloadcms/storage-s3` → RustFS (add to docker compose); `media` (public) + `files` (private) upload collections
- [ ] Admin: create courses/events (generated), upload materials, registrations, mark attendance
- [ ] Mobile: catalogue (included / VIP / paid), detail, register, my registrations, materials download

### Slice 5 — Referrals + member directory
- [ ] Backend: `referrals` (+ status machine); directory = members readable by active members only
- [ ] Admin: all referrals, update status, closed value, CSV export
- [ ] Mobile: directory (search), give referral, given/received lists, status updates, closed value

### Slice 6 — Shop, orders, gifts, enquiries
- [ ] Backend: `products`, `orders` (items array, GST per item), gift exchange, enquiries
- [ ] Admin: products, orders & payments (confirm), invoices, gift moderation, enquiries
- [ ] Mobile: products/services with GST, cart, checkout (QR / invoice), orders + invoice download, gift exchange, high-value Enquire

### Slice 7 — Loyalty points
- [ ] Backend: `loyalty_points` ledger; hooks credit points (order paid, course completed, event attended, referral won)
- [ ] Admin: earn rules (settings), adjustments, member history
- [ ] Mobile: points wallet + history

### Slice 8 — Content library + live video
- [ ] Backend: `content_items` (visibility, view-only), `live_sessions`; 10 GB quota check in upload hook
- [ ] Admin: content management, live session manager
- [ ] Mobile: library upload/download with usage vs 10 GB; live sessions & replays

### Slice 9 — Reports & settings
- [ ] Admin: revenue and P&L report (custom view), CSV export; settings global complete (prices, GST, QR, invoice details, storage limit, crypto placeholder off)

## Phase 2 — Referral reporting
- [ ] Admin referral report (totals, closed-won by member/month, CSV)
- [ ] Member dashboard "business I gave / received"

## Phase 3 — Points redemption
- [ ] Redeem at checkout & renewal; shown on order/invoice; history entry

## Phase 4 — Email notifications
- [ ] Application received / approved / payment confirmed / renewal 30d & 7d / referral status

## Phase 5 — Annual report
- [ ] Revenue, expenses, P&L, membership growth, referred business per year; PDF export

## Phase 6 — Production
- [ ] PWA: manifest, icons, add-to-home-screen
- [ ] Neon (Singapore), R2 bucket, Resend domain (SMTP), Vercel project + env vars + cron
- [ ] `payload migrate` on prod, create first admin, smoke test on phone

## Later (not in contract scope)
- Native mobile app (React Native / Expo) — deferred until after v1; would reuse Payload's API; needs Vicky's approval (see DECISIONS)
- Per-user saved accent/theme; admin-set default accent in settings

## Acceptance checklist (brief §13)
- [ ] Apply → approve → pay → log in works
- [ ] Pending/unpaid cannot open member pages or call member actions
- [ ] Course + event registration, material download, shown on dashboard
- [ ] Referral submitted, updated by receiver, closed value in report
- [ ] Product purchase with itemised 9% GST + invoice download
- [ ] Gift listed/claimed/completed; high-value shows Enquire
- [ ] Upload with usage vs 10 GB; only permitted downloads
- [ ] Points appear immediately with correct history
- [ ] Renewal invoice paid → expiry extends
- [ ] P&L report exports CSV/PDF
