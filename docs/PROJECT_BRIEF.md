> **Stack note:** this brief was written for Lovable + Supabase. The project now uses Next.js + Payload 3 (embedded) + PostgreSQL + Cloudflare R2 (see `docs/DECISIONS.md` 2026-12-14). Follow `AGENTS.md` and `docs/ARCHITECTURE.md` for anything technical; use this brief for features and business rules only. Table names in section 7 still apply (`profiles` = Payload `users`, `settings` = Payload global).

**VICKY DENG PORTAL**

# Lovable Build Brief

High-value membership and intra-member business referrals portal  
Mobile web app for members • Backoffice web app for admins

*Based on the discussion notes from the meeting with Vicky Deng on
Wednesday 9 December 2026, NUS.  
Prepared for Michael Tan • December 2026*

## How to use this brief in Lovable

This document reviews the discussion notes and turns them into a
build-ready specification. You do not need to paste the whole document
into Lovable. Follow these steps instead:

1.  Create a new project in Lovable and paste the Master Prompt in
    Section 10. Let Lovable generate the first working version.

2.  Connect Supabase in Lovable when it prompts you — the data model in
    Section 7 is written so Lovable can create the tables from it.

3.  Build the rest in phases using the follow-up prompts in Section 11,
    one phase at a time. Test each phase on your phone before moving to
    the next.

4.  Keep payment in test / manual mode first (QR code display and
    invoice requests). Connect a live payment gateway only after Vicky
    confirms the payment provider.

5.  Check the open questions in Section 12 with Vicky before going live
    — two items from the notes are still unconfirmed and are flagged as
    assumptions throughout this brief.

| IMPORTANT — ASSUMPTIONS: (1) The \$368 Ordinary and \$1,668 VIP fees are treated in this brief as annual fees — to be confirmed with Vicky. (2) The notes list 'Diamond \$500k, Car \$400k' under big-ticket items — this brief treats them as example high-value marketplace listings, not as confirmed prices or rules. Both are marked \[TO CONFIRM\] wherever they appear. |
|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

## 1. Portal concept

A members-only portal for a high-value membership community (noted in
the discussion as CAI, with a BNI-style referral model). Members join,
get approved, pay, and then use the portal to learn, connect, refer
business to each other, shop, and track their membership and rewards.
Admins run everything from a backoffice: approving members, managing
content, courses, products, orders, payments and reports.

| **From the notes**                                    | **What it becomes in the portal**                                                         |
|-------------------------------------------------------|-------------------------------------------------------------------------------------------|
| Membership: Apply → Approve → Pay                     | Online application, admin approval queue, then payment unlocks the account                |
| \$368 Ordinary / \$1,668 VIP \[TO CONFIRM: per year\] | Two membership tiers with different benefits and prices                                   |
| Listed companies as members                           | A third member type: company / listed-company profiles                                    |
| Courses & events, 1-year free courses                 | Course and event catalogue with registration; included courses for members                |
| Shopping → gift exchange                              | Member shop for products and services, plus a gift-exchange feature                       |
| GST 9%                                                | All prices show GST handling at 9%                                                        |
| Diamond \$500k, Car \$400k \[TO CONFIRM\]             | Support for high-value listings with enquiry (not instant checkout)                       |
| Live video                                            | Live-streamed sessions / replays inside the portal                                        |
| Loyalty points — immediate; keep crypto               | Points credited immediately on qualifying actions; crypto noted as a future / keep option |
| Hosting — 10 GB                                       | Per-member content storage allowance of 10 GB                                             |
| Invoicing / QR code payment                           | Renewal by invoice, or by scanning a QR code to pay                                       |
| Dashboard                                             | Member dashboard and admin dashboard                                                      |
| Annual report: \$50,000, P&L / profit, \$1M           | Admin finance reporting: revenue, profit & loss, targets                                  |

## 2. Users and roles

