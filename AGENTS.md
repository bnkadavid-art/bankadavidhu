# AGENTS.md

Static one-page website for **Banka Dávid — Masszázsterápia** (Yumeiho-based massage therapy, Budapest, Zugló).

## Layout

```
public/                 ← everything served to visitors (Wrangler assets directory)
├─ index.html           ← main site: HTML + inline CSS + JSON-LD
├─ masszazs-zuglo/      ← Google Ads landing page (noindex)
├─ adatkezeles/         ← privacy policy (DRAFT, noindex)
├─ aszf/                ← terms and conditions / ÁSZF (DRAFT, noindex)
├─ css/motion.css       ← shared CSS-only animations (linked from every page)
├─ css/consent.css      ← cookie consent banner styles (linked from every page)
├─ js/consent.js        ← cookie consent banner + Google Tag Manager (the only JavaScript)
├─ fonts/               ← self-hosted WOFF2 + fonts.css
├─ favicon.svg
├─ favicon.ico
└─ img/                 ← photos (WebP), logo, apple-touch-icon, og-image
ebook/                  ← newsletter lead-magnet e-books (not deployed)
├─ Yumeiho kontra hagyomanyos masszazs/   ← HTML → A4 PDF, own CLAUDE.md
├─ FASCIA-EBOOK-TERV.md                   ← plan + status of the 7-volume fascia series
├─ 01 … 07 <title>/                       ← fascia volumes (drafts), each with its own CLAUDE.md
└─ _tools/                                ← shared fascia toolchain: CSS, build, SVG, AI images (README.md)
wrangler.jsonc          ← Cloudflare Workers static-assets config (assets + routes)
CLAUDE.md, README.md    ← repo docs (not deployed)
```

Only files inside `public/` are deployed. Never put docs, config or secrets there.

## Stack

- Plain HTML and CSS in `public/index.html`. **No build step, no package.json, no Worker script.** The only JavaScript is `js/consent.js` (see "Analytics & consent"); the site must keep working fully without it.
- Fonts are **self-hosted** in `public/fonts/` (`fonts.css` + WOFF2). Every page links `fonts.css` and preloads the two `latin-400` files.
  - Faces: DM Sans 400/500/600 and Playfair Display 400, each in `latin` and `latin-ext`. `latin-ext` is required for Hungarian ő/ű. Bold `<strong>` renders with DM Sans 600.
  - **Never load Google Fonts or any other third-party resource.** The privacy policy states the site loads nothing from outside without consent. The only exception is Google Tag Manager, and only after the visitor accepts cookies.
  - To add a weight or style, copy the WOFF2 from a pinned `@fontsource/<family>` package (both subsets) and add `@font-face` blocks with the same `unicode-range` values. OFL license files sit next to the fonts.
- Images are WebP files in `public/img/`. Nothing is inlined as base64 (the original export did that and was 1.4 MB).

## Pages

Every page is a self-contained HTML file with its own inline CSS, copying the `:root` colors and base styles. The only shared CSS files are `fonts/fonts.css` and `css/motion.css`; any other shared style change must be made in each page.

- **`/`** (`public/index.html`): main site. Uses relative paths (`img/...`).
- **`/masszazs-zuglo/`**: Google Ads landing page for the keyword **"masszázs Zugló"**.
  - Its goal is a booking, mainly by phone: no nav menu, a call button in the hero, under each price, in "Ki vagyok?" and in the final section, plus a CSS-only sticky call bar at ≤800px. Each call button has a secondary "Online foglalás" button (Minup) next to it; the header and the sticky bar stay phone-only.
  - `noindex`, so it doesn't compete with the homepage. Uses root-absolute paths (`/img/...`) because it sits in a subfolder.
  - Ads **final URL** must include the trailing slash: `https://www.bankadavid.hu/masszazs-zuglo/` (without it Cloudflare answers with a 307 redirect first).
  - Google Ads healthcare policy: keep the soft wording (*segíthet, támogatja, oldja*). Never claim cures or guaranteed results, and keep the medical disclaimer in the FAQ.
  - Google Tag Manager runs here too, after consent (see "Analytics & consent"). Ads conversion tags would also need the `ad_*` consent signals granted, a banner text change and a privacy-policy update.
