# Product Requirements Document: High-Conversion Pond & Natural Swimming Pool Website

## 1. Executive Summary & Strategic Objective

### Purpose

Define the functional, UX, content, and technical requirements for a high-performing, high-conversion UK pond and natural swimming pool business website engineered to maximise qualified client enquiries. The platform will bridge high-end landscape architecture with digital conversion engineering.

This document is the migration target for the current Cornwall Ponds site: existing marketing features should be evolved to meet the requirements below, including intentional repositioning toward substantial residential investments.

### Competitive Positioning

Capitalise on proven market strengths while systematically eliminating competitor weaknesses across digital channels:

- Capitalise on upfront six-figure budget qualification, dual-track lead capture, and a productised design-to-build workflow.
- Eliminate market flaws including call-to-action (CTA) overload, legacy media bloat, high-friction single-page forms, generic unauthoritative copy, weak on-page social proof, and non-compliant UK PECR/GDPR cookie implementations.

### Target Audience

UK homeowners, estate owners, landscape architects, and property developers planning substantial residential water-feature or natural swimming pool investments valued between £50,000 and £500,000+.

---

## 2. Success Metrics & KPIs

| Metric Category | Key Performance Indicator | Target Threshold | Baseline / Measurement Method |
| --- | --- | --- | --- |
| Conversion Rate | Primary conversion rate for qualified bookings & interactive estimators | ≥ 3.5% | Unique organic and paid sessions converting to submissions |
| Lead Quality | Pre-qualification completeness prior to sales discovery calls | ≥ 75% | Verified budget tier, project type, and timeline captured |
| Performance | Core Web Vitals: Largest Contentful Paint (LCP) | ≤ 1.2s | Real-user monitoring (RUM) & Lighthouse testing |
| Performance | Core Web Vitals: Interaction to Next Paint (INP) | ≤ 100ms | Real-user monitoring (RUM) & Lighthouse testing |
| Performance | Core Web Vitals: Cumulative Layout Shift (CLS) | = 0.00 | Real-user monitoring (RUM) & Lighthouse testing |
| Performance | Lighthouse Performance Score | ≥ 98 | Mobile & Desktop audit suites |
| Compliance | Accessibility & Data Privacy Compliance | 100% | WCAG 2.2 Level AA compliance & UK PECR/GDPR audit |

---

## 3. Information Architecture & Navigation

### Consolidated Top-Level Navigation

To prevent cognitive overload, top-level navigation is restricted to five primary items, strictly avoiding duplicate destinations across mobile drawers and desktop headers:

1. **Services:** Natural Swimming Ponds, Koi & Architectural Ponds, Wildlife Ponds & Lakes, Filtration Upgrades & Aftercare.
2. **Projects:** Structured Case Studies & Interactive Before/After Transformations.
3. **Pricing & Process:** Transparent Investment Tiers, Running Costs, and Design-to-Build Roadmap.
4. **Guides & Tools:** Interactive Cost Estimator, Natural Pond vs. Pool Comparison, UK Planning & Groundworks Guide, Water Safety & Engineering.
5. **Book Consultation:** Primary Call-to-Action button (high-contrast visual styling).

### Regional Landing Pages

Dedicated regional SEO pages designed for targeted UK counties and regions (e.g., Cornwall, Devon, Hampshire, Surrey, The Cotswolds). Each page must incorporate:

- Specific local soil and geology context (e.g., heavy clay management, chalk substrates, high water tables).
- Geographically relevant project case studies.
- Regional service radius and site visit travel coverage details.

---

## 4. Core Functional Requirements

### 4.1 Hero Section & Dual-Track Conversion Architecture

Eliminate decision paralysis by restricting the initial viewport to two distinct conversion actions based on user intent.

- **Primary CTA (High Intent):** "Book a Project Consultation" — Direct path to scheduling a discovery call.
- **Secondary CTA (Low Friction / Nurture):** "Estimate Your Project Cost" or "Download Design & Cost Guide" — Low-friction entry point for users in the early research phase.

**Acceptance Criteria:**

