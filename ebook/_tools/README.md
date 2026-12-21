# Fascia e-book series: shared toolchain

Everything the seven fascia volumes (`ebook/01 …` to `ebook/07 …`) share. The first e-book (`Yumeiho kontra hagyomanyos masszazs/`) predates this and keeps its own `_build/`.

| Path | Role |
|---|---|
| `sablon/ebook.css` | The one print stylesheet. Every volume's HTML links `../_tools/sablon/ebook.css`. A layout change here affects all seven volumes: rebuild and recheck them all. |
| `cf-image.mjs` | Generates AI images with Cloudflare Workers AI (`CF_ACCOUNT_ID`, `CF_AI_TOKEN` env vars). |
| `promptok/0N-*.json` | Prompts per volume, with a shared `style` line (includes "no tattoos, no jewelry"). |
| `build/kepek.mjs` | Crops a volume's picks from `_generalt/` into `kepek/`, driven by the volume's `kepek.json`. Builds the A4 cover (photo at the bottom, fade baked in). |
| `build/abrak.mjs` | Draws **every** SVG diagram of the series (body maps, fascia net, chains, pictograms, icons) into each volume's `abrak/`. Never hand-edit the SVGs; change this script and rerun. |
| `build/build.mjs` | `<slug>.html` → `<slug>-banka-david.pdf` **and** `<slug>.md`. |
| `build/render.mjs`, `build/sheet.mjs` | Render PDF pages to PNG and tile them into an overview sheet for checking. |

## Rebuild

The scripts are not project dependencies (the repo has no `package.json` by design). Run them from a temp folder:

```sh
mkdir /tmp/ebook-build && cd /tmp/ebook-build
npm init -y && npm i playwright@1.49.1 sharp@0.33.5 pdfjs-dist@4.10.38 @napi-rs/canvas@0.1.65
npx playwright install chromium
cp "<repo>/ebook/_tools/build/"*.mjs .

E="<repo>/ebook"
node abrak.mjs "$E"                        # all SVG diagrams, all volumes
node kepek.mjs "$E/01 Mi az a fascia"      # only when a volume's image picks change
node build.mjs "$E/01 Mi az a fascia"      # PDF + MD; logs fonts and any broken image
node render.mjs "$E/01 Mi az a fascia/mi-az-a-fascia-banka-david.pdf" ./r 1
node sheet.mjs ./r sheet.png 1 16 8        # look at every page
```

## Rules

- **Edit only the `.html`.** The `.md` is generated from the same DOM by `build.mjs`, so the two never drift apart. Rebuild after every text change.
- **SVGs are inlined at build time** (`<img src="abrak/x.svg">` is replaced by the file's markup), so text inside them uses Inter/Lora. Keep their `alt` text: it becomes the SVG's `aria-label` and the `[Ábra: …]` line in the `.md`.
- **No orphan pages.** A chapter must not end with a page that holds only its "Röviden" box or the series teaser. Fix it by shrinking a figure (`narrow` / `small` / `medium`) or tightening the text, never by dropping the box or the safety content. Half-empty pages at chapter ends are fine.
- **No CSS cropping, no translucent overlays on photos** (see the first volume's Gotchas): crop in `kepek.json`, bake fades into the JPEG.
- **Prices and contact details** are repeated in every volume's closing page. They must match the website (`grep -r "19 000\|136 5368\|bnka" public/ ebook/`).

## Image generation (`cf-image.mjs`)

```sh
cd ebook/_tools
node cf-image.mjs --batch promptok/03-fascia-terkep.json --outdir "../03 Fascia-terkep/_generalt" --count 2
node cf-image.mjs --batch … --only 02-nyak --count 2 --force   # redo one image
```

- `flux-1-schnell` rejects a `seed` parameter, so variants are random and the `.json` next to each image records `seed: null` (the prompt is still kept).
- Cloudflare's NSFW filter blocks prompts with words like "bare back" or "lying on their back", and it is not deterministic. A failed image is logged as `HIBA` and the batch continues; reword the prompt and rerun.
- Review every variant before picking it: no text or watermark (a crop may remove a small one), no tattoos, rings or jewelry, no visible therapist face, and **the therapist is always a man**.