| **Role**                        | **What they can do**                                                                      |
|---------------------------------|-------------------------------------------------------------------------------------------|
| Visitor (not logged in)         | View public landing page, membership tiers and application form only                      |
| Applicant                       | Submit membership application; see application status; pay after approval                 |
| Ordinary Member (\$368)         | Full member access: courses, events, shop, referrals, content, loyalty points             |
| VIP Member (\$1,668)            | Everything Ordinary has, plus VIP-only courses, events and offers \[TO CONFIRM benefits\] |
| Company / Listed Company Member | Company profile page, multiple staff contacts, showcase products and services             |
| Admin / Staff (backoffice)      | Approve members, manage content, courses, events, products, orders, referrals and users   |
| Finance (backoffice)            | Issue invoices, verify QR payments, view revenue, P&L and annual report figures           |

Rule for Lovable: a user must not reach member content until their
application is approved and payment is recorded. Unpaid or pending
accounts see only a status page with payment instructions.

## 3. Member-facing app — mobile web pages

Build this as a responsive web app that works like a mobile app on
phones (add-to-home-screen friendly). Bottom navigation on mobile: Home,
Courses, Shop, Referrals, My Account.

### 3.1 Home and member dashboard

- **Dashboard:** membership tier and expiry date, renewal reminder,
  loyalty points balance, upcoming courses and events, latest content,
  quick links to refer a member and to shop.

- **News / announcements feed:** posts published from the backoffice.

- **Member directory:** searchable list of members and companies, with
  profile, industry and contact / refer action — this supports
  intra-member referrals.

### 3.2 Membership

- **Apply:** form capturing name, contact, company, industry, membership
  tier (Ordinary / VIP / Company–Listed Company), and referral source if
  any.

- **Approve:** applicant sees 'Pending approval' status; approval is
  done in the backoffice.

- **Pay:** after approval, show two payment options — (a) scan a QR code
  to pay, (b) request an invoice. Mark payment as received only when
  Finance confirms it (manual confirmation in v1).

- **Renew:** renewal reminder before expiry; renewal paid the same way —
  invoicing, or QR code scan-to-pay.

- **Digital membership card:** name, tier, member ID and expiry,
  viewable on the phone.

### 3.3 Courses and events

- Course catalogue with cover image, description, schedule, trainer, and
  whether it is free for members, VIP-only, or paid.

- Event listing with date, time, venue / online link, and registration.

- One-tap registration; my registrations list; attendance marked from
  the backoffice.

- Members receive 1 year of free courses as noted — implement as:
  courses flagged 'Included' cost \$0 for active members during their
  membership year.

- Course materials (slides, PDFs, videos) downloadable from the course
  page — counts toward content storage rules in Section 6.

### 3.4 Business referrals

- Submit a referral: referrer, member referred to, prospect name and
  contact, description of the opportunity, estimated value.

- Track referral status: New → Contacted → In Progress → Closed Won /
  Closed Lost.

- Both members can see referrals they gave and received; admins see all.

- Thank-you / closed-business value recorded so the portal can report
  total referred business — this is the core BNI-style value of the
  platform.

### 3.5 Live video and content library

- Live video page: scheduled live sessions with title, time and join /
  watch link; past sessions appear as replays.

- Content library: articles, documents, photos and videos published by
  admins or shared by members.

- Members can upload and download content (subject to Section 6),
  organised by category and searchable.

### 3.6 Loyalty points and crypto note

- **Loyalty points:** credited immediately when earned — for example on
  purchases, course completion, events attended and successful referrals
  (exact earn rules to be set in the backoffice).

- **Points wallet:** balance, history, and redemption toward shop
  purchases or renewal \[TO CONFIRM redemption rules\].

- **Crypto:** the notes say 'keep crypto' — do not build crypto payments
  in v1. Add a placeholder setting in the backoffice labelled 'Crypto —
  future option' so the option is preserved without being built.

## 4. Shopping — buy products and services

