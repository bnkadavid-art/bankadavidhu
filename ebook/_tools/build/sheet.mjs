import sharp from 'sharp'; import fs from 'fs';
const dir = process.argv[2], out = process.argv[3], from = +(process.argv[4]||1), to = +(process.argv[5]||99), cols = +(process.argv[6]||4);
const files = fs.readdirSync(dir).filter(f => /^p\d+\.png$/.test(f)).sort().slice(from-1, to);
const W = 420, H = Math.round(W * 297 / 210), g = 12;
const rows = Math.ceil(files.length / cols);
const comps = await Promise.all(files.map(async (f, i) => ({ input: await sharp(dir + '/' + f).resize(W, H).toBuffer(), left: g + (i % cols) * (W + g), top: g + Math.floor(i / cols) * (H + g) })));
await sharp({ create: { width: g + cols * (W + g), height: g + rows * (H + g), channels: 3, background: '#777' } }).composite(comps).png().toFile(out);