- **`/adatkezeles/`**: privacy policy. **DRAFT**, with `[...]` placeholders, a visible "TERVEZET" banner and `noindex`. Once reviewed, fill in the placeholders and remove both the banner and `noindex`. It states that cookies are used only with consent and only for Google Analytics; keep that true or update the text.
- **`/aszf/`**: terms and conditions (ÁSZF). **DRAFT**, with the same banner, `noindex` and `[...]` placeholders. Placeholders cover business details, VAT status, payment methods, the cancellation window and fee, minors, and the withdrawal-right section (45/2014 Korm. rendelet), which needs a lawyer. It repeats the **prices** and the contraindications from the FAQ, so keep them in sync with the main page.
- All four pages link to each other in the footer (Főoldal / ÁSZF / Adatkezelési tájékoztató).

## Content & language

- All visible text is **Hungarian** (`<html lang="hu">`). Keep new copy in Hungarian and match the existing tone (informal "te" form toward clients).
- Don't reword the client's copy or the testimonials unless asked. They are the client's own text.
- Contact details (address, phone, email, prices) appear in several places: the top bar, the booking section, the CTA `tel:` links and the JSON-LD block in `<head>` of `index.html`, **plus** the landing page, `/aszf/` (prices table, provider details) and `/adatkezeles/`. Update all of them together; `grep -r "18 000\|19 000\|136 5368\|bnka" public/` finds them.
- Social and map links: Facebook, Instagram and YouTube (`youtube.com/channel/UCJ8nyAFtWx4066i8Mqi8Eog`) are in every page footer, plus the `#kapcsolat` block and the JSON-LD `sameAs` on `/`. The Google Maps link is the short place link `https://maps.app.goo.gl/JvGfcpnZ1qeKUcAP6` (top bar and `#kapcsolat` on `/`, the landing page). The e-book's last page still has the older long Maps URL.
- Booking: phone (`tel:`) or online via Minup (`app.minup.io/book/banka-david-masszazs`, `target="_blank"`). On `/` Minup is the header "Időpontfoglalás" button, and every "Időpontot egyeztetek" CTA (hero, `#arak`, `#kapcsolat`) is an `.actions` pair: phone `.btn` + `.btn.btn-outline` "Online foglalás". The landing page does the same (see above).
- QR codes: `#kapcsolat` on `/` and the final section of the landing page show two QR codes (`.qr`): online booking (`img/qrcode-idopontfoglalo-480.png`, 480px; the 2295px original is not kept in the repo) and Google Maps (`img/qrcode-gmaps.png`). Each is also a link. They are hidden at ≤800px (nobody scans their own phone screen). If the booking or Maps URL changes, the QR images must be regenerated too.
- The **e-book** in `ebook/` repeats the prices and contact details too (closing section of its `.html` and `.md`). **Only touch the e-book (or any other document) when the owner explicitly asks**; when asked, update it, then rebuild its PDF: `grep -r "18 000\|19 000\|136 5368\|bnka" public/ ebook/` covers both. See `ebook/*/CLAUDE.md`.

## Analytics & consent

Google Tag Manager container **`GTM-T9HL8CG8`** (it holds the GA4 property) is loaded by `js/consent.js` on every page, **only after the visitor clicks "Elfogadom"** in the cookie banner. Before that, nothing is requested from Google.

- `js/consent.js` sets Google Consent Mode v2 defaults to `denied`. Accepting grants `analytics_storage` only; the `ad_*` signals stay denied.
- The choice is stored in `localStorage` (`consent-analytics`: `granted` / `denied`). The script also adds a "Süti-beállítások" link to the footer (`footer .legal` on `/`, `footer nav` elsewhere) that reopens the banner. Revoking deletes the `_ga*` cookies and reloads the page.
- Each page links `css/consent.css` and `<script src="js/consent.js" defer>` after `motion.css` (root-absolute on subpages). A new page needs both, or it would track without asking / show no banner.
- The banner sits at `z-index: 20`, above the phone call bar. Both buttons have equal weight (rejecting must be as easy as accepting).
- The privacy policy (`/adatkezeles/` §2 and §5) describes this. Update it if the container starts doing anything else (e.g. Ads conversion tracking, remarketing).
- Testing: run `wrangler dev`, then with puppeteer check that a fresh visit makes **no** requests to `google*` domains, that accepting loads `gtm.js` and sets `_ga`, and that revoking removes it. Test hits from localhost show up in GA.

## Page structure

Sections are numbered in their eyebrow labels and linked from the nav by id:

| # | id | Section |
|---|----|---------|
| – | (hero) | Hero |
| 01 | `rolam` | Rólam |
| 02 | `kezelesek` | Masszázsterápia |
| 03 | `yumeiho` | Yumeiho (+ `fascia` anchor) |
| 04 | `folyamat` | A kezelés menete |
| 05 | `arak` | Árak |
| 06 | `velemenyek` | Vélemények |
| 07 | `gyik` | GYIK (native `<details>`) |
| 08 | `kapcsolat` | Kapcsolat |

