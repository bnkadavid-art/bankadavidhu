// Builds one e-book volume: <slug>.html -> <slug>-banka-david.pdf + <slug>.md
//   node build.mjs "<repo>/ebook/01 Mi az a fascia"
// - <img src="abrak/*.svg"> is inlined before printing, so text inside the SVGs uses the
//   page's web fonts (Inter / Lora) and stays vector.
// - The .md is generated from the same DOM, so HTML and MD never drift apart.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const dir = path.resolve(process.argv[2] ?? fail('usage: node build.mjs <volume dir>'));
const html = fs.readdirSync(dir).find(f => f.endsWith('.html') && !f.endsWith('.print.html')) ?? fail('no .html in ' + dir);
const slug = html.replace(/\.html$/, '');
const tmp = path.join(dir, slug + '.print.html');

let src = fs.readFileSync(path.join(dir, html), 'utf8');
src = src.replace(/<img\b([^>]*?)\bsrc="(abrak\/[^"]+\.svg)"([^>]*)>/g, (m, a, file, b) => {
  const alt = (a + b).match(/\balt="([^"]*)"/)?.[1] ?? '';
  const svg = fs.readFileSync(path.join(dir, file), 'utf8').replace(/<\?xml[^>]*>\s*/, '');
  return svg.replace('<svg', `<svg role="img" aria-label="${alt}"`);
});
fs.writeFileSync(tmp, src);

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight} ${f.style}`).filter((v, i, a) => a.indexOf(v) === i));
  console.log('fonts:', fonts.join(', '));
  const broken = await page.evaluate(() => [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')));
  if (broken.length) console.warn('BROKEN IMAGES:', broken.join(', '));

  const md = await page.evaluate(toMarkdown);
  fs.writeFileSync(path.join(dir, slug + '.md'), md);

  const out = path.join(dir, slug + '-banka-david.pdf');
  await page.pdf({ path: out, printBackground: true, preferCSSPageSize: true });
  console.log('pdf', path.basename(out), Math.round(fs.statSync(out).size / 1024) + 'KB');
} finally {
  await browser.close();
  fs.rmSync(tmp, { force: true });
}

function fail(m) { console.error(m); process.exit(1); }

// Runs in the page. Converts the e-book DOM (a small, known set of elements) to Markdown.
function toMarkdown() {
  const out = [];
  const inline = n => {
    if (n.nodeType === 3) return n.textContent.replace(/\s+/g, ' ');
    if (n.nodeType !== 1) return '';
    const t = [...n.childNodes].map(inline).join('');
    switch (n.tagName) {
      case 'STRONG': case 'B': return t.trim() ? `**${t.trim()}**` : '';
      case 'EM': case 'I': return t.trim() ? `*${t.trim()}*` : '';
      case 'A': return `[${t.trim()}](${n.getAttribute('href')})`;
      case 'BR': return '  \n';
      case 'SMALL': return ' — ' + t.trim();
      case 'svg': return '';
      default: return t;
    }
  };
  const text = n => inline(n).replace(/ *\n */g, '\n').replace(/[ \t]+/g, ' ').trim();
  const push = s => { if (s && s.trim()) out.push(s); };
  const list = (el, ordered) => [...el.children].map((li, i) => (ordered ? `${i + 1}. ` : '- ') + text(li)).join('\n');

  const block = el => {
    const cls = el.classList;
    if (cls.contains('legend') || cls.contains('pict') || cls.contains('myth-icon') || el.tagName === 'svg') return;
    switch (el.tagName) {
      case 'H1': return push('# ' + text(el));
      case 'H2': return push('## ' + text(el));
      case 'H3': return push('### ' + text(el));
      case 'P':
        if (cls.contains('kicker')) return push('*' + text(el) + '*');
        if (cls.contains('subtitle')) return push('*' + text(el) + '*');
        if (cls.contains('label')) return push('**' + text(el) + '**');
        if (cls.contains('myth-q')) return push('> ' + text(el));
        return push(text(el));
      case 'UL': return push(list(el, false));
      case 'OL':
        if (el.closest('.toc')) return push([...el.children].map(li => `- ${text(li.querySelector('.n'))} ${text(li.querySelector('.t'))}`.replace('- — ', '- ')).join('\n'));
        return push(list(el, true));
      case 'FIGURE': {
        const img = el.querySelector('img');
        const svg = el.querySelector('svg');
        const cap = el.querySelector('figcaption');
        if (img) push(`![${img.getAttribute('alt') ?? ''}](${img.getAttribute('src')})`);
        else if (svg) push(`*[Ábra: ${svg.getAttribute('aria-label') ?? ''}]*`);
        if (cap) push('*' + text(cap) + '*');
        return;
      }
      case 'TABLE': {
        const rows = [...el.querySelectorAll('tr')].map(tr => '| ' + [...tr.children].map(c => text(c).replace(/\|/g, '\\|')).join(' | ') + ' |');
        const n = el.querySelector('tr').children.length;
        rows.splice(1, 0, '|' + ' --- |'.repeat(n));
        return push(rows.join('\n'));
      }
      case 'DL': {
        const dts = [...el.querySelectorAll('dt')];
        return push(dts.map(dt => `- **${text(dt)}:** ${text(dt.nextElementSibling)}`).join('\n'));
      }
      case 'IMG': return;
      case 'SPAN':
        if (cls.contains('author')) return push(text(el));
        return push(text(el));
    }
    if (cls.contains('eyebrow')) return push('---\n\n*' + text(el) + '*');
    if (cls.contains('box-title') || cls.contains('dur') || cls.contains('title')) return push('**' + text(el) + '**');
    if (cls.contains('amt')) return push(text(el));
    if (cls.contains('box') || cls.contains('toc-note')) {
      const start = out.length;
      [...el.children].forEach(block);
      // One blockquote per box: quote every line, join the box's blocks with a ">" spacer line.
      const quoted = out.splice(start).map(b => b.split('\n').map(l => '> ' + l).join('\n'));
      out.push(quoted.join('\n>\n'));
      return;
    }
    [...el.children].forEach(block);
  };
  [...document.body.children].forEach(block);
  return out.join('\n\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
