// Génère exemples-devis/grille-viabilisation-vrd-spanc-pays-d-aix.pdf (A4, une page) et son aperçu WebP.
// Les prix viennent de tarifs.json : relancer après un changement de grille (le test tests/outils.test.mjs le rappelle).
//   node tools/grille-partenaires/build.mjs && python tools/grille-partenaires/set-metadata.py
// Dépendances playwright-core et sharp : voir tools/checklist-devis/build.mjs.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const T = JSON.parse(readFileSync(path.join(root, 'tarifs.json'), 'utf8'));
const cle = (p) => p.poste || p.prestation || p.nom;
export const LIGNES = [
    ['Viabiliser un terrain', [
        ['Viabilisation complète (eau', 'Viabilisation complète : eau, électricité, tout-à-l’égout, télécom', 'Hors PFAC, taxe fixée par la collectivité'],
        ['Raccordement eau potable', 'Branchement d’eau potable, budget complet', 'Branchement du gestionnaire et tranchée privée'],
        ['Raccordement Enedis, moins de 30 m', 'Raccordement électrique, moins de 30 m', 'Facture Enedis et travaux privés'],
        ['Raccordement Enedis, 30 à 100 m', 'Raccordement électrique, 30 à 100 m', 'Sans extension de réseau'],
        ['Raccordement Enedis avec extension', 'Raccordement électrique avec extension', 'À faire confirmer par Enedis avant la vente']]],
    ['Tranchées et voirie d’accès', [
        ['Tranchée 0,80 m en terre', 'Tranchée de 0,80 m, terre ordinaire', ''],
        ['Tranchée 0,80 m en sol calcaire', 'Tranchée de 0,80 m, sol calcaire', 'Fréquent en Pays d’Aix : brise-roche'],
        ['Tranchée commune', 'Tranchée commune à plusieurs réseaux', 'Distances entre réseaux à respecter'],
        ['Empierrement concassé', 'Accès empierré, concassé compacté', ''],
        ['Enrobé à chaud noir', 'Enrobé à chaud noir', 'Hors préparation du fond']]],
    ['Tout-à-l’égout', [
        ['Raccordement au tout-à-l\'égout, partie privée', 'Raccordement, partie privée seule', 'De la maison à la boîte de branchement'],
        ['Raccordement au tout-à-l\'égout, budget', 'Raccordement, budget complet', 'Avec branchement public et PFAC'],
        ['Poste de relevage', 'Poste de relevage individuel', 'Si la maison est sous le collecteur']]],
    ['Assainissement individuel : mise aux normes', [
        ['Fosse toutes eaux', 'Fosse toutes eaux et épandage', 'Sol perméable, terrain dégagé'],
        ['Filtre à sable vertical', 'Filtre à sable vertical', 'Sol peu adapté à l’épandage'],
        ['Filtre compact', 'Filtre compact', 'Petit terrain'],
        ['Micro-station 5 EH', 'Micro-station, 5 équivalents-habitants', 'Petit terrain ; électricité et entretien']]],
    ['Études et terrassement', [
        ['Étude de sol G1', 'Étude de sol G1', 'Par le vendeur, en zone argileuse moyenne ou forte'],
        ['Terrassement terrain plat', 'Terrassement, terrain plat et sol meuble', ''],
        ['Terrassement sol rocheux', 'Terrassement, sol rocheux', 'Brise-roche'],
        ['Évacuation de déblais inertes, décharge à 10', 'Évacuation des terres, décharge à 10 – 25 km', 'Chargement, transport et dépôt']]]
];
export function rendre() {
    const eur = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const U = { forfait: 'forfait', ml: 'le mètre', 'm³': 'le m³', 'm²': 'le m²' };
    const corps = LIGNES.map(([titre, l]) => `<h2>${titre}</h2><table>${l.map(([k, nom, note]) => {
        const p = T.prestations.filter((x) => cle(x).startsWith(k));
        if (p.length !== 1) throw new Error(`${k} : ${p.length} ligne(s) dans tarifs.json`);
        return `<tr><td>${nom}</td><td class="n">${note}</td><td class="p">${eur(p[0].min)} à ${eur(p[0].max)} €</td><td class="u">${U[p[0].unite]}</td></tr>`;
    }).join('')}</table>`).join('\n');
    return readFileSync(path.join(here, 'modele.html'), 'utf8').replace('<!-- lignes -->', corps).replace('<!-- date -->', T.verification_marche);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const nm = process.env.NODE_MODULES || 'D:/Projects/SAMlocation/erp-site/site/node_modules';
    const require = createRequire(path.join(nm, 'noop.js'));
    const { chromium } = require('playwright-core');
    const sharp = require('sharp');
    const f = path.join(here, 'grille.html');
    writeFileSync(f, rendre());
    const out = path.join(root, 'exemples-devis', 'grille-viabilisation-vrd-spanc-pays-d-aix');
    const browser = await chromium.launch({ executablePath: process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1200 / 794 });
    await page.goto(pathToFileURL(f).href);
    await page.evaluate(() => document.fonts.ready);
    console.log('débord (px) :', await page.evaluate(() => document.documentElement.scrollHeight - 1123));
    await page.pdf({ path: out + '.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
    const png = await page.screenshot({ fullPage: false });
    await browser.close();
    await sharp(png).resize({ width: 1200 }).webp({ quality: 80 }).toFile(out + '.webp');
    console.log('ok', out);
}
