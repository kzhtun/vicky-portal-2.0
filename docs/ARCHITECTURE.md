# Architecture

## Overview
```
Browser (member phone = mobile web / PWA · admin & finance desktop)
        │  HTTPS
Next.js app — ONE codebase, ONE deployment
   ├── (frontend) route group ── public pages + member app (shadcn/ui, mobile-first)
   │      └── src/server/guards.ts ── current user, role, active-membership check
   ├── (payload) route group ─── Payload admin at /admin + REST API at /api/*
   │
   └── Payload 3 (src/payload.config.ts)
          ├── collections/*  ── data model, access rules, hooks (business rules)
          ├── globals/settings ─ prices, GST rate, QR, invoice details, storage limit
          ├── db: @payloadcms/db-postgres ──► PostgreSQL
          ├── storage: @payloadcms/storage-s3 ──► RustFS (local) / Cloudflare R2 (prod)
          └── email: @payloadcms/email-nodemailer (SMTP) ──► Mailpit (local) / Resend SMTP (prod)
Cron (Vercel Cron or server cron) ──► /api/cron/* in (frontend) (protected by CRON_SECRET)
```

Payload replaces hand-written Drizzle schemas, Better Auth and hand-built admin CRUD pages.
Payload still uses Drizzle internally — we never edit that layer.

## What we write vs what Payload gives us
| Payload gives us | We write |
|---|---|
| Login, sessions, password reset (`users` collection, `auth: true`) | Member `/login` page (calls Payload login) |
| Postgres tables from collection config | Collection configs + access rules |
| Admin list / edit / search / filter / upload screens at `/admin` | Custom admin buttons & views (Approve, Confirm payment, Reports, Dashboard) |
| REST + Local API | Member pages (Server Components / Server Actions using the Local API) |
| Upload handling to S3/R2 | Business rules in hooks / services (GST, points, status changes) |

## Environments
| | Local | Production |
|---|---|---|
| App | `npm run dev` (localhost:9000) | Vercel (or Node server) |
| Postgres | Docker `postgres:17` :5432 | Neon / managed Postgres, Singapore |
| Files | Docker RustFS :9100 (console :9101 — app uses :9000) — add when Slice 4 needs uploads | Cloudflare R2 |
| Email | Docker Mailpit, inbox :8025 — add when first email is sent | Resend (SMTP) |
| Cron | call `/api/cron/*` manually | Vercel Cron |
| DB schema | Payload dev `push` (auto-sync) | `payload migrate` (migrations committed in `src/migrations`) |

Only `.env` values differ between environments.

## Folder layout
```
src/
  app/
    (frontend)/            # own root layout; public site + member app + /account/status + /api/cron
      (member)/            # behind the access gate: /home /courses /shop /referrals /account
    (payload)/             # Payload's own root layout: /admin and /api/* (copied from Payload template, don't hand-edit)
  payload.config.ts
  collections/             # one file per collection
  globals/Settings.ts
  admin/                   # custom admin components & views (React)
  server/
    payload.ts             # getPayloadClient() helper
    guards.ts              # getCurrentUser, requireUser, requireRole, requireActiveMember
    services/              # multi-collection business operations (e.g. confirmPayment)
  lib/                     # pure functions: money.ts, gst.ts, status machines (+ *.test.ts)
  components/              # shadcn/ui + app components (member/public only)
  migrations/              # Payload migrations (production)
```

## Request flow (example: Finance confirms a QR payment)
1. Finance clicks **Confirm payment** (custom button on the order / invoice edit view in `/admin`)
2. Button calls a Payload custom endpoint or Server Action → checks `role === 'finance'`
3. `services/payments.confirm()` — every write passes the same `req`, so it is ONE DB transaction:
   order/invoice → paid · membership → active / expiry extended · loyalty points credited · audit fields set
4. Email "payment confirmed" (sent after commit — `afterChange` hook or after the service returns)
5. `revalidatePath` for affected member pages

## Member pages reading data
Server Components call the Payload **Local API**:
```ts
const payload = await getPayloadClient()
const user = await requireActiveMember()
const courses = await payload.find({ collection: 'courses', user, overrideAccess: false })
```
⚠️ The Local API **skips access control by default**. When acting for a user, ALWAYS pass `user` and
`overrideAccess: false`. Only system jobs (cron, seed) may use the default.

## Security model
- Sessions: Payload httpOnly cookie (`payload-token`). Member login posts to `/api/users/login`.
- Authorization lives in collection `access` functions (data) + `guards.ts` (pages/actions). Never in client components.
- Roles: `member`, `admin`, `finance` on the `users` collection. Members can never open `/admin` (`access.admin`).
- Every Server Action input validated with Zod (Payload validates its own fields).
- Files private by default; only avatars & the QR image are public. Member files via access-controlled upload collections / short-lived signed URLs (≤10 min).
- Secrets only in env vars; `.env*` is git-ignored.

## Data
Collections follow brief §7. Mapping:
| Brief table | Payload |
|---|---|
| profiles | `users` collection (auth) — profile fields live here |
| memberships, applications, courses, course_registrations, events, event_registrations, products, orders (+ items as array field), referrals, loyalty_points, content_items, live_sessions, invoices | one collection each, slug = table name |
| settings | `settings` **global** |
| files (covers, materials, library, QR) | upload collections, e.g. `media` (public) and `files` (private) |

Money = integer cents (`number` field, integer). Dates = Payload `date` fields (timestamptz). IDs = Payload default.

## Scheduled jobs
- `/api/cron/renewal-reminders` daily – 30 & 7 days before expiry
- `/api/cron/expire-memberships` daily – active → expired