- **Product and service listings:** photo, description, price, seller
  (portal or a member company), category, stock / availability.

- **Cart and checkout:** standard cart flow; prices show GST at 9% —
  show whether each price is GST-inclusive or GST-exclusive, and show
  the GST amount on the order and invoice.

- **Payment at checkout:** QR code scan-to-pay, or request an invoice.
  Order stays 'Pending payment' until Finance confirms receipt (v1).

- **Gift exchange:** a section where members can list gifts / exchange
  items with other members, claim an item, and mark an exchange
  complete.

- **High-value items \[TO CONFIRM\]:** listings such as Diamond \$500k
  and Car \$400k must use 'Enquire / Contact seller' instead of instant
  checkout, with an admin-visible enquiry list.

- **Orders:** members see order history, status and downloadable
  invoices / receipts.

## 5. Backoffice — admin web pages

A separate, desktop-friendly backoffice (same Lovable project,
admin-only routes) where staff manage everything members see.

| **Backoffice module**  | **Functions**                                                                                                                                                                      |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Admin dashboard        | Members by tier, new applications, revenue, orders, referrals and closed business at a glance                                                                                      |
| Member management      | Approve / reject applications, change tier, set expiry, suspend accounts, view payment history                                                                                     |
| Content management     | Create and edit pages, news, announcements and library content; upload / download files; set who can view each item (all members / VIP / company)                                  |
| Course & event manager | Create courses and events, set included / paid / VIP-only, upload materials, view registrations and mark attendance                                                                |
| Shop manager           | Add products and services, prices and GST setting, stock, gift-exchange moderation, high-value listing enquiries                                                                   |
| Orders & payments      | Order list, confirm QR payments, issue and download invoices, record invoice payments for renewals                                                                                 |
| Referral manager       | View all referrals, update status, record closed value, export referral report                                                                                                     |
| Loyalty manager        | Set earn rules, adjust points, view member point history                                                                                                                           |
| Live video manager     | Schedule live sessions, add watch links, publish replays                                                                                                                           |
| Reports                | Revenue and P&L / profit report; annual report view using the noted figures as targets / fields: \$50,000 and \$1M \[TO CONFIRM what each figure represents\]; export to CSV / PDF |
| Settings               | Membership prices (\$368 / \$1,668), GST rate (9%), QR payment image / details, invoice details, storage limit (10 GB per member), crypto placeholder toggle (off)                 |

## 6. Content upload, download and storage

- **Upload:** members and admins can upload documents, images and videos
  to the library, their courses, or their company profile. Show file
  name, size, category and visibility.

- **Download:** any content a member can view can be downloaded, except
  live-video replays if admins set them to view-only.

- **Storage limit:** 10 GB per member as noted. Show each member their
  usage; block uploads beyond the limit with a clear message. Admins can
  view usage in the backoffice.

- **File safety:** allow common types only (PDF, DOCX, XLSX, JPG, PNG,
  MP4); scan / restrict executables; keep uploads in Supabase Storage
  with private buckets for member-only files.

## 7. Data model — for Lovable / Supabase

Ask Lovable to create these tables. Keep names exactly as written so
later prompts stay consistent.

