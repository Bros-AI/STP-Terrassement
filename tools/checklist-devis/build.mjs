// Génère exemples-devis/checklist-verifier-devis-terrassement.pdf (A4, texte) et son aperçu WebP
// depuis checklist.html, avec Edge (Chromium) piloté par playwright-core, puis sharp pour le WebP.
// Les métadonnées PDF (Title, Author) sont posées ensuite par set-metadata.py (pypdf).
//
//   set NODE_MODULES=D:/Projects/SAMlocation/erp-site/site/node_modules   (playwright-core + sharp)
//   node tools/checklist-devis/build.mjs
//   python tools/checklist-devis/set-metadata.py
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const nm = process.env.NODE_MODULES || 'D:/Projects/SAMlocation/erp-site/site/node_modules';
const require = createRequire(path.join(nm, 'noop.js'));
const { chromium } = require('playwright-core');
const sharp = require('sharp');

const edge = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const out = path.join(root, 'exemples-devis', 'checklist-verifier-devis-terrassement');

const browser = await chromium.launch({ executablePath: edge });
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1200 / 794 });
await page.goto(pathToFileURL(path.join(here, 'checklist.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: out + '.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
const png = await page.screenshot({ fullPage: false });
await browser.close();
await sharp(png).resize({ width: 1200 }).webp({ quality: 80 }).toFile(out + '.webp');
console.log('ok', out);
