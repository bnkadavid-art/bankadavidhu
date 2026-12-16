import sharp from 'sharp';
import fs from 'fs';
const E = 'c:/Projects/Web/bankadavidhu/Github/bankadavidhu/ebook/Yumeiho kontra hagyomanyos masszazs';
const I = 'c:/Projects/Web/bankadavidhu/Github/bankadavidhu/public/img';
fs.mkdirSync(E + '/kepek', { recursive: true });
// [source, output, target aspect (w/h) or null, focus x 0..1, focus y 0..1, pre-trim rows]
const map = [
  [E + '/cover.jpeg', '01-cimlap.jpg', 210 / 297, 0.4, 1],
  [E + '/MEDITATION.jpeg', '02-meditacio.jpg'],
  [E + '/POSTURE DIAGRAM.jpeg', '03-testtartas.jpg'],
  [E + '/roots.jpeg', '04-gyokerek.jpg'],
  [I + '/hero.webp', '05-hatkezeles.jpg', 3 / 4, 0.45, 0.62],
  [I + '/vall-nyak.webp', '06-vall-nyak.jpg', 3 / 4, 0.5, 0.2],
  [I + '/kar-mobilizacio.webp', '07-kar-mobilizacio.jpg', 3 / 4, 0.5, 0.5],
  [E + '/SWEDISH MASSAGE.jpeg', '08-sved-masszazs.jpg', 16 / 10, 0.5, 0.35],
  [I + '/rolam.webp', '09-yumeiho-matracon.jpg', 16 / 10, 0.5, 0.45, [4, 646]],
  [E + '/ FIRST CONVERSATION.jpeg', '10-beszelgetes.jpg', 4 / 3, 0.5, 0.5],
  [I + '/hat.webp', '11-allapotfelmeres.jpg', 4 / 3, 0.5, 0.2],
  [E + '/MIRROR CHECK.jpeg', '12-tukorproba.jpg'],
  [E + '/closing_room.jpeg', '13-kezeloszoba.jpg', 3 / 1, 0.5, 0.62],
];
for (const [src, out, aspect, fx, fy, trim] of map) {
  let buf = fs.readFileSync(src);
  if (trim) { const m = await sharp(buf).metadata(); buf = await sharp(buf).extract({ left: 0, top: trim[0] + 2, width: m.width, height: trim[1] - trim[0] - 3 }).toBuffer(); }
  let p = sharp(buf);
  if (aspect) {
    const { width: w, height: h } = await sharp(buf).metadata();
    let cw = w, ch = Math.round(w / aspect);
    if (ch > h) { ch = h; cw = Math.round(h * aspect); }
    p = p.extract({ left: Math.round((w - cw) * fx), top: Math.round((h - ch) * fy), width: cw, height: ch });
  }
  const r = await p.jpeg({ quality: 84, mozjpeg: true }).toFile(E + '/kepek/' + out);
  console.log(out, r.width + 'x' + r.height, Math.round(r.size / 1024) + 'KB');
}