| **Table**            | **Key fields**                                                                                                                                                                      |
|----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| profiles             | id, full name, email, phone, company, industry, role (member / admin / finance), avatar                                                                                             |
| memberships          | member id, tier (ordinary / vip / company), status (pending / approved / active / expired / suspended), fee, start date, expiry date, payment method (qr / invoice), payment status |
| applications         | applicant details, tier applied, status, reviewer, review date, notes                                                                                                               |
| courses              | title, description, cover, schedule, trainer, access (included / paid / vip), price, status                                                                                         |
| course_registrations | course id, member id, attendance, completed date                                                                                                                                    |
| events               | title, date/time, venue / online link, description, capacity                                                                                                                        |
| event_registrations  | event id, member id, attendance                                                                                                                                                     |
| products             | name, type (product / service / gift / high-value), price, gst inclusive (yes/no), seller, stock, status, image                                                                     |
| orders               | member id, items, subtotal, gst amount (9%), total, payment method, payment status, invoice number                                                                                  |
| referrals            | from member, to member, prospect details, description, estimated value, status, closed value, closed date                                                                           |
| loyalty_points       | member id, points change, reason, balance after, date                                                                                                                               |
| content_items        | title, category, file url, file size, uploaded by, visibility, view-only flag                                                                                                       |
| live_sessions        | title, scheduled time, watch link, replay url, status                                                                                                                               |
| invoices             | invoice number, member / order link, amount, gst, due date, status, pdf url                                                                                                         |
| settings             | key, value — prices, GST rate, QR details, storage limit                                                                                                                            |

## 8. Payments, GST and invoicing rules

- **Two payment methods only in v1:** (1) QR code scan-to-pay — the
  portal displays the organisation's QR code from Settings; the member
  uploads or confirms payment, and Finance confirms it in the
  backoffice. (2) Invoicing — the portal generates an invoice;
  membership or order activates when Finance marks the invoice paid.

- **GST:** apply 9% as configured in Settings. Every order and invoice
  must show subtotal, GST amount and total. Do not hard-code prices
  without the GST line.

- **No card gateway in v1:** do not add Stripe or card checkout unless
  instructed later. This keeps the first build simple and matches how
  renewals will actually be collected.

- **Receipts:** members can download invoices and receipts from their
  account and order pages.

## 9. Design and build standards for Lovable

- Mobile-first, clean and professional; works on phone browsers first,
  desktop second. Backoffice is desktop-first.

- Simple navigation, large tap targets, minimal typing for members.

- Use email login with password (Supabase Auth). No social login in v1.

- All member pages require login except the landing page and application
  form.

