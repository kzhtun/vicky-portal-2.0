# AGENTS.md — Vicky Deng Portal

Instructions for the AI coding agent (Claude in Zed). Read this first, every session.

## What we are building
A members-only portal: a mobile-first member web app (PWA) and a desktop admin/finance backoffice.
Visitors apply → admin approves → member pays (QR or invoice) → Finance confirms → member pages unlock.

## Read before working
1. `docs/ROADMAP.md` — what is done and what is next. Work only on the item you are asked to do.
2. `docs/ARCHITECTURE.md` — stack, folders, request flow, security rules.
3. `docs/DECISIONS.md` — decisions already made and open questions. Don't reopen a decided item.
4. `docs/DESIGN.md` + `docs/design/mockups/` — approved UI; match it for member pages, theme admin to it.
5. `docs/PROJECT_BRIEF.md` — features and business rules only (its Lovable/Supabase parts are out of date).

## Stack (do not change without a DECISIONS row)
- Next.js (App Router, TypeScript) + **Payload 3** embedded in the same app
- PostgreSQL via `@payloadcms/db-postgres` (Docker locally, Neon in production)
- Files: `@payloadcms/storage-s3` → RustFS locally, Cloudflare R2 in production
- Email: `@payloadcms/email-nodemailer` → Mailpit locally, Resend SMTP in production
- Member/public UI: Tailwind + shadcn/ui (`base-nova`), Inter font, mobile-first
- Admin/finance UI: Payload admin at `/admin` (customise with Payload components, not shadcn pages)
- Tests: Vitest — unit `src/**/*.test.ts`, DB integration `tests/int/*.int.spec.ts`, e2e Playwright `tests/e2e`
- NOT used: Better Auth, hand-written Drizzle schemas, Supabase, React Native, card gateways, crypto

## How we build
Module by module. For the current slice, in order:
1. **Backend** — collection config, fields, `access` rules, hooks, services
2. **Admin** — check the generated screens; add custom buttons/views only where the slice needs them
3. **Mobile** — member pages in `src/app/(frontend)`, designed for a phone first
4. **Tests** — unit tests for pure logic; list the manual checks for phone + desktop
Stop after the requested item. Run the checks below, tick it in `docs/ROADMAP.md` with a dated note,
add a `docs/DECISIONS.md` row for any choice you made, then summarise what changed.

## Rules that must not be broken
- **Access control:** Payload's Local API skips access rules by default. When acting for a user,
  ALWAYS pass `user` and `overrideAccess: false`. Only seed scripts and cron jobs may skip it.
- **Authorization on the server only:** collection `access` functions + `src/server/guards.ts`.
  Never rely on hiding a button in a client component.
- **Access gate:** pending, unpaid, expired or suspended users cannot open `(member)` pages or call
  member actions. `/account/status` is outside the gate.
- **Roles:** `member`, `admin`, `finance` on the `users` collection. Members never reach `/admin`.
- **Money:** integer cents everywhere; format as S$ only in the UI. GST rate comes from the
  `settings` global, never hard-coded. Every order/invoice shows subtotal, GST and total.
- **Payments:** QR and invoice only; a payment counts only when Finance confirms it.
- **Multi-step writes** (e.g. confirm payment): one transaction — pass the same `req` to every
  Payload operation. Send emails after the transaction succeeds.
- **Validation:** Zod for every Server Action input.
- **Files:** private by default; only avatars and the payment QR image are public.
- **Secrets:** env vars only; never commit `.env*`.
- **Sample data:** label it "Sample …"; never present it as real members or sales.
- Don't hand-edit files in `src/app/(payload)` (generated from Payload's template) or `src/migrations`
  (generate with `payload migrate:create`).

## Commands
```bash
docker compose up -d        # Postgres (+ RustFS, Mailpit once added)
npm run dev                 # http://localhost:3000  · admin at /admin
npm run typecheck
npm run test
npm run lint
npm run seed                # sample admin / finance / member (from Slice 1)
npx payload generate:types  # after changing a collection
npx payload migrate:create  # before a production release
```
Before finishing any task: `npm run typecheck && npm run lint && npm run test` must pass.

## Conventions
- One collection per file in `src/collections/`, slug = brief §7 table name (`profiles` → `users`).
- Business rules that touch several collections go in `src/server/services/`; pure calculations in `src/lib/`.
- Member nav items live once in `src/components/app/member-nav.ts`.
- Currency S$, language English, dates shown in Singapore time.
- Ask before adding a new dependency or service.
- If the brief, these docs and the code disagree, stop and ask.
