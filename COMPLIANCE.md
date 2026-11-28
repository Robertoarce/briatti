# Legal and compliance checklist

Status as of 5 November 2026. This is a working record for the site owner and the lawyer reviewing the site. **It is not legal advice.**

## Publication blockers

The site is not ready to publish until these are resolved:

1. ~~**Legal identity placeholders.**~~ **Resolved by owner decision, 2026-11-28.** The operator's
   postal address, SIREN/SIRET and VAT status were never supplied, so the pages now say the postal
   address is **available on request**, the SIREN/SIRET and VAT rows are gone, and the mailbox
   provider is named on request with its data-processing terms. The yellow “Before publication”
   notices are removed and `node scripts/check-compliance.mjs --strict` passes with no warnings.
   The open question is a legal one, not a code one: French LCEN practice expects a professional site
   to publish those details, so if the practice ever relies on this page as its legal notice, the
   owner should supply them and the rows should come back with real values.
2. **Lawyer review.** A French lawyer should review the privacy policy, terms, refund table, liability cap, consumer clauses and the data-processing position before publication.
3. **FormSubmit.** The form relay returned HTTP 522 during the audit on 5 November 2026. The direct email address is printed on every page as a fallback, but the form should be retested (or the relay replaced) before launch.

## The checklist

| # | Item | Status | What was done, or why it does not apply |
|---|---|---|---|
| 1 | Add a privacy policy | Done | `privacy.html`: controller, data categories, legal bases, retention table, subprocessors, transfers, rights, access/deletion process, marketing, children, AI, security, changes, CNIL complaint. |
| 2 | Add terms of service | Done | `terms.html`: site use, proposals, prices/VAT, payment, refunds, consumer withdrawal, no subscriptions, IP, client data, confidentiality, AI, warranties, liability, uptime, third parties, certification statement, copyright complaints, French law. |
| 3 | Add a cookie banner | Done, consent-gated | No advertising cookies and no cross-site tracking. Consent-gated analytics arrived with the `feat: add consent-gated analytics and A/B testing` commit: `js/tracking.js` shows the banner and sends nothing without permission, and declining makes no request. It stays inert until a PostHog token is pasted into `js/analytics.config.js`. The cookie statement is in `privacy.html#cookies` and `legal.html#cookies`. Caveat: `scripts/check-compliance.mjs` scans page HTML only, so it no longer proves the 'no storage, no tracking' claim on its own — `js/tracking.js` uses `sessionStorage` and fetches PostHog. |
| 4 | Add unsubscribe option to marketing emails | Done as policy | `privacy.html#marketing`: every marketing email must carry a clear unsubscribe link or reply instruction; `contact@briatti.com` with subject **Unsubscribe**; action within 30 days (normally 2 working days). No campaign is sent today, so there is no live email to test. |
| 5 | Set data retention limits | Done | `privacy.html#retention`: enquiries 12 months after last contact; contracts and invoices 6 years; acceptance records 6 years; marketing consent until withdrawal plus 3 years; client project data per the proposal/DPA; host and relay logs per their published periods. |
| 6 | Fix colour contrast | Done | Demo sidebar text raised from 45%/25% white to 68%/60%; the amber warning tag darkened to `#92400E`. A full-page contrast scan returned zero failures on `demo.html`; `index.html` only flagged gradient buttons, where white on `#1F4E79` is 8.9:1. |
| 7 | Remove fake countdown timers | Not applicable | No countdown timer exists on any page. Checked in all seven HTML files. |
| 8 | Add alt text | Done / verified | Every `<img>` on every page already had an `alt` attribute; the guard now fails if one is added without it. Decorative icons use `alt=""` or `aria-hidden="true"`. |
| 9 | Enable keyboard navigation | Done | Main page already had a skip link, focus rings, native `details`/`summary` and reduced-motion support. `demo.html` now uses real `<button>` elements instead of `div role="button"`, exposes `aria-expanded`/`aria-controls`, closes popups with Escape and returns focus, and supports arrow keys/Home/End in the tablists. |
| 10 | Don't use customer logos without permission | Not applicable / stated | No customer logos, names or testimonials appear. `legal.html#copyright` and `legal.html#certifications` state that no client is named or shown without permission. |
| 11 | Verify image, font and code licences | Done | `licenses.html` reproduces the full SIL Open Font License 1.1 (Inter, Fraunces, Caveat) with the copyright lines and the full MIT licence for Chart.js 4.4.7. `fonts/LICENSES.md` keeps the short notice beside the fonts; the Chart.js copyright header remains in `vendor/chart.umd.min.js`. |
| 12 | Enable data access and deletion requests | Done | `privacy.html#requests`: email subject **Data request**, acknowledgement in 5 working days, identity check only where needed, one-month response, deletion from the mailbox and relay, exceptions for tax/accounting and legal claims, written confirmation. |
| 13 | Remove dark patterns | Done | Removed the fake `alert()` actions in the demo, the fake “Updated 2m ago” recency and the Today/Yesterday export dates. Replaced “Claim the free pilot” with “Request the free pilot”, “Zero-Risk Pilot” with “No-Cost Pilot”, and “First build at zero risk” with “No-cost first build, scoped in writing”. No pre-ticked boxes, no forced continuity, no hidden costs. |
| 14 | Label AI-generated content | Done | The chat mock carries “Simulated example. The files, answers and citations are invented.”; the demo insights carry “Sample AI-generated output”; the dashboard header says “Demo data. Every figure here is invented.”; the case studies say “Illustrative example”. |
| 15 | Add a checkbox to accept the privacy policy and terms | Done | Required `terms_accepted` checkbox in the contact form, linking to both documents. It cannot be submitted unchecked (verified with `form.checkValidity()`). |
| 16 | Add a refund policy | Done | `terms.html#refunds`: full refund before work starts; pro-rata after it starts; no refund for an accepted deliverable except where law requires; 14-day refund window; audit pro-rata. Needs the lawyer's review. |
| 17 | Make subscriptions easy to cancel | Not applicable / stated | No subscriptions, recurring plans or auto-renewals are sold. `terms.html#subscriptions` states that if one is ever offered, the order must give the price, billing period, renewal date, notice period and cancellation route, and cancellation must be possible by email with written confirmation. |
| 18 | Stop collecting unnecessary data | Done | The form collects name, email and message; company and phone are optional and labelled. No analytics, no cookies, no advertising IDs, no profiling. The privacy policy says special-category data is not wanted. |
| 19 | Remove fake reviews | Not applicable | No reviews, ratings, testimonials or star ratings exist. |
| 20 | Remove unsupported claims | Done | Removed “zero risk”, “fixed prices” where the price is only a starting price, “live” data claims and fake recency. Prices are described as starting prices fixed only in a signed proposal. Examples are labelled illustrative. |
| 21 | Obtain parental consent before collecting children's data | Not applicable / stated | The site and services are B2B and not directed to under-16s. `privacy.html#children` says no knowing collection, gives a deletion route and commits to a parental-consent mechanism before any child-directed service. |
| 22 | Record acceptance of the terms | Done | The form posts `terms_accepted`, `terms_version`, `privacy_version`, `terms_accepted_at` (ISO timestamp) and `marketing_consent`. The relay email is the record. No backend database is used. |
| 23 | Check open-source licence obligations | Done | Full OFL and MIT texts, copyright lines and font-file list on `licenses.html`. The fonts are unmodified Google Fonts subsets, self-hosted. Chart.js is unmodified and keeps its header. No other third-party code is loaded. |
| 24 | Add separate marketing consent | Done | A separate, unchecked `cf-marketing` box. It is not required and does not affect the enquiry. The hidden `marketing_consent` field records yes/no. |
| 25 | Remove false SOC 2 claims | Not applicable / stated | No SOC 2, ISO 27001, PCI DSS or HIPAA claim exists. `terms.html#certifications` and `legal.html#certifications` state explicitly that no such certification is held. The guard fails on an unsupported certification line. |
| 26 | Check DMCA registration requirements | Checked, not applicable | The site hosts no user-uploaded content, so no DMCA agent registration is required. `terms.html#copyright` and `legal.html#copyright` give a copyright-complaint route with the required elements. The lawyer should confirm the French/EU position. |
| 27 | Prevent unauthorised AI training on user data | Done | `privacy.html#ai` and `terms.html#ai`: no training on enquiry or client data, no processor training, named model providers only, human review of AI-assisted replies. `terms.html#site` forbids using site content to train a model. `robots.txt` allows search/answer engines but disallows 14 training-only crawlers. |
| 28 | Disclose auto-renewals | Not applicable / stated | No auto-renewal exists. `terms.html#subscriptions` sets out what would have to be disclosed if that changes. |
| 29 | Audit third-party SDKs, analytics and tracking | Done | Only GitHub Pages (hosting), FormSubmit (form relay, on submit only) and ImprovMX (email forwarding) are used. Chart.js and the fonts are self-hosted. No analytics, pixels, tag manager, session recording or social plug-ins. `privacy.html#share` lists them. |
| 30 | Set up data processing agreements | Partial — owner action | GitHub's Data Protection Agreement is linked and applies to hosting. FormSubmit and ImprovMX terms are linked; their DPAs are “available on request” and have not been signed by the owner. The mailbox provider and its DPA are still placeholders. The owner must execute or confirm each DPA; the site cannot do that. |
| 31 | Block trackers until users consent | Done | There are no trackers to block. The guard fails if a cookie, storage API, analytics tag or external resource load is introduced. No banner is used because there is no non-essential processing. |
| 32 | Publish a subprocessor's list | Done | `privacy.html#share` has the full table with purpose, location and safeguard; `legal.html#subprocessors` has the public summary. |
| 33 | State realistic uptime commitments | Done | `terms.html#uptime`: no uptime guarantee or SLA for the static site; GitHub Pages can fail; the email address works without the relay; any client SLA must be in a signed proposal. |
| 34 | Remove hidden fees | Done | `terms.html#prices`: EUR, VAT excluded and added at the applicable rate, no hidden fees, third-party costs listed or recharged at cost, no cost over €100 without written approval, travel agreed in writing, estimates are not caps. The site repeats “prices exclude VAT; a price is only fixed in a written proposal.” |
| 35 | Add business contact details | Published, details on request | Operator name, legal form, email, publication director and host are published. The postal address is published as “available on request”, the SIREN/SIRET and VAT rows were dropped (2026-11-28 owner decision) and the mailbox provider is named on request. Under French LCEN rules these are normally published rather than offered on request; if the owner supplies them, add them back with real values. |
| 36 | Make no mistakes | Verified | `node scripts/check-compliance.mjs --strict` passes with no failures and no warnings. Browser checks covered desktop and 375px layouts, form validation, contrast, tab order, arrow keys, Escape and the demo status line. A lawyer still has to review the legal text. |
| 37 | This is not legal advice — have a lawyer review | Stated | Every legal page ends with a plain-language/not-legal-advice note. The yellow pre-publication notice asks for a qualified lawyer's review. |

