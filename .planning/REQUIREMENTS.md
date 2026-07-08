# Requirements: IT-Guru Online — v2.1 Clients, Tickets & Linked Invoicing

**Defined:** 2026-07-04
**Core Value:** Every enquiry and client interaction is captured and actionable in one place, with hosting/domain pricing editable live.

**Milestone goal:** Turn the portal from lead-capture into real client management — a first-class Clients entity, lightweight support-ticket tracking, invoices linked to stored clients, and a dashboard that surfaces open work.

## v2.1 Requirements

Requirements for the v2.1 milestone. Each maps to exactly one roadmap phase (Phase 6+, continuing from v2.0).

### Clients

- [x] **CLIENT-01**: Owner can create a client record manually (name, email, phone, company, physical/postal address)
- [x] **CLIENT-02**: Owner can convert an existing enquiry or registration into a client, carrying over the captured details
- [x] **CLIENT-03**: Owner can view a list of clients in the CRM area, visually separated from leads (enquiries + registrations)
- [x] **CLIENT-04**: Owner can open and edit an individual client's details
- [x] **CLIENT-05**: Owner can add private notes to a client record (same notes machinery as leads)
- [x] **CLIENT-06**: Owner can see a client's linked invoices and tickets on the client detail page (history view)

### Tickets

- [x] **TICKET-01**: Owner can create a support ticket linked to a client, with subject, description, and priority
- [x] **TICKET-02**: Owner can set and update a ticket's status (open → in-progress → resolved)
- [x] **TICKET-03**: Owner can add follow-up notes/updates to a ticket over time
- [x] **TICKET-04**: Owner can view a list of all tickets, filterable by status (and see open ones first)
- [x] **TICKET-05**: Owner can open an individual ticket to see its full detail and history

### Linked Invoicing & Delivery

- [x] **INVOICE-09**: Owner can create an invoice by selecting a stored client from a searchable picker, which auto-fills client name/email/address and links the invoice to that client (`client_id`)
- [x] **INVOICE-10**: Owner can still create a one-off invoice with free-text client details (no stored client); existing free-text invoices remain valid and editable
- [x] **INVOICE-11**: When the owner marks an invoice as Sent, the system emails the invoice PDF (as an attachment) to the invoice's client email address
- [x] **INVOICE-12**: The owner cannot mark an invoice Sent when it has no client email — they are blocked and prompted to add a client email first (so every "sent" invoice was genuinely delivered)
- [x] **INVOICE-13**: On a sent invoice, the owner can Resend the invoice email, and can Revert it to Draft (these replace the old "Unpublish" button); reverting to draft clears the invoice number as before

### Quotations

- [x] **QUOTE-01**: Owner can create a quotation (client via the same picker or free-text, line items, and a "valid until" date), mirroring invoice creation
- [x] **QUOTE-02**: Owner can edit and delete a draft quotation
- [ ] **QUOTE-03**: Owner can mark a quotation Sent, which emails the quotation PDF (labeled "Quotation", no SARS invoice number) to the client's email
- [ ] **QUOTE-04**: Owner can track a quotation's status through its lifecycle (draft → sent → accepted / declined)
- [ ] **QUOTE-05**: Owner can convert an accepted quotation into a draft invoice in one click (same client + line items carried over)
- [x] **QUOTE-06**: Owner can view a list of all quotations, filter by status, and download a quotation PDF

### Dashboard

- [ ] **DASH-01**: Dashboard shows a count and short list of open tickets
- [ ] **DASH-02**: Dashboard shows count of new/uncontacted leads (enquiries + registrations not yet actioned)
- [ ] **DASH-03**: Dashboard shows unpaid + overdue invoices (count and total amount)
- [ ] **DASH-04**: Dashboard shows revenue for the current month (paid) and/or amount invoiced this month
- [ ] **DASH-05**: Dashboard shows a recent-activity feed (latest leads, tickets, and invoices)

### Pricing Management (added 2026-07-07, Phase 8.5 — before Dashboard)

