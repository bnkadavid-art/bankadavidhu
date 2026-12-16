import sharp from 'sharp';
const E = 'c:/Projects/Web/bankadavidhu/Github/bankadavidhu/ebook/Yumeiho kontra hagyomanyos masszazs';
const src = await sharp(E + '/cover.jpeg').metadata();
const W = Math.round(src.height * 210 / 297), H = src.height;
const base = await sharp(E + '/cover.jpeg').extract({ left: Math.round((src.width - W) * 0.4), top: 0, width: W, height: H }).toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#F8F6F2" stop-opacity="0.97"/><stop offset="0.30" stop-color="#F8F6F2" stop-opacity="0.93"/>
<stop offset="0.46" stop-color="#F8F6F2" stop-opacity="0.55"/><stop offset="0.60" stop-color="#F8F6F2" stop-opacity="0"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/></svg>`;
await sharp(base).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 86, mozjpeg: true }).toFile(E + '/kepek/01-cimlap.jpg');
// 2:1 crops for the comparison pair, 4:1 for the closing room
const crop = async (src, out, aspect, fy) => { const m = await sharp(src).metadata(); const h = Math.round(m.width / aspect); await sharp(src).extract({ left: 0, top: Math.round((m.height - h) * fy), width: m.width, height: h }).jpeg({ quality: 84, mozjpeg: true }).toFile(E + '/kepek/' + out); console.log(out, m.width + 'x' + h); };
await crop(E + '/SWEDISH MASSAGE.jpeg', '08-sved-masszazs.jpg', 2, 0.4);
const r = await sharp('c:/Projects/Web/bankadavidhu/Github/bankadavidhu/public/img/rolam.webp').extract({ left: 0, top: 6, width: 612, height: 639 }).toBuffer();
await crop(r, '09-yumeiho-matracon.jpg', 2, 0.5);
await crop(E + '/closing_room.jpeg', '13-kezeloszoba.jpg', 4, 0.62);