## What was checked and found not to exist

These items are on the checklist but the site does not contain the problem. They are recorded so a later change does not reintroduce it silently.

- Countdown timers, fake scarcity or fake stock counters.
- Customer logos, client names, testimonials, star ratings or fake reviews.
- SOC 2, ISO 27001, PCI DSS or HIPAA claims.
- Subscriptions, recurring charges or auto-renewals.
- User-uploaded content, which is why no DMCA agent is registered.
- Cookies, local storage, analytics, pixels, tag managers or session recording.
- Third-party requests while a page is read. The only request is the FormSubmit submission.
- Unlabelled AI-generated demonstrations.
- Pre-ticked consent boxes or a marketing opt-in tied to the enquiry.

## Automated guard

Run:

```bash
node scripts/check-compliance.mjs
node scripts/check-compliance.mjs --strict
```

The default run checks alt text, viewport/canonical, external resource loads, cookies/storage/tracking, the FormSubmit-only fetch, internal links and anchors, the consent record, certification claims, the demo's AI/simulation labels, the legal content, the robots policy and the sitemap. It passes clean, and `--strict` now passes too: with the legal-identity placeholders resolved there is nothing left for it to fail on. Keep using it as the publication gate — it fails again the moment a placeholder, a banned claim or a broken link is introduced.