- Zero competing elements in the initial viewport (no newsletter popups, open-day banners, or unoptimized third-party video embeds).
- Ambient background motion must utilize compressed, self-hosted video (H.265/VP9) or responsive static AVIF/WebP images with explicit width and height attributes to eliminate layout shifts.

### 4.2 Interactive Project Cost & Scope Estimator

A 60-second multi-step interactive calculator that provides an instant, realistic investment range while capturing qualified lead data.

```
STEP 1: Type     -->  STEP 2: Scale     -->  STEP 3: Style     -->  STEP 4: Site
Water Feature         Dimensions             Edge/Structure         Access/Terrain
                                         |
                                         v
STEP 5: Output & Lead Gate
Display: Indicative Build Range (£) | Build Duration | Annual Running Costs
Action:  [Optional Email Capture for Detailed PDF Scope + Direct Call Booking]
```

**Step Inputs:**

- **Water Feature Type:** Natural Swimming Pond, Architectural/Walled Swim Pond, Koi Pond, Wildlife Pond/Lake.
- **Approximate Dimensions:** Compact (<40m²), Medium (40–80m²), Large (80–150m²), Estate Scale (150m²+), featuring visual scale models.
- **Construction & Edge Style:** Naturalistic/Hybrid Earth-Formed, Reinforced Blockwork/Walled, Formal Architectural.
- **Site Conditions:** Flat with easy machinery access, Sloped terrain, Restricted access / spoil removal required.

**Output & Lead Gate (Step 5):**

- Displays an indicative build range (e.g., £110,000–£145,000), estimated build duration in weeks, and expected annual running costs.
- Includes an optional email capture field to download a detailed PDF scope breakdown and transition into the direct booking workflow.

### 4.3 Multi-Step Progressive Enquiry & Live Booking Flow

Replaces single-page forms with a high-conversion 3-step progressive qualification sequence paired with live calendar integration.

1. **Step 1 — Project Scope:** Visual project selection cards plus target location postcode.
2. **Step 2 — Qualification:** Target budget band selector (Under £50k, £50k–£100k, £100k–£200k, £200k+) and target start window (Within 3 months, 3–6 months, 6–12 months, Research phase).
3. **Step 3 — Contact & Direct Scheduling:** User contact fields (Name, Email, Phone, Project Notes) integrated with an embedded live calendar picker for an initial 20-minute video planning session.

**Acceptance Criteria:**

- Form state persists locally across multi-step navigation.
- Real-time inline validation with accessible ARIA live region announcements.
- Server-side spam mitigation without intrusive CAPTCHAs.

### 4.4 Structured Case Studies with Interactive Before/After Sliders

Transform image galleries into authoritative, data-backed architectural case studies.

- **Interactive Slider:** Touch-enabled and keyboard-accessible Before/After site transformation slider.
- **Standardized Technical Spec Card:**
  - Water Volume & Dimensions
  - Construction Timeline (weeks)
  - Primary Construction Method
  - Site Challenge Solved (e.g., steep gradient, high water table, heavy clay)
  - Final Investment Tier
  - Biological & Mechanical Filtration Specs
- **Verified Social Proof:** Client testimonial matched strictly to the specific project type and build category.

### 4.5 Educational & Comparison Content Modules

#### Natural Swimming Pond vs. Traditional Pool Matrix

| Feature / Metric | Natural Swimming Pond | Traditional Chemical Pool |
| --- | --- | --- |
| Upfront Build Cost | £70,000 – £180,000+ (Size & spec dependent) | £60,000 – £150,000+ (Plus enclosure/tiling) |
| Annual Electricity Cost | £350 – £750/year (Low-wattage continuous pumps) | £1,200 – £3,500/year (High-head pumps & heating) |
| Chemical Requirement | 100% Chemical-Free (Biological filtration) | Chlorine, pH adjusters, flocculants, algaecides |
| Year-Round Aesthetic | Living natural water feature across all seasons | Covered/drained in winter or requires enclosure |
| Ecological Benefit | High: Supports native wildlife & plants | Low: Sterile environment, toxic backwash |
| Weekly Maintenance | Low: Skimmer clearing & biological zone checks | Moderate to High: Chemical testing, backwashing |