- [ ] **PRICE-06**: Owner can add a brand-new hosting package (all fields), which appears on the public services page live with no code deploy
- [ ] **PRICE-07**: Owner edits a hosting package via an explicit Edit → Save Changes flow — each package is a read-only card by default, an Edit button unlocks the fields, a single Save Changes button commits all edits at once, then it returns to the read-only card (no per-field auto-save) to prevent accidental changes
- [ ] **PRICE-08**: Owner can deactivate and reactivate a hosting package (hidden from the public site when inactive, data retained — no hard delete)
- [ ] **PRICE-09**: Owner can add a new domain TLD price, and edit/deactivate existing TLD prices via the same Edit → Save-card flow
- [ ] **PRICE-10**: Owner can create, edit (Edit → Save-card), and deactivate add-on items — a new priced-extras concept (name, description, price) — which appear on the public services page as an add-ons section; all pricing changes reflect live with no deploy

### Business Settings & Owner Autonomy (added 2026-07-07, Phase 8.6 — sign-off-critical)

*Goal: after handover the owner never edits code to change their own details. All the following move from hardcoded constants into `site_settings` (or a settings store), edited from the Settings page, and read by the PDF/email components.*

- [ ] **SET-01**: Owner can edit banking/EFT details (multiple bank options — name, bank, account number, branch code; add/remove options) shown on the invoice + quotation PDF footers
- [ ] **SET-02**: Owner can edit business identity (company name, physical address, email, phone, website) used across all PDFs and email templates
- [ ] **SET-03**: Owner can edit document footer & terms text (quotation validity/terms line, invoice notes, "thank you for your business" line, hosting setup-fee note)
- [ ] **SET-04**: Owner can edit notification/automation settings from Settings (reminder-recipient email, BCC copy address, stale-enquiry days, overdue-invoice days)
- [ ] **SET-05**: Owner can upload/replace the business logo used on PDFs (and any other reasonable owner-facing settings identified during build)

### Website Submissions → Tickets (added 2026-07-07, Phase 8.7)

- [ ] **SUBMIT-01**: A new website contact-form submission auto-creates a ticket (client link optional) and increments the notification bell
- [ ] **SUBMIT-02**: A new website registration submission auto-creates a ticket (client link optional) and increments the notification bell

### Navigation Counters (added 2026-07-07, folded into Phase 9)

- [ ] **NAV-01**: The admin nav shows a total-item count badge on Clients, Pricing, Invoices, Quotations, Automations, and Tickets (not Settings/Dashboard/CRM)

## Future Requirements (deferred, not this milestone)

- **CLIENT-07**: Client-facing self-service portal (clients log in to see their own invoices/tickets) — deferred; owner-only for now
- **TICKET-06**: Email notifications to the client when a ticket status changes — deferred; internal tracking first
- **TICKET-07**: SLA / due-date tracking and overdue-ticket reminders (automation) — deferred; revisit after basic tickets prove useful
- **DASH-06**: Configurable/customisable dashboard tiles — deferred; ship a fixed sensible set first

## Out of Scope

- **Multi-staff logins / role-based access** — still deferred (single-admin); tickets/clients are owner-managed only.
- **Online payment collection** — still deferred; invoices remain generate-and-track with manual EFT.
- **External helpdesk integration (Zendesk/Freshdesk/etc.)** — explicitly rejected; ticketing is built in-portal to match single-admin scale.
- **Time tracking / billing tickets by hours** — not requested; tickets are status tracking, not a billing timesheet.
- **Client merge/dedupe tooling** — not needed at current volume; revisit if duplicate clients become a problem.

## Traceability

