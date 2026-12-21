import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
const src = process.argv[2], dir = process.argv[3], scale = +(process.argv[4] || 1);
fs.mkdirSync(dir, { recursive: true });
const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(src)) }).promise;
console.log('pages', doc.numPages);
for (let i = 1; i <= doc.numPages; i++) {
  const p = await doc.getPage(i);
  const vp = p.getViewport({ scale });
  const c = createCanvas(vp.width, vp.height);
  await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  fs.writeFileSync(`${dir}/p${String(i).padStart(2, '0')}.png`, c.toBuffer('image/png'));
  const links = (await p.getAnnotations()).filter(a => a.subtype === 'Link').map(a => a.url).filter(Boolean);
  if (links.length) console.log('page', i, 'links', links.join(' '));
}
