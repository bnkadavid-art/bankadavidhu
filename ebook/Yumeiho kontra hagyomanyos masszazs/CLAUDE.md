# CLAUDE.md — e-book: "Yumeiho kontra hagyományos masszázs"

A free e-book (lead magnet) for newsletter subscribers of **Banka Dávid — Masszázsterápia | Zugló**. It is a 16-page A4 PDF in Hungarian.

This folder is **not deployed**: it sits outside `public/`. The site rules in the root `CLAUDE.md` (no third-party resources, etc.) don't apply here. For example, Google Fonts is allowed because the fonts get embedded in the PDF.

## Files

| File | Role |
|---|---|
| `yumeiho-utmutato-banka-david.pdf` | **Deliverable.** Generated, never edit it by hand. |
| `yumeiho-utmutato.html` | **Layout source.** The PDF is built from this file, with HTML + inline CSS. |
| `yumeiho-utmutato.md` | Plain-text/Markdown version of the same content, for reuse (newsletter, blog, editing). |
| `kepek/` | The processed images the HTML uses (`NN-name.jpg`, cropped to their final aspect ratio). |
| `_build/` | Node scripts and a `README.md` with the exact rebuild commands. |
| `cover.jpeg`, `MEDITATION.jpeg`, … (root) | Original Gemini-generated images. These are source files: don't edit or delete them. |

The text was first drafted in a Claude Doc: https://claude.ai/artifact/45DuYaaJWK565HtUiDPnFx. The HTML and MD files here are now the source of truth.

**Any text change must be made in both `yumeiho-utmutato.html` and `yumeiho-utmutato.md`**, then rebuild the PDF.

## Content rules

- Hungarian, informal "te" form, calm and friendly tone. Written in first person as Banka Dávid.
- Healthcare wording stays soft (*segíthet, támogatja*). Never promise a cure and never diagnose. Keep every "a masszázs nem helyettesíti az orvosi kivizsgálást" statement and the safety section in chapter 4.
- The Shaolin origin and the "~100 fogás" are hedged on purpose (*a hagyomány szerint*, *nagyjából*), because they weren't verified against a source. Keep them hedged.
- **Prices and contact details are duplicated from the website**: 60 perc – 19 000 Ft, 90 perc – 25 000 Ft, 1141 Budapest, Szugló utca 125 D, +36 30 136 5368, `bnka.david@gmail.com`. If they change on the site, update the closing section here (HTML + MD) and rebuild.
- The email `bnka.david@gmail.com` may be a typo (an open item in the root `CLAUDE.md`). Confirm it with the owner before distributing.

## Structure

Cover → Tartalom → Bevezető → 01–03 → Összehasonlítás (table) → 04–05 → Meghívás (prices + contact).

- Every main section is a `<section class="chapter">`, which starts a new page.
- Each chapter ends with a `.box` titled "Röviden, amit érdemes megjegyezni" (2–3 points).
- If you add or reorder a chapter, update the eyebrow numbers and the TOC list.

## Layout spec (from the owner's typesetting brief)

- **Page:** A4 portrait, 20 mm margins. The cover has 0 margin and no footer (`@page :first`).
- **Colors:**

  | Use | Color |
  |---|---|
  | Background | `#F8F6F2` |
  | Body text | `#242422` |
  | Key-points box | `#EDE8DF` (8 px radius, 14 px padding) |
  | Numbers and thin rules | `#6E5D4F` |

  `print-color-adjust: exact` is set.
- **Fonts:** Lora (headings), Inter (text, tables). Body text is 10.5 pt, line-height 1.5, `text-align: left`.
- **Footer:** "Banka Dávid — Masszázsterápia | Zugló" on the left, `X / Y` on the right. It uses CSS `@page` margin boxes, which need Chromium 131 or newer.
- **Break control:**
  - `break-before: page` on each chapter.
  - `break-after: avoid` on headings.
  - `break-inside: avoid` on boxes, figures, the table and the price cards.
- **Images:** `figure` + `figcaption`. Size modifiers are `.small`, `.medium` and `.narrow`, plus the `.fig-grid.two` and `.fig-grid.three` grids.
- **Links on the closing page:** `tel:+36301365368`, `mailto:bnka.david@gmail.com`, and a Google Maps link for the address.

## Gotchas (learned the hard way)

- **No `object-fit` / `object-position` / `aspect-ratio` cropping in CSS.** When Chromium crops an image it re-encodes the JPEG as lossless Flate, which made the PDF 7.4 MB instead of 1.9 MB. Crop in `_build/prep.mjs` (or `cover.mjs`) to the final aspect ratio, and let the HTML show the image at `width: 100%`.
- **No translucent CSS overlays on photos.** The cover's CSS gradient became a PDF soft mask that some viewers painted opaque, hiding the cover photo. The fade behind the title is baked into `kepek/01-cimlap.jpg` by `cover.mjs`.
- **Don't apply generic `img` rules inside `.cover`.** The monogram is an `img` too. The background photo uses `.cover .bg`.
- `nowrap` on the contact `dd` keeps the address on one line, and as a single link annotation.
- Watch for pages that hold only a leftover box or block. Fix them by shrinking image crops or spacing, not by dropping content. Half-empty pages at chapter ends are expected (4, 8, 10).

## Rebuild & verify

See `_build/README.md`. In short, from a temp folder with `playwright`, `sharp`, `pdfjs-dist` and `@napi-rs/canvas` installed:

1. `node prep.mjs`, then `node cover.mjs`. Only needed when the images change.
2. `node build.mjs`. This writes the PDF and logs which fonts loaded (expect Inter 400/500/600 and Lora 400/400i/500).
3. `node render.mjs <pdf> ./render 1.3`, then `node sheet.mjs ./render sheet.png 1 8 4` (and `9 16`). Look at every page:
   - no stray single-block pages,
   - nothing overflowing the margins,
   - accents (ő, ű) correct,
   - footer present except on the cover,
   - links listed for the last page.

Don't add these tools as project dependencies: the repo has no `package.json` by design.

## Images

| `kepek/` file | Source | Used in |
|---|---|---|
| 01-cimlap | `cover.jpeg` (Gemini) + baked fade, A4 ratio | Cover |
| 02-meditacio | `MEDITATION.jpeg` (Gemini) | Bevezető |
| 03-testtartas | `POSTURE DIAGRAM.jpeg` (Gemini) | 01 |
| 04-gyokerek | `roots.jpeg` (Gemini) | 02 |
| 05-hatkezeles | `public/img/hero.webp` | 03 |
| 06-vall-nyak | `public/img/vall-nyak.webp`, 3:4 | 03 |
| 07-kar-mobilizacio | `public/img/kar-mobilizacio.webp`, 3:4 | 03 |
| 08-sved-masszazs | `SWEDISH MASSAGE.jpeg` (Gemini), 2:1 | Összehasonlítás |
| 09-yumeiho-matracon | `public/img/rolam.webp`, black bars trimmed, 2:1 | Összehasonlítás |
| 10-beszelgetes | `FIRST CONVERSATION.jpeg` (Gemini), 4:3 | 04 |
| 11-allapotfelmeres | `public/img/hat.webp`, 4:3 | 04 |
| 12-tukorproba | `MIRROR CHECK.jpeg` (Gemini) | 05 |
| 13-kezeloszoba | `closing_room.jpeg` (Gemini), 4:1 | Meghívás |
| 00-monogram.webp | `public/img/logo.webp` | Cover |

Generated images must not show the therapist's face, so the person stays consistent across images. Real portraits of Dávid should be real photos.
