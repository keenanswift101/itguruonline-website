# Roadmap: IT-Guru Online

## Milestones

- ✅ **v1.0 Marketing Site & Client Onboarding** — pre-GSD (shipped; see MILESTONES.md)
- ✅ **v2.0 Admin Portal** — Phases 1-5 (completed 2026-07-04; Phase 5 production deploy pending) — [archive](milestones/v2.0-ROADMAP.md)
- 🚧 **v2.1 Clients, Tickets, Invoicing & Quotations** — Phases 6-10 (in progress; Phase 6 complete)

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

<details>
<summary>✅ v2.0 Admin Portal (Phases 1-5) — COMPLETED 2026-07-04</summary>

- [x] Phase 1: Auth + Database Foundation (4/4 plans) — completed 2026-06-30
- [x] Phase 2: CRM Capture + Viewing (4/4 plans) — completed 2026-07-02
- [x] Phase 3: Live Pricing Migration (3/3 plans) — completed 2026-07-02
- [x] Phase 4: Invoicing (5/5 plans) — completed 2026-07-03
- [x] Phase 5: Scheduled Automation (6/6 plans) — completed 2026-07-04

Full details: [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md)

</details>

### 🚧 v2.1 Clients, Tickets & Linked Invoicing (In Progress)

**Milestone Goal:** Turn the portal from lead-capture into real client management — a first-class Clients entity, lightweight support-ticket tracking, invoices linked to stored clients, and a dashboard that surfaces open work.

- [x] **Phase 6: Clients Entity + CRM Integration** - Owner can manage clients as a distinct entity, separate from leads, with full CRUD and notes — completed 2026-07-04
- [x] **Phase 7: Tickets** - Owner can track support work for a client from creation through resolution — completed 2026-07-07
- [x] **Phase 8: Linked Invoicing & Delivery** - Owner can invoice a stored client (auto-filled) or go one-off free-text, email the PDF to the client on send, and see a client's full invoice+ticket history — completed 2026-07-05
- [x] **Phase 8.5: Pricing Management** [INSERTED 2026-07-07] - Owner can add hosting packages / domain TLDs / add-on items, edit them via an explicit Edit→Save-card flow (no accidental auto-save), and deactivate them — all reflected live on the public site — completed 2026-07-08
- [ ] **Phase 8.6: Business Settings & Owner Autonomy** [INSERTED 2026-07-07, sign-off-critical] - Owner edits banking, business identity, document footer/terms, notification emails, and logo from Settings; PDFs/emails read from the DB so no code changes after handover
- [ ] **Phase 8.7: Website Submissions → Tickets** [INSERTED 2026-07-07] - Contact-form + registration submissions auto-create tickets (client link optional) and increment the notification bell
- [ ] **Phase 9: Dashboard Rework + Nav Counters** - Dashboard surfaces open tickets, new leads, unpaid/overdue invoices, monthly revenue, and recent activity; plus total-item count badges on the nav (NAV-01)
- [x] **Phase 10: Quotations** - Owner can create/send/track quotations (mirroring invoicing) and convert an accepted quote into a draft invoice (completed 2026-07-07)

## Phase Details

### Phase 6: Clients Entity + CRM Integration
**Goal**: Owner can manage clients as a first-class entity — distinct from leads — with manual creation, conversion from an enquiry/registration, editing, and private notes
**Depends on**: Phase 1 (auth/DB foundation), Phase 2 (CRM leads exist to convert from)
**Requirements**: CLIENT-01, CLIENT-02, CLIENT-03, CLIENT-04, CLIENT-05
**Success Criteria** (what must be TRUE):
  1. Owner can manually add a new client record (name, email, phone, company, physical/postal address) with no originating enquiry/registration
  2. Owner can convert an existing enquiry or registration into a client, and the new client record carries over the details captured on the original lead
  3. Owner can view a Clients list in the CRM area that is visually separated from the Leads (enquiries + registrations) list
  4. Owner can open a client record and edit any of its details
  5. Owner can add a private, timestamped note to a client record using the same notes UI/pattern already used for leads (`crm_notes`)
