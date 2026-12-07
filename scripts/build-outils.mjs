#!/usr/bin/env node
/*
 * Écrit les outils de calcul dans les pages : formulaire, résultat de départ, boutons.
 *
 * La source est dans js/outils*.js ; chaque outil nomme sa page, où deux commentaires marquent sa
 * place : <!-- outil:ID --> … <!-- /outil:ID -->. Le résultat de départ est calculé avec
 * tarifs.json : un prix changé dans la grille change la page au prochain passage, et la CI refuse
 * une page en retard. Le script écrit aussi la liste d'outils.html et les liens de chaque famille.
 *
 *   node scripts/build-outils.mjs           # applique
 *   node scripts/build-outils.mjs --check   # CI : non nul si une page n'est pas à jour
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const check = process.argv.includes('--check');
const lire = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n'); // un poste Windows peut extraire en CRLF

const O = require(join(ROOT, 'js/outils.js'));
const source = {};
for (const f of ['outils-calculs', 'outils-calculs2', 'outils-demarches']) {
    const avant = O.defs.length;
    require(join(ROOT, `js/${f}.js`));
    for (const d of O.defs.slice(avant)) source[d.id] = f;
}
O.setGrille(JSON.parse(lire('tarifs.json')).prestations);

export const FAMILLES = [
    ['terrassement', 'Terrassement et évacuation'], ['enrobe', 'Enrobé, allées et chemins'], ['murs', 'Murs et enrochement'],
    ['vrd', 'Réseaux, assainissement et eau de pluie'], ['demolition', 'Démolition et débroussaillement'],
    ['decision', 'Choisir, comparer, planifier'], ['demarches', 'Démarches et autorisations']
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const pages = new Map();
for (const d of O.defs) pages.set(d.page, [...(pages.get(d.page) || []), d]);

const erreurs = [];
let ecrits = 0;
function remplacer(t, nom, contenu, page) {
    const re = new RegExp(`<!-- ${nom} -->[\\s\\S]*?<!-- /${nom} -->`);
    if (!re.test(t)) { erreurs.push(`${page} : repères <!-- ${nom} --> absents`); return t; }
    return t.replace(re, () => `<!-- ${nom} -->\n${contenu}\n<!-- /${nom} -->`);
}
function poser(page, avant, apres) {
    if (avant === apres) return;
    if (check) erreurs.push(`${page} n'est pas à jour : node scripts/build-outils.mjs`);
    else { writeFileSync(join(ROOT, page), apres); ecrits += 1; }
}

for (const [page, defs] of pages) {
    if (!existsSync(join(ROOT, page))) { erreurs.push(`page absente : ${page}`); continue; }
    const base = page.startsWith('blog/') ? '../' : '';
    const t0 = lire(page);
    let t = t0;
    defs.forEach((d) => {
        t = remplacer(t, `outil:${d.id}`, O.html(d, { base, niveau: 'h2' }), page);
        if (t.includes('class="toc"') && !t.includes(`href="#outil-${d.id}"`)) erreurs.push(`${page} : le sommaire ne mène pas à #outil-${d.id}`);
    });
    const js = ['outils', 'outils-calculs', ...new Set(defs.map((d) => source[d.id]).filter((s) => s !== 'outils-calculs'))];
    t = remplacer(t, 'outils-js', [...js.map((f) => `<script src="${base}js/${f}.js" defer></script>`), `<script src="${base}js/outils-page.js" defer></script>`].join('\n'), page);
    poser(page, t0, t);
}

// La page qui les liste tous
if (existsSync(join(ROOT, 'outils.html'))) {
    const t0 = lire('outils.html');
    const liste = FAMILLES.map(([id, nom]) => `<section data-famille="${id}">\n<h2 id="${id}">${nom}</h2>\n<ul class="outils-liste">\n`
        + O.defs.filter((d) => d.famille === id).map((d) => `<li><a href="${d.page}#outil-${d.id}"><span>${esc(d.titre)}</span> ${esc(d.court)}</a></li>`).join('\n')
        + '\n</ul>\n</section>').join('\n');
    let t = remplacer(t0, 'outils-liste', liste, 'outils.html');
    t = t.replace(/<span data-nb-outils>\d*<\/span>/g, `<span data-nb-outils>${O.defs.length}</span>`);
    poser('outils.html', t0, t);
} else erreurs.push('page absente : outils.html');

if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }
console.log(check ? `outils : ${O.defs.length} outils à jour dans ${pages.size} pages` : `outils : ${O.defs.length} outils, ${ecrits} page(s) écrite(s)`);
