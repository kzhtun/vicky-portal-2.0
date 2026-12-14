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

## Visual language (taken from the mockups)
- **Font:** Inter. Page titles bold ~28px; card titles semibold; secondary text muted grey.
- **Accent:** navy indigo (≈ `#3730A3`) for primary buttons, active nav item, stepper, membership card,
  links ("See all", "Renew"). Accent stays switchable (indigo / emerald / gold / burgundy).
- **Surfaces:** very light grey page, white cards with a 1px light border, large radius (~16px cards,
  ~12px buttons), no heavy shadows.
- **Buttons:** full-width on mobile, tall (~48px). Primary = filled accent; secondary = white with border.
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
Payload admin keeps its own layout (sidebar, list and edit screens). We only theme it: Inter font, indigo
accent, card radius, badge colours for statuses, "VD" logo, title "Vicky Deng Portal".
