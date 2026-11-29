#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Fourchettes de prix ECRITES A LA MAIN dans les pages ville, confrontees a la grille.

La regle du site (SPECS-SEO-IA.md) : un prix vient de tarifs.json, jamais d'ailleurs. Les
pages ville, anterieures a la grille, portent des fourchettes saisies a la main ; beaucoup
ne sont aucune ligne de la grille. Certaines chiffrent un poste que la grille n'a pas
(une pelle de 15 t a la journee), d'autres le meme poste avec d'autres bornes : celles-la
se contredisent d'une page a l'autre, ce qu'un moteur de reponse releve.

Ce script ne corrige rien : il dresse la liste, par famille de pages, pour une passe de
mise en coherence relue par le proprietaire. Il n'est pas dans la CI.

Usage : python scripts/audit-city-prices.py [--pages]   (--pages : le detail page par page)
"""
import io, os, re, json, collections, sys, importlib.util
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DETAIL = '--pages' in sys.argv
spec = importlib.util.spec_from_file_location('b', 'scripts/build-service-prices.py'); b = importlib.util.module_from_spec(spec); sys.argv = ['x']; spec.loader.exec_module(b)
data = json.load(open('tarifs.json', encoding='utf-8'))
grid = {(int(r['min']), int(r['max'])) for r in data['prestations']}
tag = re.compile(r'<[^>]+>')
rng = re.compile(r'(\d[\d\s\u00a0]*)\s*(?:€|euros?)?\s*(?:à|et|-|–)\s*(\d[\d\s\u00a0]*)\s*(?:€|euros)')
fam = collections.defaultdict(collections.Counter)
pages_off = collections.defaultdict(set)
for page, family, at, slug in b.city_pages():
    t = io.open(page, encoding='utf-8').read()
    if b.START in t: t = t[:t.index(b.START)] + t[t.index(b.END):]
    t = re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>', ' ', t)
    t = tag.sub(' ', t).replace('&nbsp;', ' ')
    for m in rng.finditer(t):
        try: a, c = int(re.sub(r'\D', '', m.group(1))), int(re.sub(r'\D', '', m.group(2)))
        except ValueError: continue
        if a >= c or c < 10: continue
        if (a, c) not in grid:
            fam[family][(a, c)] += 1
            pages_off[page].add((a, c))
print('city pages with a hand-written range that is not a line of the grid:', len(pages_off), 'of', len(b.city_pages()))
for f, c in sorted(fam.items(), key=lambda x: -sum(x[1].values())):
    print(f, sum(c.values()), dict(c.most_common(6)))

if DETAIL:
    for page in sorted(pages_off):
        print(page, sorted(pages_off[page]))