**Plans**: 5 plans (4 waves)
Plans:
- [x] 06-01-PLAN.md — Foundation: clients table + converted_client_id columns, 0005 migration, client-types contract, Wave 0 test stubs
- [x] 06-02-PLAN.md — Client query layer + CRUD API (create/list/get/edit)
- [x] 06-03-PLAN.md — Clients list + manual-create UI (ClientsTable, ClientForm, nav entry)
- [x] 06-04-PLAN.md — Convert-from-lead (withTxDb atomic write + ConvertButton on CRM detail)
- [x] 06-05-PLAN.md — Client detail + edit + notes (crm_notes recordType 'client')
**UI hint**: yes

### Phase 7: Tickets
**Goal**: Owner can track support work for a client from creation through resolution, with priority, status, and a running note history
**Depends on**: Phase 6 (clients must exist for a ticket to link to)
**Requirements**: TICKET-01, TICKET-02, TICKET-03, TICKET-04, TICKET-05
**Success Criteria** (what must be TRUE):
  1. Owner can create a support ticket linked to a specific client, with subject, description, and priority
  2. Owner can change a ticket's status among open, in-progress, and resolved
  3. Owner can add follow-up notes to a ticket over time and see them in chronological order (same notes machinery as clients/leads)
  4. Owner can view a list of all tickets, filter it by status, with open tickets surfaced first
  5. Owner can open an individual ticket and see its full detail — client, priority, status, and note history
**Plans**: 5 plans (3 waves)
Plans:
- [x] 07-01-PLAN.md — Foundation: tickets table (0008 migration), ticket-types + ticket-status libs, status unit test + Wave 0 route stubs
- [x] 07-02-PLAN.md — Query layer (getTickets/getTicketById/getClientTickets) + CRUD API (create/list/get/edit)
- [x] 07-03-PLAN.md — Status transition route (ALLOWED_TRANSITIONS + resolved_at) + notes route (crm_notes recordType 'ticket')
- [x] 07-04-PLAN.md — List + create UI (TicketForm, /admin/tickets list+filter, /admin/tickets/new, sidebar nav)
- [x] 07-05-PLAN.md — Detail UI (TicketStatusSelect + TicketNoteForm + detail page) + client-detail Tickets Card (CLIENT-06 tickets half)
**UI hint**: yes

### Phase 8: Linked Invoicing & Delivery
**Goal**: Owner can create an invoice tied to a stored client (auto-filled) while free-text one-off invoicing remains fully supported, can email the invoice PDF to the client on send, and can see a client's complete invoice + ticket history in one place
**Depends on**: Phase 6 (clients to link to), Phase 7 (tickets must exist for the client history view)
**Requirements**: INVOICE-09, INVOICE-10, INVOICE-11, INVOICE-12, INVOICE-13, CLIENT-06
**Success Criteria** (what must be TRUE):
  1. Owner can search for and select a stored client from a picker when creating an invoice, and the form auto-fills that client's name/email/address
  2. An invoice created via the client picker stores a `client_id` link back to that client
  3. Owner can still create a one-off invoice by typing free-text client details, with no stored client attached
  4. Every invoice created before this phase (free-text, `client_id` null) continues to open, edit, and display correctly — no destructive migration
  5. Owner can open a client's detail page and see that client's linked invoices and tickets listed together as a history
  6. When the owner marks an invoice Sent, the invoice PDF is emailed as an attachment to the invoice's client email
  7. Owner is blocked from marking an invoice Sent when it has no client email, and prompted to add one first
  8. On a sent invoice, owner can Resend the email and can Revert to Draft (replacing "Unpublish"); reverting clears the invoice number
