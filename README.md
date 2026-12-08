# Pacific Breeze Cleaning — Homepage Redesign

Static HTML5 / CSS3 / Bootstrap 5 / vanilla JS homepage with a reusable design system, ready for inner pages to be built on the same foundation.

Open `index.html` through a web server (e.g. XAMPP: `http://localhost/pacbreezecleaning/`). Opening it as `file://` also renders, but the font preload logs a harmless CORS warning.

## File structure

```
index.html                       Homepage (all sections + SVG sprite + clip paths)
assets/
  css/
    bootstrap.min.css            Bootstrap 5.3.3 (local copy, grid/utilities/components only)
    style.css                    Design tokens, base, components, animation "before" states
    responsive.css               Mobile-first min-width enhancements (576/768/992/1200/1400)
  js/
    bootstrap.bundle.min.js      Offcanvas, Dropdown, Collapse (accordion)
    gsap.min.js, ScrollTrigger.min.js (3.12.5), lenis.min.js (1.1.13)
    main.js                      Header state, anchors, nav, quote form (no library needed)
    animations.js                GSAP / ScrollTrigger / Lenis (selective, optional)
  fonts/outfit-latin-variable.woff2   Outfit, self-hosted
  images/{logo,hero,services,about,gallery}   WebP, responsive sizes
  svg/favicon.svg
```

## Design system (style.css)

All design decisions live in `:root` custom properties: colors, type scale (`clamp()`), spacing, radii, shadows, motion.

| Token | Value |
|---|---|
| `--c-ocean` | `#0D2B38` primary dark |
| `--c-teal` | `#438F98` (decorative/large use only, see below) |
| `--c-teal-deep` | `#2F7480` teal darkened to pass AA for small text on light backgrounds |
| `--c-aqua` | `#C5E7E8` |
| `--c-ivory` | `#F5F2E8` |
| `--c-muted` | `#52636B` secondary text |

Notes:
- White text on `#438F98` is only ~3.7:1, so teal is used for lines, icons and large elements; text on light backgrounds uses `--c-teal-deep`.
- The supplied logo has an opaque `#0C2C3A` background baked in. The header/footer logo wrapper uses that exact color (`--c-logo-bg`) so it blends with the `#0D2B38` surfaces. The logo is used unmodified (resized lossless WebP + original PNG).
- Reusable components: `.btn-pb` (+ `.btn-accent`, `.btn-dark`, `.btn-ghost-light`), `.eyebrow`, `.section-title`, `.section-wave`, `.service-card`, `.why-item`, `.step`, `.bento`, `.accordion`, `.field`, `.chips`.
- Section wave dividers: `<svg class="section-wave section-wave--{previous-section-color}">` as the first child of a section.
- Custom shapes (SVG `clipPath` in `objectBoundingBox` units, so they scale to any element): `#mask-hero` (wavy left edge, desktop), `#mask-hero-m` (wavy top edge, mobile), `#mask-service`, `#mask-arch-wave`, `#mask-wave-tile`. Each element also has a `border-radius` fallback.

## Motion

- Native scrolling is always the baseline. Lenis (pointer devices only) is driven by GSAP's ticker; `html:not(.lenis)` is what enables CSS `scroll-behavior: smooth`, so there is only ever one smoothing engine.
- Hidden "before" states exist only under `html.js-anim`, which is added in `<head>` and removed by `animations.js` if GSAP is missing (plus a 4 s failsafe). With JS off, scripts blocked, or `prefers-reduced-motion`, all content is visible and static.
- Animated properties: `transform`, `opacity`, `clip-path`, SVG `stroke-dashoffset`.
- Lenis is paused while the mobile offcanvas is open (`main.js`).

## Links: verified status (checked against the live site)

| Destination | Status |
|---|---|
| `/services`, `/about`, `/about-3` (Residential), `/commercial-cleaning`, `/about-3-1` (Move-In/Out), `/postconstruction-cleaning`, `/contact` | 200 OK |
| **`/appointments`** (the homepage "Book Now" target on the current site) | **404, broken on the live site** |

Decisions:
- **Book Now / Request a Quote** → the on-page quote form (`#contact`). The live site's own "Book" nav button also points to Contact.
- **Inner-page links** use the absolute live URLs (e.g. `https://www.pacbreezecleaning.com/about-3`) so they work both locally and after deployment. Once inner pages are rebuilt, switch them to root-relative paths. Keeping the same slugs means no redirects are required.
- The live inner pages' `<title>` tags are all "About 3 — Pacific Breeze Cleaning" (misconfigured). Fix when rebuilding those pages.
- No social-media links or privacy-policy page were found on the live site, so none are linked. Add them to the footer once they exist.

## Quote form: integration required

