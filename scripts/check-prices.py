#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Toute fourchette de prix d'une page doit etre une ligne de la grille (tarifs.json).

Regle du site (SPECS-SEO-IA.md, point 8) : un prix vient de la grille, jamais d'ailleurs ;
un prix nouveau est d'abord ajoute a la grille. Ce controle lit chaque page (texte visible,
balises meta, JSON-LD), releve chaque fourchette en euros (« 25 a 40 € », « 25-40 € »,
« entre 25 € et 40 € ») et la compare aux fourchettes de tarifs.json.

Il ne juge pas le SENS (une fourchette de la grille posee sur le mauvais poste passe) : il
garantit qu'aucune page ne publie une fourchette que la grille ne connait pas.

Usage :
  python scripts/check-prices.py                 # pages ville : resume
  python scripts/check-prices.py --all           # toutes les pages (guides compris) : resume
  python scripts/check-prices.py fichier.html…   # detail des fourchettes hors grille de ces pages
  python scripts/check-prices.py --no-faq f.html  # sans le bloc FAQPage (regenere depuis la FAQ visible)
  python scripts/check-prices.py --check         # CI : non nul si une page ville porte une fourchette hors grille
"""
import glob, html, io, json, os, re, sys, importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
GRID_PAGE = 'tarifs-terrassement-2026.html'
N = r'(\d[\d\s  .]*(?:,\d+)?)'
RNG = re.compile(N + r'\s*(?:€|euros?)?\s*(?:à|et|-|–|—)\s*' + N + r'\s*(?:€|euros)')


def grid():
    data = json.load(io.open('tarifs.json', encoding='utf-8'))
    g = {(r['min'], r['max']) for r in data['prestations']}
    # couts de tiers (taxes, etudes, concessionnaires) : admis, listes dans prix-tiers.json
    tiers = json.load(io.open('scripts/prix-tiers.json', encoding='utf-8'))
    return g | {(float(c['min']), float(c['max'])) for c in tiers['couts']}


def num(s):
    s = re.sub(r'[\s  ]', '', s).rstrip('.')
    s = s.replace(',', '.') if ',' in s else s
    # « 1.500 » (milliers) mais « 0.8 » (decimale)
    if re.fullmatch(r'\d{1,3}(\.\d{3})+', s): s = s.replace('.', '')
    try: return float(s)
    except ValueError: return None


def ranges(text):
    """(min, max, extrait) pour chaque fourchette en euros du texte."""
    t = html.unescape(text)
    t = re.sub(r'(?is)<style[^>]*>.*?</style>', ' ', t)
    out = []
    for m in RNG.finditer(t):
        a, b = num(m.group(1)), num(m.group(2))
        if a is None or b is None or a >= b: continue
        s = re.sub(r'<[^>]+>', ' ', t[max(0, m.start() - 90):m.end() + 40])
        out.append((a, b, re.sub(r'\s+', ' ', s).strip()))
    return out


def off_grid(page, g):
    t = io.open(page, encoding='utf-8').read()
    # outils de calcul : totaux obtenus en multipliant la grille (verifies par tests/outils.test.mjs)
    t = re.sub(r'(?s)<!-- outil:([\w-]+) -->.*?<!-- /outil:\1 -->', ' ', t)
    # le bloc FAQPage est regenere depuis la FAQ visible (build-faq-schema.py) : --no-faq l'ignore
    if '--no-faq' in sys.argv:
        t = re.sub(r'(?s)<script type="application/ld\+json">(?:(?!</script>).)*?"FAQPage".*?</script>', ' ', t)
    return [(a, b, s) for a, b, s in ranges(t) if (a, b) not in g]


def city_pages():
    spec = importlib.util.spec_from_file_location('b', 'scripts/build-service-prices.py')
    b = importlib.util.module_from_spec(spec)
    argv, sys.argv = sys.argv, ['x']
    try: spec.loader.exec_module(b)
    finally: sys.argv = argv
    return sorted({p for p, *_ in b.city_pages()})


def main():
    g = grid()
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if args:
        for p in args:
            bad = off_grid(p, g)
            print('%s : %d hors grille' % (p, len(bad)))
            for a, b, s in bad: print('   %g-%g :: %s' % (a, b, s))
        return 0
    # pages service, pages ville, accueil : tout sauf la grille elle-meme et les guides
    pages = sorted(set(glob.glob('*.html')) - {GRID_PAGE})
    if '--all' in sys.argv:
        pages = sorted(set(glob.glob('*.html') + glob.glob('blog/*.html')) - {GRID_PAGE})
    total, n = 0, 0
    for p in pages:
        bad = off_grid(p, g)
        if bad:
            n += 1; total += len(bad)
            if '--check' in sys.argv or '--list' in sys.argv: print('%s : %d' % (p, len(bad)))
    print('%d page(s) sur %d portent une fourchette hors grille (%d fourchettes)' % (n, len(pages), total))
    return 1 if ('--check' in sys.argv and n) else 0


if __name__ == '__main__':
    sys.exit(main())
