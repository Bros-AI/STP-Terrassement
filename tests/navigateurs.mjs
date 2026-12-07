/*
 * Les outils et le formulaire de devis dans de vrais navigateurs : WebKit (le moteur de Safari,
 * réglé comme un iPhone) et Chromium (réglé comme un téléphone Android).
 *
 * Le site est servi en local ; toute adresse extérieure est bloquée et l'envoi du devis est
 * intercepté : aucun message ne part, aucune statistique n'est faussée.
 *
 *   node tests/navigateurs.mjs [webkit] [chromium]      # les deux par défaut
 *   NAVIGATEUR=/chemin/vers/chrome node tests/navigateurs.mjs chromium
 *   CAPTURES=dossier : enregistre quelques écrans, à regarder (la CI les garde 7 jours)
 *   (Playwright est installé par la CI ; ailleurs, PLAYWRIGHT=/chemin/vers/playwright-core)
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const pw = require(process.env.PLAYWRIGHT || 'playwright');
const APPAREILS = { webkit: 'iPhone 13', chromium: 'Pixel 5' };
const choix = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(APPAREILS);

const TYPES = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif',
    '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2'
};
const serveur = createServer((q, s) => {
    const f = join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !existsSync(f) || statSync(f).isDirectory()) { s.statusCode = 404; s.end(); return; }
    s.setHeader('content-type', TYPES[extname(f)] || 'application/octet-stream');
    // Le serveur d'essai est en HTTP : WebKit, lui, passerait 127.0.0.1 en HTTPS à la demande de la page
    s.end(extname(f) === '.html' ? readFileSync(f, 'utf8').replace(/;?\s*upgrade-insecure-requests/g, '') : readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const B = `http://127.0.0.1:${serveur.address().port}/`;

const O = require(join(ROOT, 'js/outils.js'));
for (const f of ['outils-calculs', 'outils-calculs2', 'outils-demarches']) require(join(ROOT, `js/${f}.js`));
const pages = [...new Set(O.defs.map((d) => d.page)), 'index.html', 'outils.html', 'devis-gratuit.html', 'contact.html'];

const toutes = ['', 'blog/'].flatMap((d) => readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.html')).map((f) => d + f))
    .filter((f) => { const t = readFileSync(join(ROOT, f), 'utf8'); return t.includes('<main') && !t.includes('http-equiv="refresh"'); });
const VUES = ['blog/dessouchage-prix-souche.html', 'dossier-spanc-assainissement.html', 'notice-descriptive-declaration-prealable.html', 'contact.html', 'devis-gratuit.html'];
const erreurs = [];
for (const nom of choix) {
    const nav = await pw[nom].launch(process.env.NAVIGATEUR ? { executablePath: process.env.NAVIGATEUR } : {});
    const ctx = await nav.newContext({ ...pw.devices[APPAREILS[nom]], serviceWorkers: 'block' });
    const envois = [];
    await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => {
        if (!/web3forms\.com$/.test(new URL(r.request().url()).hostname)) return r.abort();
        envois.push(r.request().postData() || '');
        return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '{"success":true}' });
    });
    // Nomme les éléments qui dépassent le bord droit : sans cela, un débordement vu seulement en CI ne se corrige pas
    await ctx.addInitScript(() => {
        window.quiDepasse = (box) => {
            const bord = box.getBoundingClientRect().left + box.clientWidth + 1;
            return [...box.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > bord && !e.closest('.outil__defile table'))
                .slice(-3).map((e) => `<${e.tagName.toLowerCase()} class="${e.getAttribute('class') || ''}" name="${e.getAttribute('name') || ''}"> +${Math.round(e.getBoundingClientRect().right - bord)} px`).join(', ');
        };
    });
    const dire = (ou, quoi) => erreurs.push(`${nom} ${ou} : ${quoi}`);
    let essayes = 0;

    for (const p of pages) {
        const g = await ctx.newPage();
        g.on('pageerror', (e) => dire(p, e.message));
        await g.goto(B + p, { waitUntil: 'load' });
        const deborde = await g.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (deborde > 1) dire(p, `la page déborde de ${deborde} px : ${await g.evaluate(() => window.quiDepasse(document.documentElement))}`);
        // Chaque champ de chaque outil est modifié, puis remis à sa valeur de départ
        const r = await g.evaluate(async () => {
            const pb = [], pause = () => new Promise((f) => setTimeout(f, 10));
            const outils = [...document.querySelectorAll('[data-outil]')];
            for (const box of outils) {
                const id = box.dataset.outil, res = box.querySelector('.outil__resultat');
                if (!box.hasAttribute('data-pret')) { pb.push(`${id} ne démarre pas`); continue; }
                const lu = () => res.innerText + [...res.querySelectorAll('textarea')].map((x) => x.value).join('');
                let bouge = false, deborde = '';
                const depart = lu();
                for (const el of box.querySelectorAll('.outil__champs input, .outil__champs select')) {
                    const cle = el.type === 'checkbox' ? 'checked' : 'value', avant = el[cle];
                    const essais = el.type === 'checkbox' ? [!avant] : el.tagName === 'SELECT' ? [...el.options].map((o) => o.value) : ['', '3', '400'];
                    for (const v of [...essais, avant]) {
                        el[cle] = v;
                        el.dispatchEvent(new Event('input', { bubbles: true }));
                        await pause();
                        const t = lu();
                        if (t !== depart) bouge = true;
                        if (/NaN|undefined|Infinity|n’a pas pu/.test(t)) pb.push(`${id}.${el.name} = « ${v} » : ${t.slice(0, 80)}`);
                        if (box.scrollWidth - box.clientWidth > 1) deborde = `${id} déborde (${el.name} = « ${v} ») : ${window.quiDepasse(box)}`;
                    }
                }
                if (deborde) pb.push(deborde);
                if (!bouge) pb.push(`${id} ne réagit à aucun champ`);
            }
            return { pb, n: outils.length };
        });
        r.pb.forEach((x) => dire(p, x));
        essayes += r.n;
        if (process.env.CAPTURES && VUES.includes(p)) {
            const o = g.locator('[data-outil], form.lead-form').first();
            await o.scrollIntoViewIfNeeded();
            await g.screenshot({ path: join(process.env.CAPTURES, `${nom}-${p.replace(/\W+/g, '-')}.png`) });
        }
        await g.close();
    }
    if (essayes !== O.defs.length) dire('outils', `${essayes} essayés sur ${O.defs.length}`);

    // Grilles de cartes : pas de place vide au bout de la dernière ligne, sur ordinateur et sur tablette
    if (nom === 'chromium') {
        for (const largeur of [1280, 900]) {
            const g = await nav.newPage({ viewport: { width: largeur, height: 900 }, serviceWorkers: 'block' });
            await g.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
            for (const p of toutes) {
                await g.goto(B + p, { waitUntil: 'load' });
                const trous = await g.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.children.length > 2 && !e.closest('.outil, form') && getComputedStyle(e).display === 'grid').map((e) => {
                    const k = [...e.children].map((x) => x.getBoundingClientRect()).filter((r) => r.height);
                    const bas = Math.max(...k.map((r) => r.top)), ligne = k.filter((r) => Math.abs(r.top - bas) < 8);
                    const vide = Math.max(...k.map((r) => r.right)) - Math.max(...ligne.map((r) => r.right));
                    return vide > 40 && ligne.length < k.length ? `.${e.className} : ${k.length} cartes, ${Math.round(vide)} px vides` : '';
                }).filter(Boolean));
                trous.forEach((x) => dire(`${p} (${largeur} px)`, x));
            }
            await g.close();
        }
    }

    // D'un outil à la demande de devis, comme un client au doigt
    const g = await ctx.newPage();
    g.on('pageerror', (e) => dire('parcours', e.message));
    await g.goto(B + 'blog/prix-enrobe-m2.html');
    const outil = g.locator('#outil-prix-enrobe');
    await outil.locator('[name=s]').fill('150');
    await g.waitForTimeout(500);
    await outil.locator('[data-act=devis]').tap();
    await g.waitForURL(/devis-gratuit/);
    const message = g.locator('#lead-message');
    await g.waitForFunction(() => document.getElementById('lead-message')?.value).catch(() => {});
    if (!(await message.inputValue()).includes('Surface (m²) : 150')) dire('parcours', 'le récapitulatif de l’outil n’arrive pas dans le devis');
    const form = g.locator('form.lead-form').first();
    const envoyer = form.locator('[type=submit]');
    await form.locator('[name=phone]').fill('12');
    await envoyer.tap();
    await g.waitForTimeout(500);
    if (envois.length) dire('parcours', 'un numéro de téléphone incomplet est accepté');
    await form.locator('[name=phone]').fill('06 00 00 00 00');
    await envoyer.tap();
    for (let i = 0; i < 50 && !envois.length; i += 1) await g.waitForTimeout(100);
    if (envois.length !== 1) dire('parcours', `${envois.length} envoi(s) au lieu d'un`);
    else if (!envois[0].includes('06') || !envois[0].includes('150')) dire('parcours', 'l’envoi ne porte pas le téléphone et le projet');
    console.log(`${nom} (${APPAREILS[nom]}) : ${pages.length} pages, ${essayes} outils, ${envois.length} envoi intercepté`);
    await nav.close();
}
serveur.close();
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }
console.log('navigateurs : tout fonctionne');