The site is static, so **the form does not deliver anything by itself and never claims to**.
- Validation is client-side and accessible (labels, `aria-invalid`, `aria-describedby`, focus on first error, `role="status"` live region, honeypot).
- Default behaviour (no endpoint): opens a pre-filled `mailto:admin@pacbreezecleaning.com` draft and tells the visitor they must press Send. Nothing is reported as sent.
- To connect a backend: set `data-endpoint` on `<form id="quoteForm">` to a URL that accepts a JSON `POST` (Formspree, Netlify Forms, Basin, a custom PHP/Node handler). The JS then submits with `fetch` and only shows the success message on an HTTP 2xx response. Fields: `name, email, phone, service, location, date, message`.
- Server-side validation, spam protection (CAPTCHA/rate limit) and the destination mailbox must be configured on the service side.

## Testimonials

`#testimonials` is in the markup but `hidden`, because no genuine, approved testimonials have been supplied. To publish: add approved quotes using the `<template id="testimonial-template">` structure inside `#testimonialTrack`, then remove the `hidden` attribute. Do not add ratings/stars or `aggregateRating` schema unless they are real and verifiable.

## Images

| File(s) | Source | Notes |
|---|---|---|
| `services/move-in-out-*`, `post-construction-*`, `about/about-cleaning-supplies-*`, `about/about-bedroom-*`, `gallery/gallery-kitchen*`, `gallery-living-room*`, `gallery-bathroom*`, `gallery-office*`, `gallery-office-team*` | **Client's existing website** (Squarespace CDN) | Reused as the client's own assets. |
| `services/commercial-cleaning-*`, `gallery-office-team-*` | Client's existing website | |
| `hero/hero-cleaner-kitchen-*`, `services/residential-cleaning-*`, `about/about-cleaner-portrait-*`, `gallery/gallery-coffee-wipe-*` | **Pexels** (photo IDs 8581039, 7641347, 6195130, 5591850), Pexels License (free commercial use, no attribution required) | Confirm licence terms on the Pexels pages before launch. |

**Please review before launch:**
1. Several of the client's existing images (kitchen, living room, bedroom, bathroom, supplies, post-construction) have a CGI/AI-rendered look. They were kept because they are the client's own and on-topic, but genuine photography of the team and finished jobs would be stronger. They are all swappable via `assets/images/` (keep file names or update `index.html`).
2. The stock photos show models, **not Pacific Breeze Cleaning staff**, and the page does not present them as such (neutral alt text; a note under the gallery states the images are illustrative). Replace the hero and About portrait with real team photos when available.
3. No before/after slider was built, because no genuine before/after photos exist.
4. The Open Graph image (`og-share.webp`) is WebP; some social scrapers prefer JPG/PNG. Export a 1200×630 JPG for best results.
5. The live site's `Aro Ha_0010 1.jpg` banner (a different Squarespace account) was deliberately **not** reused.

## SEO

- Title/description per the brief; one `<h1>`; semantic landmarks; canonical `https://www.pacbreezecleaning.com/`; Open Graph/Twitter tags.
- JSON-LD: `LocalBusiness` (name, phone, email, Berkeley CA 94710, area served, four services) and `FAQPage` (matches the visible FAQ). **No ratings, no street address, no geo coordinates, no price range** because none are verified.
- Redirects: none are needed if the inner pages keep their current slugs (`/about-3`, `/commercial-cleaning`, `/about-3-1`, `/postconstruction-cleaning`, `/services`, `/about`, `/contact`). If you rename them, add 301s from those paths. Optionally 301 `/appointments` → `/#contact`.

## Verification performed (Edge/Chromium only)

- Rendered and reviewed at 1440, 768 and 390 px (visually), plus a scripted check at 320, 375, 390, 430, 576, 768, 1024, 1280, 1440, 1920 px: **no horizontal overflow at any width, no broken images, Outfit loaded**.
- Interactions exercised: desktop dropdown, mobile offcanvas (+ dropdown inside it, anchor click closes menu then scrolls), FAQ accordion (one open at a time), header scroll state, Lenis wheel scrolling, anchor navigation, form validation (empty, invalid email, valid), mailto fallback. No JS errors.

**Not done / not measured:** Lighthouse and Core Web Vitals were not run (no Lighthouse tooling available here). Firefox/Safari were not tested. Run Lighthouse on the deployed build. Rough payload: ~250 KB JS (Bootstrap bundle + GSAP + ScrollTrigger + Lenis, all local), ~230 KB CSS (Bootstrap, unpurged) and 20–70 KB per image. A purged/custom Bootstrap build would reduce the CSS if needed.

## Pending items for the client

- Real testimonials (optional) · real team/job photography · social profile URLs · privacy policy page · a form service/endpoint · confirmation of whether to claim insurance/background-check/eco-friendly status (none are claimed currently).
