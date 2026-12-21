#!/usr/bin/env node
// Képgenerálás Cloudflare Workers AI-jal az e-könyvekhez.
//
// Környezeti változók (soha ne kerüljenek a repóba):
//   CF_ACCOUNT_ID  – Cloudflare Account ID
//   CF_AI_TOKEN    – API token "Workers AI: Read + Edit" jogosultsággal
//
// Egy kép:
//   node cf-image.mjs --prompt "..." --out ./kep.jpg [--seed 42] [--count 3]
// Kötegelve (promptok/*.json):
//   node cf-image.mjs --batch promptok/01-mi-az-a-fascia.json --outdir "../01 Mi az a fascia/_generalt" [--count 3] [--only 01-cimlap,03-halo]
//
// Opciók:
//   --model   alapértelmezés: @cf/black-forest-labs/flux-1-schnell
//   --steps   1–8 (flux-1-schnell), alapértelmezés: 8
//   --width / --height  csak méretet támogató modellnél (a flux-1-schnell nem ilyen)
//   --count   ennyi változat promptonként (eltérő seed), alapértelmezés: 1
//   --force   meglévő fájlok felülírása (enélkül kihagyja őket, hogy ne fizess kétszer)
//   --dry     csak kiírja, mit generálna
//
// Minden generált kép mellé kerül egy .json (prompt, seed, modell), hogy reprodukálható legyen.
// Csak Node 22 kell, külső csomag nem.

import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const args = parseArgs(process.argv.slice(2));
const MODEL = args.model ?? '@cf/black-forest-labs/flux-1-schnell';
const STEPS = Number(args.steps ?? 8);
const COUNT = Number(args.count ?? 1);
// A flux-1-schnell nem fogad seedet (HTTP 400); ott minden hívás véletlen változat, a .json-ba seed: null kerül.
const NO_SEED = new Set(['@cf/black-forest-labs/flux-1-schnell']);
const SEND_SEED = !NO_SEED.has(MODEL);

const { CF_ACCOUNT_ID, CF_AI_TOKEN } = process.env;
if (!args.dry && (!CF_ACCOUNT_ID || !CF_AI_TOKEN)) {
  fail('Hiányzik a CF_ACCOUNT_ID vagy a CF_AI_TOKEN környezeti változó. (setx után indítsd újra a terminált / Claude Code-ot.)');
}

const jobs = [];
if (args.batch) {
  const spec = JSON.parse(await readFile(args.batch, 'utf8'));
  const outdir = args.outdir ?? fail('--batch mellé kell --outdir');
  const only = args.only ? new Set(String(args.only).split(',')) : null;
  for (const img of spec.images) {
    if (only && !only.has(img.name)) continue;
    if (img.type && img.type !== 'ai') continue; // svg / foto: nem generáljuk
    const prompt = [img.prompt, spec.style].filter(Boolean).join(', ');
    for (let i = 1; i <= COUNT; i++) {
      const suffix = COUNT > 1 ? `-v${i}` : '';
      jobs.push({ prompt, out: join(outdir, `${img.name}${suffix}.jpg`), seed: seedFor(img.name, i) });
    }
  }
} else if (args.prompt) {
  const out = args.out ?? fail('--prompt mellé kell --out');
  for (let i = 1; i <= COUNT; i++) {
    const o = COUNT > 1 ? out.replace(/(\.\w+)?$/, `-v${i}$1`) : out;
    jobs.push({ prompt: args.prompt, out: o, seed: args.seed ? Number(args.seed) + i - 1 : seedFor(o, i) });
  }
} else {
  fail('Használat: --prompt "..." --out fájl.jpg   VAGY   --batch promptok.json --outdir mappa');
}

let done = 0, skipped = 0, failed = 0;
for (const job of jobs) {
  if (!args.force && (await exists(job.out))) { skipped++; console.log(`kihagyva (létezik): ${job.out}`); continue; }
  if (args.dry) { console.log(`[dry] ${job.out}\n      seed=${job.seed}\n      ${job.prompt}\n`); continue; }
  // Egy hibás kép (pl. a Cloudflare NSFW-szűrője) ne állítsa le a teljes köteget.
  let r;
  try { r = await generate(job.prompt, job.seed); } catch (e) { failed++; console.error(`HIBA: ${job.out}\n  ${e.message}`); continue; }
  const { bytes, ext } = r;
  const out = job.out.replace(/\.\w+$/, `.${ext}`);
  await mkdir(dirname(resolve(out)), { recursive: true });
  await writeFile(out, bytes);
  await writeFile(out.replace(/\.\w+$/, '.json'), JSON.stringify({ model: MODEL, steps: STEPS, seed: SEND_SEED ? job.seed : null, prompt: job.prompt, created: new Date().toISOString() }, null, 2));
  done++;
  console.log(`kész: ${out} (${Math.round(bytes.length / 1024)} KB)`);
}
console.log(`\nÖsszesen: ${done} generálva, ${skipped} kihagyva, ${failed} hibás, ${jobs.length} feladat.`);
if (failed) process.exitCode = 1;

async function generate(prompt, seed) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/${MODEL}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${CF_AI_TOKEN}`, 'Content-Type': 'application/json' },
      // width/height csak olyan modellnél, amelyik támogatja (flux-1-schnell fix 1024×1024).
      body: JSON.stringify({ prompt, steps: STEPS, ...(SEND_SEED && { seed }), ...(args.width && { width: Number(args.width), height: Number(args.height) }) }),
    });
    if (res.status === 429 || res.status >= 500) {
      const wait = 2000 * attempt;
      console.warn(`HTTP ${res.status}, újrapróbálás ${wait / 1000} mp múlva…`);
      await new Promise(r => setTimeout(r, wait));
      continue;
    }
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    if (type.includes('application/json')) {
      // flux-1-schnell: { result: { image: "<base64 JPEG>" }, success: true }
      const json = await res.json();
      const b64 = json?.result?.image;
      if (!b64) throw new Error(`Váratlan válasz: ${JSON.stringify(json).slice(0, 500)}`);
      return { bytes: Buffer.from(b64, 'base64'), ext: 'jpg' };
    }
    // Más modellek (pl. SDXL) nyers PNG-t adnak vissza.
    return { bytes: Buffer.from(await res.arrayBuffer()), ext: type.includes('png') ? 'png' : 'jpg' };
  }
  throw new Error('Túl sok újrapróbálás.');
}

function seedFor(name, i) {
  let h = 2166136261;
  for (const c of `${name}#${i}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h % 2147483647;
}

async function exists(p) { try { await access(p); return true; } catch { return false; } }

function parseArgs(list) {
  const o = {};
  for (let i = 0; i < list.length; i++) {
    if (!list[i].startsWith('--')) continue;
    const key = list[i].slice(2);
    const next = list[i + 1];
    if (next === undefined || next.startsWith('--')) o[key] = true;
    else { o[key] = next; i++; }
  }
  return o;
}

function fail(msg) { console.error(msg); process.exit(1); }
