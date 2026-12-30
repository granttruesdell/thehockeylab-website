# Audit Remediation — December 2026

Live at https://thehockeylabofficial.com

## Priority 1 — Pricing and booking

| # | Item | Status |
|---|---|---|
| 1 | $75 / 45-min option in the live booking widget | **Filtered out** at the proxy. Still sellable inside TicketSnap — see Outstanding. |
| 2 | Six-month expiry / non-transferable on /train and /services | **Removed everywhere.** Credits never expire, shareable between siblings. |
| 3 | Lab Pack 10 shown at $60/session | **Corrected to $52.50.** |
| 4 | Membership entitlements and uncoached access | **Aligned.** One phrase sitewide: "unlimited independent Lab access, subject to booking availability". Rollover policy — see Outstanding. |
| 5 | Preserve 45-minute credits without selling them | **Done.** Stated in the FAQ; the product is hidden from the picker. |

The audit was right that items 2 and 3 survived the earlier sweep. They appeared as
`Six-Month Window` headings, `within six months` prose and `Non-transferable` bullets,
none of which matched the earlier search pattern.

**Also found, not on the list:** the Mental Edge confirmation page billed the cohort as
**$199/month**. It is a one-time fee. Corrected.

## Priority 2 — Technical SEO

| # | Item | Status |
|---|---|---|
| 6 | robots.txt blocking /launch | **Fixed, and the same fault found on /early-bird and /_archive/.** A blocked URL cannot be crawled, so Google could never see the 301 and would keep the old page indexed. Private pages stay disallowed. |
| 7 | Legacy .html redirects permanent | **Verified 301, single hop, all 12 pages.** |
| 8 | /book /services /faq /method orphaned | **Half correct.** /faq and /method were already in the nav; the crawler was wrong there. /services and /book genuinely had no inbound link — both added to the footer. |
| 9 | Homepage meta description too long | **286 → 129 chars.** |
| 10 | Skipped headings, generic link text | **Fixed.** No rank skips on any page; every "Learn More" replaced. |

## Priority 3 — Mental Edge

| # | Item | Status |
|---|---|---|
| 11 | Reposition as mindset & performance education | **Done** — title, meta, services card, FAQ. |
| 12 | Not a sports psychologist or therapist | **Standing note added** on the program page, above the price. |
| 13 | $199 is the online group cohort, not 1:1 | **Done.** The page previously listed "6 x 1-hour coaching sessions (1:1 or small group)" under the $199 price, which implied private sessions were included. |
| 14 | Align with the TicketSnap product | **Partial.** TicketSnap confirms "Online" and "ages 10". It carries no dates — see Outstanding. |

## Priority 4 — Performance

| Asset | Before | After | Saving |
|---|---:|---:|---:|
| frozen-topography | 2.27 MB | 352 KB | 85% |
| signal-grid | 1.07 MB | 63 KB | 94% |
| battle-scars | 1.59 MB | 121 KB | 93% |
| mental-edge-program | 1.44 MB | 163 KB | 89% |
| **Total** | **6.36 MB** | **0.68 MB** | **89%** |

768px variants are served to phones. On mobile the Mental Edge hero — the element that
was failing LCP — now loads **45 KB instead of 1.63 MB, a 97% cut.**

**Render-blocking:** Google Fonts was loaded by `@import` *inside* site.css. That forces
the browser to download and parse the stylesheet before it can even discover the fonts,
a fully serial chain. Moved to `preconnect` + `link` in the head of all 33 pages. The font
CSS now resolves at ~46 ms alongside site.css at ~84 ms, rather than after it.

**Contrast:** `--white-35` measured **3.15:1** against the footer, below the 4.5:1 AA floor,
and was used for text in 21 places. Raised to 0.55 — **6.28:1**, passes AA.

## Priority 5 — Final checks

| # | Item | Status |
|---|---|---|
| 20 | GA4 integration | **Built and shipped, inert.** `js/analytics.js` loads nothing until a measurement ID is set near the top of the file. |
| 21 | Separate completed bookings from clicks | **Done.** Three tiers: `select_item` (internal nav), `begin_checkout` (left for TicketSnap/Calendly), `purchase` (Calendly `event_scheduled` or a confirmation page view). Only `purchase` should be a key event. |
| 22 | Stale homepage content | **Fixed.** "Updated October 2026" → December; "Booking Into December" → "Booking 60 Days Out", which does not go stale. |
| 23 | Changelog, redirects, measurements | This document. |

## Redirect verification

All checked live after deploy:

- 12/12 `.html` URLs → **301**, single hop, to the canonical URL
- 12/12 canonical URLs → **200**, no loops
- `/launch`, `/launch-v2`, `/early-bird`, `/_archive/*`, `/programs` → **301** → `/train`
- robots.txt → **200**, 0 retired URLs blocked, 19 private pages still blocked
- sitemap.xml → **200**, 11 URLs, no noindex pages, no `.html`

## Outstanding — needs action outside the website

1. **TicketSnap booking product 183, `Coached-45-Minutes` at $75.** Hidden from the site,
   but still live in TicketSnap, so a direct link still sells it. Retire it there.
2. **Mental Edge TicketSnap product (items/135)** has no dates in its description.
   Add: Sundays 4:30 PM Pacific, 10 Jan – 21 Feb 2027, no session 14 Feb.
3. **GA4 measurement ID** — paste into `js/analytics.js`.
4. **Lab Pack rollover policy** is not stated anywhere on the site and was not supplied.
   Nothing invented. Confirm the policy and it goes in.
5. **Membership Plus at $499** is still absent from the official price table.
6. **Lighthouse re-run.** The byte reductions above are measured, but a lab LCP figure
   needs PageSpeed Insights against the live domain — browser caching prevented a clean
   cold measurement here.