- Seed the first build with clearly generic sample data (e.g. 'Sample
  Course', 'Sample Product') so pages can be reviewed — never present
  sample data as real members or real sales.

- Currency: Singapore dollars (S\$) throughout. Language: English.

## 10. Master Prompt — paste this into Lovable first

**MASTER PROMPT (copy everything in the box):**

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p>Build a responsive membership portal web app with two parts: (1)
a mobile-first member app, and (2) a desktop backoffice for admins. Use
Supabase for auth, database and file storage.</p>
<p>Concept: a high-value membership and business-referrals community.
Visitors apply for membership, an admin approves them, they pay, and
then they can use courses, events, a member directory, business
referrals, a shop, live video, a content library and loyalty points.</p>
<p>Roles: Visitor, Applicant, Ordinary Member, VIP Member, Company
Member, Admin, Finance. A user cannot access member content until their
application is approved and payment is recorded as paid.</p>
<p>Membership: application form (name, contact, company, industry,
tier). Tiers: Ordinary S$368, VIP S$1,668, Company / Listed Company.
Flow is Apply -&gt; Approve (in backoffice) -&gt; Pay. Payment methods:
display a QR code to scan and pay, or request an invoice. Finance
confirms payment manually in the backoffice. Include membership renewal
with reminders, paid by invoice or QR code, and a digital membership
card.</p>
<p>Member app pages: Home dashboard (tier, expiry, points balance,
upcoming courses/events), Member Directory with search, Courses &amp;
Events with registration (some courses included free for members for 1
year, some VIP-only, some paid), Business Referrals (submit, track
status New/Contacted/In Progress/Closed Won/Closed Lost, record closed
value), Shop (products and services, cart, checkout, gift exchange
section, high-value items use Enquire instead of checkout), Live Video
(scheduled sessions and replays), Content Library (upload and download
documents/images/videos, 10 GB storage limit per member with usage
display), Loyalty Points (balance and history, points credited
immediately), My Account (profile, membership, orders, downloadable
invoices).</p>
<p>Money: currency S$. Apply GST at 9% — every order and invoice shows
subtotal, GST amount and total. No card payment gateway; QR code and
invoice only.</p>
<p>Backoffice pages: dashboard, member management with application
approvals, content management, course &amp; event manager, shop manager,
orders &amp; payments (confirm QR payments, issue invoices), referral
manager, loyalty manager, live video manager, reports (revenue and
profit &amp; loss, export CSV), and settings (tier prices, GST rate 9%,
QR payment details, 10 GB storage limit).</p>
<p>Design: clean, professional, mobile-first for members, desktop-first
for backoffice. Seed with generic sample data labelled as
samples.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## 11. Follow-up prompts — build in phases

Paste one at a time, after the master build works. Test each phase
before sending the next prompt.

- **Phase 2 — Referrals reporting:** "Add a referrals report to the
  backoffice: total referrals, closed-won value by member and by month,
  and an export to CSV. Show each member a 'business I gave / business I
  received' summary on their dashboard."

- **Phase 3 — Points redemption:** "Let members redeem loyalty points
  toward shop purchases and membership renewal at checkout. Show points
  used on the order and invoice, and record the redemption in the points
  history."

- **Phase 4 — Notifications:** "Add email notifications: application
  received, application approved with payment instructions, payment
  confirmed, renewal reminder 30 days and 7 days before expiry, and
  referral status changes."

- **Phase 5 — Annual report:** "Add an annual report page in the
  backoffice showing revenue, expenses entered by Finance, profit &
  loss, membership growth and total referred business for a selected
  year, exportable to PDF."

| Do not ask Lovable to add crypto payments, card payments or a native iOS/Android app in these phases. The notes keep crypto as a future option only, and the portal is a mobile web app, not a native app. |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

## 12. Assumptions and points to confirm with Vicky

| **Item**                                    | **Status in this brief**                                                                                                                         |
|---------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| Membership fees \$368 / \$1,668 — per year? | \[TO CONFIRM\] Treated as annual. Confirm period and whether renewal is the same price                                                           |
| VIP benefits over Ordinary                  | \[TO CONFIRM\] Brief assumes VIP-only courses, events and offers. Confirm the actual benefit list                                                |
| Diamond \$500k / Car \$400k                 | \[TO CONFIRM\] Treated as example high-value listings using Enquire, not checkout. Confirm what these figures mean                               |
| Annual report: \$50,000 and \$1M            | \[TO CONFIRM\] Included as report fields / targets. Confirm what each figure represents (e.g. revenue target, referred business target)          |
| Loyalty points earn and redemption rules    | \[TO CONFIRM\] Structure is built; exact earn rates and redemption value to be set by Vicky in Settings                                          |
| Crypto — 'keep crypto'                      | Not built in v1. Kept as a labelled future option in Settings only                                                                               |
| Registration fee                            | From the clarified notes: payment is by QR code scan-to-pay, and invoicing is for membership renewal — both are built as the two payment methods |
| Payment QR code owner / account             | Admin enters the organisation's QR code and invoice details in Settings before launch                                                            |

## 13. Acceptance checklist — test before launch

- A visitor can apply, an admin can approve, and the new member can pay
  by QR code or invoice and then log in to member pages.

- A pending or unpaid account cannot open member-only pages.

- A member can register for a course and an event, download course
  material, and see both on the dashboard.

- A member can submit a referral, the receiving member can update it,
  and closed value appears in the backoffice report.

- A member can buy a product, see GST at 9% itemised, and download the
  invoice.

- A gift-exchange item can be listed, claimed and marked complete; a
  high-value item shows Enquire, not checkout.

- A member can upload a file, see storage usage against 10 GB, and
  download files they are allowed to view.

- Loyalty points appear immediately after a qualifying purchase, with a
  correct history.

- Finance can issue a renewal invoice, mark it paid, and the member's
  expiry date extends.

- The annual / P&L report exports correctly to CSV or PDF.

*— End of brief —*
