// node --test tests/outils.test.mjs
// Les outils de calcul : aucun résultat absurde, des prix qui suivent la grille, des seuils légaux figés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const O = require(join(ROOT, 'js/outils.js'));
const C = require(join(ROOT, 'js/outils-calculs.js'));
require(join(ROOT, 'js/outils-calculs2.js'));
require(join(ROOT, 'js/outils-demarches.js'));
const tarifs = JSON.parse(readFileSync(join(ROOT, 'tarifs.json'), 'utf8'));
const texte = (f) => readFileSync(join(ROOT, f), 'utf8').replace(/<!-- outil:([\w-]+) -->[\s\S]*?<!-- \/outil:\1 -->/g, ' ')
    .replace(/&nbsp;|&#160;| | /g, ' ').replace(/&euro;/g, '€');
const rendu = (d, v) => { const r = O.calcul(d, v); return O.resultatHtml(d, r, '') + O.resume(d, v, r); };
const sain = (d, v, quoi) => {
    const h = rendu(d, v);
    assert.doesNotMatch(h, /NaN|Infinity|undefined|bnullb|\[object/, `${d.id} (${quoi}) : ${JSON.stringify(v)}`);
    assert.ok(h.length > 20, `${d.id} (${quoi}) : résultat vide`);
    const r = O.calcul(d, v);
    if (r.total) assert.ok(r.total.min >= 0 && r.total.max >= r.total.min, `${d.id} (${quoi}) : total incohérent`);
};
const val = (id, v = {}) => { const d = O.get(id); const x = { ...O.defauts(d), ...v }; return rendu(d, x); };

test('sans la grille (tarifs.json injoignable), chaque outil répond sans erreur', () => {
    for (const d of O.defs) sain(d, O.defauts(d), 'sans grille');
});

test('chaque outil calcule avec ses valeurs de départ, des champs vides et des valeurs extrêmes', () => {
    O.setGrille(tarifs.prestations);
    const ids = new Set();
    for (const d of O.defs) {
        assert.ok(!ids.has(d.id), `identifiant en double : ${d.id}`); ids.add(d.id);
        const base = O.defauts(d);
        sain(d, base, 'départ');
        assert.ok(!O.calcul(d, base).erreur, `${d.id} : le départ doit donner un résultat`);
        const nombres = d.champs.filter((c) => !c.c && !c.o && !c.t);
        for (const n of [0, 0.01, 1e6]) sain(d, { ...base, ...Object.fromEntries(nombres.map((c) => [c.id, c.max ? Math.min(n, c.max) : n])) }, `tout à ${n}`);
        for (const c of nombres) sain(d, { ...base, [c.id]: 0 }, `${c.id} vide`);
        for (const c of d.champs.filter((x) => x.o)) {
            assert.ok(c.o.some((o) => String(o[0]) === String(c.v)), `${d.id}.${c.id} : choix de départ absent de la liste`);
            for (const o of c.o) {
                sain(d, { ...base, [c.id]: String(o[0]) }, `${c.id}=${o[0]}`);
                for (const n of nombres) sain(d, { ...base, [c.id]: String(o[0]), [n.id]: 0 }, `${c.id}=${o[0]}, ${n.id} vide`);
            }
        }
        for (const c of d.champs.filter((x) => x.c)) sain(d, { ...base, [c.id]: !c.v }, `${c.id} inversé`);
    }
});

test('les liens des outils mènent à des pages qui existent', () => {
    for (const d of O.defs) {
        const cibles = [d.intro, d.methode];
        const base = O.defauts(d);
        for (const v of [base, ...d.champs.filter((c) => c.o).flatMap((c) => c.o.map((o) => ({ ...base, [c.id]: String(o[0]) }))), ...d.champs.filter((c) => c.c).map((c) => ({ ...base, [c.id]: !c.v }))]) cibles.push(JSON.stringify(O.calcul(d, v)));
        for (const m of cibles.join(' ').matchAll(/\]\(([^)\s]+)\)/g)) {
            if (/^https?:/.test(m[1])) continue;
            const [f, ancre] = m[1].split('#');
            assert.ok(existsSync(join(ROOT, f)), `${d.id} : ${f} n'existe pas`);
            if (ancre) assert.match(readFileSync(join(ROOT, f), 'utf8'), new RegExp(`id="${ancre}"`), `${d.id} : ancre ${m[1]}`);
        }
    }
});