| REQ-ID | Phase | Status |
|--------|-------|--------|
| CLIENT-01 | Phase 6 | Complete (06-01 foundation + 06-02 POST/GET routes + 06-03 create UI) |
| CLIENT-02 | Phase 6 | Complete (06-01 foundation + 06-04 convert route/UI) |
| CLIENT-03 | Phase 6 | Complete (06-01 foundation + 06-02 GET route + 06-03 list UI) |
| CLIENT-04 | Phase 6 | Complete (06-02 GET/PUT + 06-05 edit UI) |
| CLIENT-05 | Phase 6 | Complete (06-05 notes route/UI via crm_notes recordType "client") |
| CLIENT-06 | Phase 8 | In Progress (08-05: invoices half delivered — getClientInvoices + Invoices Card; tickets half deferred to Phase 7 by design) |
| TICKET-01 | Phase 7 | In Progress (07-02 built the POST route — create with client-existence check; create UI lands in 07-04) |
| TICKET-02 | Phase 7 | In Progress (07-03 built the PATCH status-transition route with ALLOWED_TRANSITIONS guard + resolved_at stamping; status control UI lands in 07-05) |
| TICKET-03 | Phase 7 | In Progress (07-03 built the POST notes route reusing crm_notes recordType "ticket"; note UI lands in 07-05) |
| TICKET-04 | Phase 7 | In Progress (07-02 built getTickets + GET route with ?status filter and open-first ordering; list UI lands in 07-04) |
| TICKET-05 | Phase 7 | In Progress (07-02 built getTicketById + GET/PUT route; detail UI lands in 07-05) |
| INVOICE-09 | Phase 8 | In Progress (08-02 built the POST/PUT route linking + client-existence check; picker UI lands in 08-03) |
| INVOICE-10 | Phase 8 | Complete (08-02: POST/PUT persist clientId or NULL for a free-text one-off; existing free-text invoices unaffected) |
| INVOICE-11 | Phase 8 | In Progress (08-01 built generateInvoicePdfBuffer + sendEmail attachments; email-on-send hook lands in 08-04) |
| INVOICE-12 | Phase 8 | Complete |
| INVOICE-13 | Phase 8 | Complete |
| DASH-01 | Phase 9 | Pending |
| DASH-02 | Phase 9 | Pending |
| DASH-03 | Phase 9 | Pending |
| DASH-04 | Phase 9 | Pending |
| DASH-05 | Phase 9 | Pending |
| QUOTE-01 | Phase 10 | Complete |
| QUOTE-02 | Phase 10 | Complete |
| QUOTE-03 | Phase 10 | Pending |
| QUOTE-04 | Phase 10 | Pending |
| QUOTE-05 | Phase 10 | Pending |
| QUOTE-06 | Phase 10 | Complete |
| PRICE-06 | Phase 8.5 | In Progress (08.5-02 built the POST create route + slug-gen/uniqueness; owner-facing Add Package UI lands in 08.5-04) |
| PRICE-07 | Phase 8.5 | In Progress (08.5-02 built the PATCH route accepting full-object edits; Edit→Save-card UI lands in 08.5-04) |
| PRICE-08 | Phase 8.5 | In Progress (08.5-02 built the PATCH isActive toggle route; Deactivate/Reactivate UI lands in 08.5-04) |
| PRICE-09 | Phase 8.5 | In Progress (08.5-02 built the POST create-TLD route + PATCH priceRands/isActive; owner-facing UI lands in 08.5-04) |
| PRICE-10 | Phase 8.5 | In Progress (08.5-03 built the GET/POST/PATCH add-ons routes; owner-facing AddonsTable UI + public services add-ons section land in 08.5-05) |
| SET-01 | Phase 8.6 | Pending |
| SET-02 | Phase 8.6 | Pending |
| SET-03 | Phase 8.6 | Pending |
| SET-04 | Phase 8.6 | Pending |
| SET-05 | Phase 8.6 | Pending |
| SUBMIT-01 | Phase 8.7 | Pending |
| SUBMIT-02 | Phase 8.7 | Pending |
| NAV-01 | Phase 9 | Pending |

**Coverage:** 40/40 v2.1 requirements mapped to a phase. No orphans. (Phases 6/7/8/10 complete; remaining: 8.5 Pricing, 8.6 Business Settings [sign-off-critical], 8.7 Submissions→Tickets, 9 Dashboard+nav counters.)
