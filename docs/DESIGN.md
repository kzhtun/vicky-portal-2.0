# Design reference

Approved mockups for the member app (light mode) live in `docs/design/mockups/`. Build member pages to
match them; use the same look (colours, radius, type) when theming the Payload admin.
All data in the mockups is sample data and must stay labelled "Sample …".

| Mockup | Screen | Slice |
|---|---|---|
| `01-account-status-pay.png` | `/account/status`: stepper Applied → Approved → Pay → Active, amount, QR, upload proof, request invoice | 2 |
| `02-home-dashboard.png` | `/home`: greeting + avatar, renewal banner, membership card, points + business given, quick links, upcoming | 3 |
| `03-my-account.png` | `/account`: dark membership card, membership details, Renew / Receipt, menu (Profile, Orders & invoices, Loyalty points, Appearance, Log out) | 1 (menu, log out) / 3 |
| `04-courses-events.png` | `/courses`: tabs Courses / Events / My list, filter chips, course cards with access badge | 4 |
| `05-referrals.png` | `/referrals`: Give referral, totals, I gave / I received, status badges | 5 |
| `06-checkout.png` | Shop checkout: items (incl./excl. GST), subtotal / GST / total, QR or invoice, Place order | 6 |

## Reference apps (style, not content) — `docs/design/references/`
| File | What to borrow |
|---|---|
| `ref-01/02-gym-dark-*` | Dark mode: near-black page, slightly lighter borderless cards; **thin large numbers** ("2 / 3"); **small UPPERCASE letter-spaced labels** ("WEEKLY GOAL"); "Up next" list cards; arrow rows ("Your member card →"); floating bottom tab bar |
| `ref-03-gym-wireframes` | Screen structure: Home, schedule with date chips, detail, review/confirm, member card with QR |
| `ref-04/05-insurance-light-*` | Light mode: **white page, very light grey tonal cards, no borders**; membership-style card with ID chip and "Holder / Expiry" labels; soft progress bars; **filled grey inputs without borders**; quick-action tiles; segmented control |

| `ref-06-tasks-indigo-light` | Indigo hero cards, pill tabs ("My tasks / Project"), date pills, list rows with a filled icon tile |
| `ref-07-soft-neumorphic-lavender` | Lavender-grey page, white cards floating on very soft shadows, period chips (1D / 1W / 1M) |
| `ref-08-learning-progress-cards` | Gradient hero card with progress ring; list rows = tinted icon tile + title/subtitle + ring or ✓ |
| `ref-09-affiliate-steps-dashboard` | Progress bar card, coloured step tiles, small stat strip, "View all >" links |

Rules taken from them: one accent used sparingly; no outlines on cards (tone separates surfaces); big numbers thin,
labels small; generous spacing; nothing heavy or saturated. Mockups (`docs/design/mockups/`) still define **what** is on
each screen; references define **how it looks**.

## Visual language (taken from the mockups)
- **Font:** Lato (300 / 400 / 700 — no medium/semibold; semibold renders bold). Page titles bold ~24px; big numbers bold ~24px; card titles semibold 16px; body 14–15px; secondary text muted grey.
- **Accent:** Apple-style indigo (`#5856D6`, dark `#5E5CE6`) for primary buttons, active nav item, stepper, membership card,
  links ("See all", "Renew"). Accent stays switchable (indigo / emerald / gold / burgundy).
- **Surfaces (see references):** light — lavender-grey page `#F5F6FA`, **white cards on a very soft shadow**
  (`shadow-card`), filled inputs `#EEF0F6`, **no outlines**, hairlines `#E7E8F0` only inside cards; dark — page
  `#0F1016` (blue-tinted near-black), cards `#1A1B24` with a faint edge, raised `#23242F`. Secondary text `#6C6C70` /
  `#98989F`. Soft tinted badges (12–18% opacity). Radius 10px buttons / inputs, 14px cards; pills for chips.
- **Building blocks:** `hero-gradient` (deeper accent → accent, white text ≥ 4.5:1) for the membership / progress hero;
  `IconTile` (tinted square + icon: primary / green / amber / rose / neutral); `ProgressRing` (colour from text-*);
  thin progress bars on `primary-soft`; pill filter chips (active = accent, others = white card).
- **Type helpers:** `eyebrow` (11px uppercase, letter-spaced, muted) for small labels; `display-number`
  (Lato Light 300) for big numbers like points, dates, totals on tiles.
- **Buttons:** full-width on mobile, 44px tall. Primary = filled accent; secondary = white with border.
- **Status badges (pill):**
  - New / Registered / Paid → indigo tint · Contacted → grey · In progress / VIP only / renewal banner → amber tint
  - Included / Closed won → green (tint, or solid for Closed won) · Closed lost → red tint
- **Money:** always `S$1,668.00`; compact form `S$12k` only in summary tiles. Show "+ GST 9%" or
  "incl. / excl. GST" next to prices; checkout shows subtotal, GST and total.
- **Bottom nav:** Home, Courses, Shop, Referrals, Account. Icon + label, active = accent colour.
- **Membership card:** accent background on Home; near-black card with gold VIP pill on My account.

## Light / dark mode
- Required for **both** the member/public app and the Payload admin (`/admin`). Options: Light, Dark, System (default System).
- Member app: `next-themes` + shadcn dark tokens; switch in Account → Appearance.
- Admin: Payload's built-in light/dark/auto theme (user chooses in `/admin` account settings); our indigo
  accent and radius applied through Payload's CSS variables for both themes.
- Dark mode: very dark grey page (not pure black), dark-grey cards, same accent, all text ≥ 4.5:1 contrast.
  Badge tints become darker tints with light text. The mockups show light mode only; dark is derived from these rules.

## Admin (desktop) using the same look
Same palette, font, corners and surfaces as the member app (light: lavender-grey page, white soft-shadow cards and
tables, filled inputs without borders; dark: `#0F1016` page, `#1A1B24` cards). Done in
`src/app/(payload)/custom.scss` by replacing Payload's grey scale with our blue-tinted greys.
Payload admin keeps its own layout (sidebar, list and edit screens). We only theme it: Lato font, indigo
accent, card radius, badge colours for statuses, "VD" logo, title "Vicky Deng Portal".