test('les prix hors grille sont toujours publiés dans le guide cité', () => {
    for (const [k, p] of Object.entries(C.INDICATIFS)) {
        const f = (n) => String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ?');
        assert.match(texte(p.src), new RegExp(`${f(p.min)}(?: €)?(?:/\S+)? ?(?:à|-|–|et) ?${f(p.max)}`), `${k} : ${p.min} à ${p.max} absent de ${p.src}`);
    }
});

test('la fiche PDF des partenaires porte les prix de la grille', async () => {
    const { rendre } = await import('../tools/grille-partenaires/build.mjs');
    const { createHash } = await import('node:crypto');
    // Si ce test échoue après un changement de prix : relancer tools/grille-partenaires/build.mjs et set-metadata.py, puis copier l'empreinte.
    const h = createHash('sha256').update(rendre().replace(/\r/g, '')).digest('hex').slice(0, 16);
    assert.equal(h, readFileSync(join(ROOT, 'tools/grille-partenaires/empreinte.txt'), 'utf8').trim());
});

test('seuils du code de l’urbanisme', () => {
    assert.match(val('autorisation', { h: 2, s: 5000, pc: false, p: false, i: false }), /Aucune formalité/);
    assert.match(val('autorisation', { h: 2.1, s: 99 }), /Aucune formalité/);
    assert.match(val('autorisation', { h: 2.1, s: 100 }), /Déclaration préalable/);
    assert.match(val('autorisation', { h: 2.1, s: 20000 }), /Permis d’aménager/);
    assert.match(val('autorisation', { h: 2.1, s: 100, p: true }), /Permis d’aménager/);
    assert.match(val('cerfa', { t: 'pisc', b: 32 }), /16702/);
    assert.match(val('cerfa', { t: 'pisc', b: 101 }), /13406/);
    assert.match(val('cerfa', { t: 'terr', h: 3, s: 150 }), /16703/);
    assert.match(val('cerfa', { t: 'demo' }), /13405/);
    assert.doesNotMatch(val('cerfa', { t: 'pisc', b: 10, p: false }), /16702/);
});

test('chaque champ affiché change le résultat', () => {
    for (const d of O.defs) {
        const base = O.defauts(d);
        for (const c of d.champs) {
            const vals = c.c ? [true, false] : c.o ? c.o.map((o) => String(o[0])) : c.t ? ['', 'Essai'] : [0, 0.5, 3, 37, 400, 5000];
            // un champ conditionnel se teste dans chaque cas où il s'affiche
            const cas = c.si ? String(c.si[1]).split('|').map((x) => ({ ...base, [c.si[0]]: x === 'true' ? true : x })) : [base];
            // et avec de grandes valeurs ailleurs : une surface ne compte parfois qu'au-delà d'une hauteur
            const nombres = d.champs.filter((x) => !x.c && !x.o && !x.t);
            for (const b of [...cas]) for (const n of [3, 400]) cas.push({ ...b, ...Object.fromEntries(nombres.map((x) => [x.id, n])) });
            for (const b of [...cas]) for (const x of d.champs.filter((y) => y.c && y !== c)) cas.push({ ...b, [x.id]: !b[x.id] });
            const bouge = cas.some((b) => new Set(vals.map((x) => O.resultatHtml(d, O.calcul(d, { ...b, [c.id]: x }), ''))).size > 1);
            assert.ok(bouge, `${d.id}.${c.id} (${c.l}) ne change rien au résultat`);
        }
    }
});

test('les calculateurs donnent le même nombre de camions, poids compris', () => {
    // 32 m³ de terre végétale : 40 m³ chargés, 56 t. Au volume seul, un 8x4 ferait 3 voyages en surcharge.
    assert.match(val('cubage', { L: 10, l: 8, p: 0.4, sol: 'vegetale' }), /4 voyages en 8x4, ou 6 en benne/);
    assert.match(val('camions', { v: 32, sol: 'vegetale', c: '8x4' }), /4 voyages/);
});