## Files added or changed

- Added: `privacy.html`, `terms.html`, `licenses.html`, `assets/legal.css`, `scripts/check-compliance.mjs`, this file.
- Rewritten: `legal.html` (now the legal hub).
- Updated: `index.html` (contact consent, claim wording, chat simulation label, footer), `demo.html` (AI labels, fake recency, status messages, keyboard, contrast, footer), `404.html` (footer), `robots.txt` (AI crawler policy), `sitemap.xml` (new pages).
- Unchanged: `fonts/*`, `img/*`, `vendor/chart.umd.min.js`, `CNAME`, `google58cdbe91304840da.html`.

## Open risks and follow-ups

1. **FormSubmit reliability and terms.** The relay returned 522 during the audit. Its privacy policy and DPA could not be retrieved because the site was down. Retest the form and obtain the current terms before launch; consider a first-party serverless form endpoint if reliability matters.
2. **Mailbox provider.** The final mailbox that receives forwarded mail is not named. It is a processor and must be added to the subprocessor table with its location and DPA.
3. **Consumer mediator.** If any consumer contract is concluded, French law requires a named consumer mediator. The terms say the mediator will be named before such a contract; the owner should appoint one or keep the service strictly B2B.
4. **Liability cap and refund table.** These are conservative drafts. A French lawyer should confirm they are enforceable for the actual engagement model.
5. **DPAs.** GitHub's DPA is linked. FormSubmit, ImprovMX and the mailbox provider need the owner to accept or sign their terms; the site cannot do that.
6. **robots.txt is not a legal lock.** It expresses the policy and blocks compliant crawlers, but it cannot stop a determined scraper. The terms and technical measures are the enforceable part.
7. **No cookie banner is correct only while the site stays tracker-free.** If analytics, a chat widget, embedded video, a payment provider or a font CDN is added, the guard will fail and a consent mechanism will be needed before that change ships.
8. **Lawyer review.** Nothing in this file or the legal pages substitutes for advice from a qualified French lawyer.