#### Transparent Ownership & Running Costs Section

Explicit breakdowns of energy consumption (kWh and estimated £/year), seasonal servicing fees (spring startup and autumn winterisation), and comparison between DIY biological maintenance and managed service contracts.

#### UK Planning Permission & Groundworks Guide

Authoritative documentation covering Permitted Development rights vs. full planning applications, Area of Outstanding Natural Beauty (AONB) / National Park regulations, site spoil management, and Biodiversity Net Gain (BNG) compliance.

#### Water Safety & Engineering Authority Page

Comprehensive explanations of multi-stage biological filtration, mechanical drum filters, turnover rates, and microbiological safety standards without reliance on synthetic additives.

### 4.6 Social Proof & Trust Architecture

Replace generic marketing copy with verifiable third-party proof and metrics:

- **Filterable Review Engine:** Integrated Google and Trustpilot review feed categorized by service line (Swimming Ponds, Koi Ponds, Wildlife Lakes, Aftercare).
- **Quantified Trust Metrics:** Highlight years of engineering experience, total completed builds, average project delivery timeline, and verified trade accreditations (BALI, CHAS, ISO 14001).

---

## 5. Non-Functional, Performance & Compliance Requirements

### 5.1 Media & Video Delivery (Facade Pattern)

- Third-party embedded video players (YouTube/Vimeo) must never load raw iframes on initial page render.
- Implement a lightweight static facade (WebP/AVIF poster image with an accessible play control) that dynamically injects the iframe only upon direct user interaction.
- Serve all raster graphics via responsive `srcset` syntax with AVIF as primary format and WebP fallback. Apply explicit lazy loading below the fold and `fetchpriority="high"` to hero visuals.

### 5.2 Accessibility (WCAG 2.2 Level AA)

- Maintain a minimum 4.5:1 color contrast ratio across all text elements and interactive UI controls.
- Ensure clear, visible focus indicators for all interactive elements (Before/After sliders, step selectors, navigation drawers).
- Full keyboard navigation support and semantic ARIA roles across all multi-step forms, accordions, and modal interfaces.

### 5.3 UK PECR & GDPR Privacy Compliance

- Deploy a strict opt-in cookie consent manager featuring equal visual weight for "Accept All" and "Reject All" options.
- Block all non-essential analytics scripts, marketing tags, and third-party embeds prior to explicit consent.
- Include clear privacy notices on all data collection forms detailing data retention policies and processing pathways.

---

## 6. Technical Stack & Architecture

Aligned to this monorepo, with a Preact-first island policy for new and migrated interactive UI.

```
+-----------------------------------------------------------------------------------+
| FRONTEND LAYER: Astro (Static-First Island Architecture)                          |
|  +-----------------------------------------------------------------------------+  |
|  | Interactive Islands: Preact (default)                                       |  |
|  | React only when Preact does not include a required feature                  |  |
|  | Cost Calculator | Multi-Step Form | Sliders | Portal/Admin where needed     |  |
|  +-----------------------------------------------------------------------------+  |
|  | Styling: Tailwind CSS v4 + DaisyUI semantic design tokens                   |  |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| CONTENT LAYER                                                                     |
| Live: Typed TS modules via apps/web/src/lib/content.ts                            |
| Planned CMS: Sanity.io (schemas prepared in sanity-cms-config/; not live yet)     |
| Schemas: Case Studies | Regional Pages | Pricing | Guides | FAQs                  |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
| EDGE & BACKEND LAYER: Cloudflare Workers (Alchemy)                                |
| Web: Alchemy Astro Worker (not classic Cloudflare Pages product)                  |
| API: Hono + oRPC | Resend Email | Better Auth (portal/admin)                      |
| Functions: Edge caching | Contact form handling | CRM/Calendar webhooks (planned) |
+-----------------------------------------------------------------------------------+
```

### Stack notes