**Notes**: Reuses the existing `renderToBuffer(<InvoiceDocument/>)` PDF (src/app/api/admin/invoices/[id]/pdf) and extends `sendEmail()` (src/lib/email.ts) with a Resend `attachments` option (also BCC'd to info@it-guru.co.za per the global rule). Email send happens inside/around the draft→sent transition in src/app/api/admin/invoices/[id]/status/route.ts.
**Plans**: 5 plans (3 waves)
Plans:
- [x] 08-01-PLAN.md — Foundation: invoices.client_id FK + 0006 migration, shared PDF helper, sendEmail attachments, picker-data query, Wave 0 stubs
- [x] 08-02-PLAN.md — Invoice→client linking backend (POST/PUT thread clientId + existence check)
- [x] 08-03-PLAN.md — Client picker UI (searchable ClientPicker + InvoiceForm auto-fill + invoice pages)
- [x] 08-04-PLAN.md — Send/Resend/Revert delivery (email-on-send, no-email guard, resend route, buttons)
- [x] 08-05-PLAN.md — Client invoice history (getClientInvoices + Invoices Card + Phase 7 tickets seam)
**UI hint**: yes

### Phase 8.5: Pricing Management [INSERTED 2026-07-07]
**Goal**: Owner can add new hosting packages, domain TLD prices, and add-on items, edit them safely via an explicit Edit → Save Changes flow (read-only cards by default, single commit, no per-field auto-save), and deactivate any of them — with every change reflected live on the public services page with no code deploy
**Depends on**: Phase 3 (live-pricing DB foundation — hosting_packages, domain_prices, pricing.ts read layer)
**Requirements**: PRICE-06, PRICE-07, PRICE-08, PRICE-09, PRICE-10
**Success Criteria** (what must be TRUE):
  1. Owner can add a brand-new hosting package and it appears on the public services page within seconds
  2. Each hosting package is a read-only card by default; Edit unlocks the fields, Save Changes commits all edits at once, then it returns to the card (no accidental per-field auto-save)
  3. Owner can deactivate/reactivate a hosting package — inactive packages disappear from the public site but keep their data
  4. Owner can add a new domain TLD price and edit/deactivate existing TLDs via the same Edit→Save-card flow
  5. Owner can create/edit/deactivate add-on items (name, description, price) shown on the public services page as an add-ons section
**Notes**: Migration 0009 adds `is_active` to hosting_packages + domain_prices (default true) and a new `addons` table; `src/lib/pricing.ts` (getHostingPackages/getDomainPriceMap + new getAddons) filters is_active for public reads. Reworks src/app/admin/pricing/PricingPackagesTable.tsx + DomainPricesTable.tsx from per-field auto-save to the Edit→Save-card flow. Reuse toast+spinner + scheme-dark. New POST routes for add-package/add-TLD/add-addon; public services page gains an add-ons section.
**Plans**: 5 plans (4 waves)
Plans:
- [x] 08.5-01-PLAN.md — Foundation: is_active on hosting_packages+domain_prices + new addons table (0009 migration), pricing.ts public/admin read split, Wave 0 test stubs
- [x] 08.5-02-PLAN.md — Packages+domains backend: POST create routes (slug-gen/tld 422) + PATCH full-object + is_active toggle
- [x] 08.5-03-PLAN.md — Add-ons backend: GET/POST + PATCH (full-object + is_active) for the new addons table
- [x] 08.5-04-PLAN.md — Packages+domains admin UI rework: read-only card -> Edit -> Save Changes, Add Package/Add TLD, Deactivate; repoint admin reads
- [x] 08.5-05-PLAN.md — Add-ons UI: AddonsTable (Edit->Save-card) + admin section + public /services add-ons section
**UI hint**: yes

### Phase 8.6: Business Settings & Owner Autonomy [INSERTED 2026-07-07, sign-off-critical]
**Goal**: After handover the owner can change every business detail from the Settings page without touching code — banking/EFT details, business identity, document footer/terms text, notification emails, and the logo — with the PDF and email components reading these from the DB instead of hardcoded constants
**Depends on**: Phase 3 (site_settings store), Phase 8/10 (invoice + quotation PDF components that consume the details)
**Requirements**: SET-01, SET-02, SET-03, SET-04, SET-05
**Success Criteria** (what must be TRUE):
  1. Owner can edit banking/EFT bank options from Settings and see them on the next invoice/quotation PDF
  2. Owner can edit business identity (name, address, email, phone, website) from Settings, reflected on all PDFs + emails
  3. Owner can edit document footer/terms text (quote validity, invoice notes, thank-you line, setup-fee note) from Settings
  4. Owner can edit notification/automation settings (reminder recipient, BCC address, reminder-day thresholds) from Settings
  5. Owner can upload/replace the PDF logo from Settings; no hardcoded business/banking constants remain in the PDF/email components
**Notes**: Move BANK_OPTIONS + company block out of InvoiceDocument.tsx/QuotationDocument.tsx into site_settings (or a settings JSON), read via a getBusinessSettings() helper. Extend the existing SiteSettingsForm / Settings page. Logo upload needs a store (Netlify Blob or a settings-held data URI — decide in research). This directly satisfies the client's explicit sign-off requirement for full admin autonomy.
**Plans**: 6 plans (KV-JSON storage, no migration; per-request read helper — no stale cache)
- [x] 08.6-01-PLAN.md — Foundation: getBusinessSettings() read helper + email.ts choke-point (DB from/bcc, identity signature) [Wave 1]
- [x] 08.6-02-PLAN.md — Write routes: GET/PATCH /api/admin/settings + logo upload/remove route (zod 422, from-domain validation) [Wave 2]
- [x] 08.6-03-PLAN.md — PDF documents + 6 delivery routes read bank/identity/logo/doc-text from settings (banking invoices-only) [Wave 2]
- [x] 08.6-04-PLAN.md — Email + automation wiring: reminder recipient/thresholds + DB signature across reminder/register/contact mail [Wave 2]
- [x] 08.6-05-PLAN.md — Public-site identity: Footer + contact/privacy/terms contact blocks from identity (SEO metadata untouched) [Wave 2]
- [x] 08.6-06-PLAN.md — Settings page UI: 5 sectioned Edit-Save cards (Banking add/remove, Identity, Document Text, Notifications, Logo); retire auto-save form [Wave 3]
**UI hint**: yes

### Phase 8.7: Website Submissions → Tickets [INSERTED 2026-07-07]
**Goal**: Every website contact-form and registration submission automatically becomes a ticket the owner can action, and bumps the notification bell — turning Tickets into the incoming-work inbox
**Depends on**: Phase 7 (tickets), Phase 2 (contact/registration capture)
**Requirements**: SUBMIT-01, SUBMIT-02
**Success Criteria** (what must be TRUE):
  1. A new website contact-form submission auto-creates a ticket (client link optional/null) visible on the Tickets page
  2. A new website registration submission auto-creates a ticket (client link optional/null)
  3. Each auto-created ticket increments the notification bell badge
**Notes**: Requires making tickets.client_id NULLABLE (migration — it's currently NOT NULL) so anonymous submissions can be tickets; the ticket create/list/detail UI must handle a null client gracefully. Hook /api/register and /api/contact to insert a ticket after capturing the CRM record. Notification bell (/api/admin/crm/new-count) either extends to include open tickets or a new count endpoint.
**Plans**: TBD
**UI hint**: yes

### Phase 9: Dashboard Rework + Nav Counters
**Goal**: The dashboard surfaces the business's current open work and financial position at a glance, replacing whatever v2.0 tiles existed with data drawn from clients, tickets, invoices, and leads; plus total-item count badges on the admin nav
**Depends on**: Phase 6 (clients/leads split), Phase 7 (tickets), Phase 8 (invoice-client links)
**Requirements**: DASH-01, DASH-02, DASH-03, DASH-04, DASH-05, NAV-01
**Success Criteria** (what must be TRUE):
  0. Admin nav shows a total-item count badge on Clients, Pricing, Invoices, Quotations, Automations, Tickets (NAV-01)
  1. Dashboard shows a count and short list of currently open tickets
  2. Dashboard shows a count of new/uncontacted leads (enquiries + registrations not yet actioned)
  3. Dashboard shows the count and total amount of unpaid + overdue invoices
  4. Dashboard shows revenue collected (paid) and/or amount invoiced for the current calendar month
  5. Dashboard shows a combined recent-activity feed listing the latest leads, tickets, and invoices
**Plans**: TBD
**UI hint**: yes

### Phase 10: Quotations
**Goal**: Owner can create, send, and track quotations the same way as invoices — with client linking, PDF, and email delivery — and convert an accepted quotation into a draft invoice in one click
**Depends on**: Phase 6 (client linking), Phase 8 (reuses invoice PDF/email delivery, line-item patterns; converts INTO an invoice)
**Requirements**: QUOTE-01, QUOTE-02, QUOTE-03, QUOTE-04, QUOTE-05, QUOTE-06
**Success Criteria** (what must be TRUE):
  1. Owner can create a quotation with a client (picker or free-text), line items, and a "valid until" date
  2. Owner can edit and delete a draft quotation
  3. Marking a quotation Sent emails the quotation PDF (labeled "Quotation", no SARS invoice number) to the client; blocked with a prompt if no client email
  4. Owner can move a quotation through draft → sent → accepted / declined and see its status
  5. Owner can convert an accepted quotation into a draft invoice, carrying over the client and line items, in one click
  6. Owner can list all quotations, filter by status, and download a quotation PDF
**Notes**: Separate `quotations` + `quotation_line_items` tables (own numbering, no SARS gapless requirement, no "paid" status) — but reuses the invoice line-item UI pattern, a parameterized PDF document component, and the Phase 8 email-delivery mechanism. Convert-to-invoice inserts a draft invoice via `withTxDb()` (atomic multi-table write).
**Plans**: 6 plans (4 waves)
Plans:
- [x] 10-01-PLAN.md — Foundation: quotations + quotation_line_items tables (0007), billing-shared extraction, quotations.ts/quotation-status.ts, Wave 0 test stubs
- [x] 10-02-PLAN.md — PDF: pdf-shared extraction, QuotationDocument, quotation-pdf helper, PDF download route
- [x] 10-03-PLAN.md — CRUD backend: POST create + PUT/DELETE draft-only edit/delete
- [x] 10-04-PLAN.md — Delivery: status transitions + email-on-send, resend, convert-to-invoice
- [x] 10-05-PLAN.md — UI: QuotationForm + New page + list/filter + sidebar nav
- [x] 10-06-PLAN.md — UI: QuotationStatusActions (lifecycle + convert) + detail/edit page
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 6 → 7 → 8 → 9 → 10

| Phase | Milestone | Plans Complete | Status | Completed |
| ----- | --------- | -------------- | ------ | --------- |
| 1. Auth + Database Foundation | v2.0 | 4/4 | Complete | 2026-06-30 |
| 2. CRM Capture + Viewing | v2.0 | 4/4 | Complete | 2026-07-02 |
| 3. Live Pricing Migration | v2.0 | 3/3 | Complete | 2026-07-02 |
| 4. Invoicing | v2.0 | 5/5 | Complete | 2026-07-03 |
| 5. Scheduled Automation | v2.0 | 6/6 | Complete | 2026-07-04 |
| 6. Clients Entity + CRM Integration | v2.1 | 5/5 | Complete | 2026-07-04 |
| 7. Tickets | v2.1 | 4/5 | In Progress|  |
| 8. Linked Invoicing & Delivery | v2.1 | 4/5 | In Progress|  |
| 9. Dashboard Rework | v2.1 | 0/? | Not started | - |
| 10. Quotations | v2.1 | 6/6 | Complete    | 2026-07-07 |