If you add or reorder a section, renumber the eyebrows and update the nav.

## CSS conventions

- Colors only through the `:root` variables: `--paper` `#ede8dd`, `--ink` `#24231f`, `--brown` `#655343`, `--olive` `#39382c`.
- CSS is grouped by section with `/* ---------- Section ---------- */` comments. Responsive rules are collected at the end (breakpoints **1000px**, **800px**, **480px**).
- `.eyebrow + h2` provides heading spacing. Don't add inline `style` attributes.

## Motion (`public/css/motion.css`)

The one shared stylesheet. It's CSS only and linked after each page's inline `<style>` (`css/motion.css` on `/`, `/css/motion.css` elsewhere). Every effect is an enhancement: without the file, without browser support, or under `prefers-reduced-motion: reduce`, everything is static and fully visible.

- **Hooks:**
  - `.intro`: hero text; its children fade up in sequence on load. The `h1` is skipped on purpose.
  - `.reveal`: fade up on scroll.
  - `.reveal-img`: clip-path "curtain" on scroll. Not `scale`, which would widen the page.
  - `.callbar--after-hero`: the phone call bar slides in after the first 280px of scroll. Main page only; the landing page bar is always visible.
- Also included: hover/focus effects (button lift, `.link` arrow, underline on header nav links), smooth FAQ open/close (`::details-content` + `interpolate-size`, Chromium only, others snap), and cross-page fades (`@view-transition`).
- **Never** hide the hero photo or the `h1` (LCP). Only animate `transform`, `opacity`, `clip-path`. Don't put `.reveal` on content near the very bottom of a page (the final booking section, footer): the scroll range might never complete there.
- Where motion is used: `/` everything; `/masszazs-zuglo/` intro + photo reveals + FAQ + hover only (keep the ads page fast and call-focused); `/aszf/` and `/adatkezeles/` only hover + page fade.
- The FAQ `+`/`−` icon is drawn in each page's CSS with `summary::before`/`::after` bars. `::before` (vertical) is rotated 90° when closed and 0° when open; motion.css only adds the transition.
- **Testing:** with puppeteer, check that every `.reveal`/`.reveal-img` ends at opacity 1 after `scrollIntoView`, that CLS is 0, and that with `emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])` nothing is hidden at load.

## Mobile (≤800px) rules

All pages were checked at 360/390px with phone emulation. Keep these when changing anything:

- **No horizontal page scroll.** Wide content (tables) either scrolls inside its own wrapper or stacks. `/adatkezeles/` stacks table rows below 480px using `td[data-label]`, so new cells need a `data-label`.
- **Tap targets ≥ ~44px tall.** Nav links, footer links, `.link`, and contact links outside running text get vertical padding. FAQ spacing is on `summary`, not `details`, so the whole row is tappable. Links inside sentences are exempt.
- **Text ≥ 11px.** Body text is 15px. Only the uppercase `.eyebrow` (11px) and `.brand small` (10px) go lower.
- **Main page header:** `.top` contact bar hidden (details are repeated in `#kapcsolat`). The "Időpontfoglalás" button (online booking, Minup) sits outside `<nav>`, next to the brand on the first row; the nav wraps below as one scrollable row with no visible scrollbar.
- **Sticky `.callbar`** (CSS-only, `position: fixed`, safe-area padding) on `/` and `/masszazs-zuglo/`. `body` gets `padding-bottom: 76px` so it never covers the footer.
- **Hero:** on `/` the photo comes first (`order: -1`, 4:3 crop). On the landing page the text and call button stay first. The "Rólam"/"Ki vagyok?" photo uses a 4:3 crop on phones (`object-position: 50% 30%`), which also hides the bars baked into the image.
- Every page sets `text-size-adjust: 100%` and has `:focus-visible` outlines for `a` and `summary`.
- **Checking on phones:** headless Chrome CLI can't go below ~500px on Windows. Use `puppeteer-core` (from a temp folder) with `setViewport({width: 390, isMobile: true, deviceScaleFactor: 2})` against `wrangler dev`.

## Images

Paths below are relative to `public/`, which is also how `index.html` references them.

