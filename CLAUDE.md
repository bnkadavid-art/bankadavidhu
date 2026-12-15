# CLAUDE.md

Static one-page website for **Banka Dávid — Masszázsterápia** (Yumeiho-based massage therapy, Budapest, Zugló).

## Layout

```
public/                 ← everything served to visitors (Wrangler assets directory)
├─ index.html           ← the whole site: HTML + inline CSS + JSON-LD
├─ favicon.svg
├─ favicon.ico
└─ img/                 ← photos (WebP), logo, apple-touch-icon, og-image
wrangler.jsonc          ← Cloudflare Workers static-assets config
CLAUDE.md, README.md    ← repo docs (not deployed)
```

Only files inside `public/` are deployed. Never put docs, config or secrets there.

## Stack

- Plain HTML and CSS in `public/index.html`. **No JavaScript, no build step, no package.json.**
- Fonts: Google Fonts (DM Sans, Playfair Display), loaded with `<link>` in `<head>`, not `@import`.
- Images are WebP files in `public/img/`. Nothing is inlined as base64 (the original export did that and was 1.4 MB).

## Content & language

- All visible text is **Hungarian** (`<html lang="hu">`). Keep new copy in Hungarian and match the existing tone (informal "te" form toward clients).
- Don't reword the client's copy or the testimonials unless asked. They are the client's own text.
- Contact details (address, phone, email, prices) appear in several places: top bar, booking section, CTA `tel:` links **and** the JSON-LD block in `<head>`. Update all of them together.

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

## Images

Paths below are relative to `public/`, which is also how `index.html` references them.

- Naming: `img/<name>.webp` is the full-size file. Smaller variants are `img/<name>-<width>.webp` and are listed in `srcset` with a matching `sizes`.
- Every `<img>` has `width`/`height` (intrinsic size) and Hungarian `alt` text.
- Hero image: no lazy loading, `fetchpriority="high"`, and preloaded in `<head>`. Keep the preload's `imagesrcset`/`imagesizes` in sync with the `<img>`.
- All other images: `loading="lazy" decoding="async"`.
- `img/og-image.jpg` (1200×630) is the social share image.
- Favicon: `favicon.svg` + `favicon.ico` (16/32/48) at the site root and `img/apple-touch-icon.png` (180). It's a paper-colored Playfair Display "B" on a `--brown` square; the letter is an SVG path, so it doesn't need the font. The thin-line logo was too faint at 16px, so it isn't used for icons.
- To convert new photos, `sharp` (Node) works well, e.g. WebP quality ~78. Don't add it as a project dependency; run it from a temp folder.

## SEO

- Canonical URL, Open Graph tags and JSON-LD all assume the domain **`https://bankadavid.hu/`**, which is not yet confirmed. Change every occurrence together if the domain differs.

## Deployment (Cloudflare Workers, static assets)

`wrangler.jsonc` serves `./public` as static assets, with no Worker script (`main` is intentionally absent).

- Wrangler is installed **globally** (not a project dependency), under Node 22 managed by **fnm**. If `wrangler` isn't found, check `fnm current` or use `npx wrangler`.
- Commands, run from the repo root:
  - `wrangler whoami`: check the logged-in Cloudflare account
  - `wrangler deploy --dry-run`: check what would be uploaded
  - `wrangler deploy`: publish to `https://bankadavidhu.<subdomain>.workers.dev`
- Deploying is outward-facing. Only deploy when the user asks.
- Custom domain: not configured yet. To add it, put `"routes": [{ "pattern": "bankadavid.hu", "custom_domain": true }]` (plus a `www.` entry if wanted) in `wrangler.jsonc`. The zone must be in the same Cloudflare account, and the hostname must not have an existing CNAME. Adding `routes` turns off `workers.dev` unless `"workers_dev": true` is set.
- `.wrangler/` (Wrangler's local cache) and `.dev.vars*` / `.env*` (local secrets) are git-ignored. Never commit them.

## Open items (check with the owner)

- Email `bnka.david@gmail.com` may be a typo.
- The third testimonial ends with "...." (looks truncated).
- `img/rolam.webp` has black bars baked into the top and bottom of the photo.
- Confirm the production domain (see SEO).

## Verifying changes

Open `public/index.html` directly in a browser (no server needed), or take headless screenshots:

```sh
chrome --headless=new --window-size=1440,4200 --screenshot=out.png file:///<repo>/public/index.html
```

Check desktop and narrow (≤480px) widths. On Windows, headless Chrome may not go narrower than ~500px, so phone-width screenshots can look clipped. Confirm on a real phone or in DevTools device mode.

`wrangler dev` also serves `public/` locally the same way it's served in production.