- **Frontend:** Astro (static-first) + Preact islands; React only when Preact lacks a required feature; Tailwind v4 / DaisyUI tokens.
- **Content:** Typed TypeScript content accessors today; Sanity schemas prepared under `sanity-cms-config/` pending Studio/client wiring.
- **Backend / infra:** Cloudflare Workers via Alchemy (`packages/infra`), Hono routes (including contact + Resend), oRPC for portal/admin APIs, Better Auth for customer portal and admin.
- **Current gap:** Interactive marketing and portal islands currently use `@astrojs/react`. Migrating to Preact-first is a documented target (see checklist).

---

## 7. Phased Delivery Roadmap

### Phase 1: Core Foundation & Conversion (Weeks 1–4)

- Design system setup & semantic token definition
- Information Architecture & Core Page Layouts (Home, Services, Pricing)
- 3-Step Progressive Enquiry Form & Calendar Integration
- PECR/GDPR Consent Framework & Sanity CMS Baseline

### Phase 2: Interactive Features & Social Proof (Weeks 5–7)

- 60-Second Interactive Project Cost & Scope Estimator
- Structured Case Studies & Before/After Slider Components
- Natural Pond vs. Traditional Pool Matrix & Filterable Review Feed

### Phase 3: Authority Content & Automation (Weeks 8–10)

- UK Planning & Groundworks Guide + Water Safety Engineering Hub
- Regional SEO County Landing Pages Setup
- End-to-End Testing, Accessibility Audit, & Performance Optimization

---

## 8. Implementation Status Checklist

Status relative to this PRD, audited against the current codebase. Checked items are largely in place; unchecked items are partial or not started.

### Done / largely in place

- [x] Astro + Tailwind design tokens / themes
- [x] Marketing pages: Home, Services, Our Work (+ detail), Expertise, Contact
- [x] Dual hero CTAs (present; copy/destinations differ from PRD targets)
- [x] Before/after slider on home (`apps/web/src/components/before-and-after/BeforeAfter.tsx`)
- [x] Project detail challenge/solution/result + basic stats
- [x] Static testimonials + trust credentials (BALI etc.)
- [x] Contact form with budget/service/postcode + Turnstile + Resend
- [x] Cloudflare Workers / Alchemy deploy path + customer portal/admin (Better Auth)

### Partial (exists but does not meet PRD acceptance)

- [ ] Nav IA — today Home / Our Work / Services / Expertise / Contact; no header “Book Consultation” CTA; not PRD five-item structure
- [ ] Hero — dual CTAs yes; ambient self-hosted video / AVIF hero with CLS guarantees no
- [ ] Enquiry flow — single-page sectioned form; budget bands Under £5k–£30k+ (not PRD £50k–£200k+); no live calendar; no local multi-step persistence
- [ ] Case studies — slider + light stats; missing full technical spec card, investment tier, filtration specs, per-project matched testimonial
- [ ] Pricing & process — investment guide on Services + home How We Work; no dedicated Pricing & Process page
- [ ] Social proof — static quotes/metrics; no filterable Google/Trustpilot feed
- [ ] Sanity CMS — portable schemas + content accessors; not wired to live Studio/client
- [ ] Accessibility — solid ARIA on nav/carousel/slider; skip link, full WCAG 2.2 AA audit, form ARIA live regions incomplete
- [ ] Islands — currently React (`@astrojs/react`); PRD target is Preact-first with React only when Preact lacks a required feature

### Not started

- [ ] Interactive 60s cost/scope estimator (5 steps + lead gate)
- [ ] 3-step progressive enquiry + embedded calendar booking
- [ ] Guides hub: pond vs pool matrix, ownership/running costs, UK planning/groundworks, water safety & engineering
- [ ] Regional SEO county landing pages
- [ ] Video facade pattern for third-party embeds
- [ ] PECR/GDPR cookie consent (Accept/Reject equal weight) + analytics gating
- [ ] Privacy / Terms pages (footer links exist; routes missing)
- [ ] CRM / calendar webhooks
- [ ] KPI instrumentation (conversion, RUM CWV) against PRD thresholds
- [ ] Migrate interactive islands to Preact (keep React only where Preact cannot satisfy a required feature)
