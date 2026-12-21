// Prepares one volume's images from its kepek.json:
//   node kepek.mjs "<repo>/ebook/01 Mi az a fascia"
// kepek.json: [{ "src": "_generalt/02-pulover-v1.jpg", "out": "02-pulover.jpg", "aspect": "3:2", "fx": 0.5, "fy": 0.5 }, ...]
// - aspect: "3:2", "2:1", ... crops to that ratio around (fx, fy); omitted = copy as-is.
// - "cover": true builds the A4 cover: paper-coloured top for the title, the square photo
//   at the bottom, with the fade baked in (no CSS overlay, see the first volume's Gotchas).
// Crops are done here, never in CSS: CSS cropping makes Chromium re-encode JPEGs losslessly.
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const dir = path.resolve(process.argv[2]);
const list = JSON.parse(fs.readFileSync(path.join(dir, 'kepek.json'), 'utf8'));
fs.mkdirSync(path.join(dir, 'kepek'), { recursive: true });
const BG = '#F8F6F2';

for (const im of list) {
  const src = path.join(dir, im.src);
  const out = path.join(dir, 'kepek', im.out);
  if (im.cover) {
    const W = 1240, H = 1754, P = W, top = H - P;
    const photo = await sharp(src).resize(P, P, { fit: 'cover' }).toBuffer();
    const fade = Math.round(P * (im.fade ?? 0.38));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${BG}" stop-opacity="1"/><stop offset="0.45" stop-color="${BG}" stop-opacity="0.78"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></linearGradient></defs>
<rect x="0" y="${top}" width="${W}" height="${fade}" fill="url(#g)"/></svg>`;
    const r = await sharp({ create: { width: W, height: H, channels: 3, background: BG } })
      .composite([{ input: photo, left: 0, top }, { input: Buffer.from(svg), left: 0, top: 0 }])
      .jpeg({ quality: 86, mozjpeg: true }).toFile(out);
    log(im.out, r);
    continue;
  }
  if (!im.aspect) { fs.copyFileSync(src, out); console.log(im.out, 'copied'); continue; }
  const [a, b] = im.aspect.split(':').map(Number);
  const aspect = a / b;
  const { width: w, height: h } = await sharp(src).metadata();
  let cw = w, ch = Math.round(w / aspect);
  if (ch > h) { ch = h; cw = Math.round(h * aspect); }
  const fx = im.fx ?? 0.5, fy = im.fy ?? 0.5;
  const r = await sharp(src).extract({ left: Math.round((w - cw) * fx), top: Math.round((h - ch) * fy), width: cw, height: ch })
    .jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  log(im.out, r);
}

function log(name, r) { console.log(name, `${r.width}x${r.height}`, Math.round(r.size / 1024) + 'KB'); }