- Naming: `img/<name>.webp` is the full-size file. Smaller variants are `img/<name>-<width>.webp` and are listed in `srcset` with a matching `sizes`.
- Every `<img>` has `width`/`height` (intrinsic size) and Hungarian `alt` text.
- Hero image: no lazy loading, `fetchpriority="high"`, and preloaded in `<head>`. Variants are 720/800/1086w; the 800w one is for 2× phones. Keep the preload's `imagesrcset`/`imagesizes` in sync with the `<img>` on both `/` and `/masszazs-zuglo/`.
- All other images: `loading="lazy" decoding="async"`.
- `img/og-image.jpg` (1200×630) is the social share image.
- Favicon: `favicon.svg` + `favicon.ico` (16/32/48) at the site root and `img/apple-touch-icon.png` (180). It's a paper-colored Playfair Display "B" on a `--brown` square; the letter is an SVG path, so it doesn't need the font. The thin-line logo was too faint at 16px, so it isn't used for icons.
- To convert new photos, `sharp` (Node) works well, e.g. WebP quality ~78. Don't add it as a project dependency; run it from a temp folder.

## SEO

- Main URL is **`https://www.bankadavid.hu/`**. The canonical URL, Open Graph tags and JSON-LD all use it, and any new absolute URL (e.g. `og:image`) must too. Never use the bare `bankadavid.hu` in links; it only exists to redirect.

## Deployment (Cloudflare Workers, static assets)

`wrangler.jsonc` serves `./public` as static assets, with no Worker script (`main` is intentionally absent).

**bankadavid.hu → www redirect** is a **Cloudflare Redirect Rule** on the `bankadavid.hu` zone, set up in the dashboard (Rules → Redirect Rules), **not** in this repo, so `wrangler deploy` doesn't touch it. The rule: hostname equals `bankadavid.hu` → dynamic 301 to `concat("https://www.bankadavid.hu", http.request.uri.path)`, preserving the query string. Redirect Rules run before the Worker. The bare domain stays in `routes` only so it gets a proxied DNS record for the rule to act on.

- Wrangler is installed **globally** (not a project dependency), under Node 22 managed by **fnm**. If `wrangler` isn't found, check `fnm current` or use `npx wrangler`.
- `public/.assetsignore` keeps `.wrangler/` from being published. Wrangler drops its cache in the current folder, so running it from `public/` once leaked `.wrangler/cache/wrangler-account.json` to the live site.
- Commands, run from the repo root:
  - `wrangler whoami`: check the logged-in Cloudflare account
  - `wrangler deploy --dry-run`: check what would be uploaded
  - `wrangler deploy`: publish to `https://bankadavidhu.<subdomain>.workers.dev`
- Deploying is outward-facing. Only deploy when the user asks.
- Custom domains: `www.bankadavid.hu` (main) and `bankadavid.hu` (redirect only) are set as `routes` with `custom_domain: true` in `wrangler.jsonc`, and `wrangler deploy` creates them. The `bankadavid.hu` zone must be in the same Cloudflare account, and neither hostname may have an existing DNS record (A/AAAA/CNAME). `"workers_dev": true` keeps the `workers.dev` URL alive for testing.
- The redirect can't be tested locally (`wrangler dev` doesn't run zone rules). Check it after deploy: `curl -sI https://bankadavid.hu/x?y=1` should return `301` with `location: https://www.bankadavid.hu/x?y=1`.
- `.wrangler/` (Wrangler's local cache) and `.dev.vars*` / `.env*` (local secrets) are git-ignored. Never commit them.

## Open items (check with the owner)

- Email `bnka.david@gmail.com` may be a typo.
- The third testimonial ends with "...." (looks truncated).
- `img/rolam.webp` has black bars baked into the top and bottom of the photo.
- Privacy policy draft: fill in the controller details, retention periods and how health info is recorded, then have it reviewed.
- ÁSZF draft: fill in the placeholders, verify the Budapesti Békéltető Testület contact details, and have a lawyer finalize the withdrawal-right section.
- Minup online booking in both drafts: fill in Minup's operator (company name, seat), whether bookings confirm automatically (when the contract is formed, ÁSZF §4), whether reminders are sent, and whether guests can cancel via a link in the confirmation (ÁSZF §6).

## Verifying changes

Open `public/index.html` directly in a browser (no server needed), or take headless screenshots:

```sh
chrome --headless=new --window-size=1440,4200 --screenshot=out.png file:///<repo>/public/index.html
```

Check desktop and narrow (≤480px) widths. The headless Chrome command above can't go narrower than ~500px on Windows; for real phone widths use puppeteer (see "Mobile rules"), DevTools device mode, or a real phone.

`wrangler dev` also serves `public/` locally the same way it's served in production.
