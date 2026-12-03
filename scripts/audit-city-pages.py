#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Audit des pages ville × service : substance locale vérifiable, ou gabarit dont seul le nom change ?

Google range parmi les « doorway pages » les « pages ciblant des villes ou régions précises qui
renvoient l'utilisateur vers une seule page », et parmi le bourrage de mots-clés les « blocs de
texte qui listent les villes et régions » visées
(https://developers.google.com/search/docs/essentials/spam-policies).

Ce que le script mesure, dans le texte visible du <main> (sans formulaire, scripts, titres ni
cartes-liens) :

- noms de lieux locaux : noms propres qui n'apparaissent pas sur plus de 6 des 103 pages ville
  (quartiers, lieux-dits, cours d'eau, massifs, routes). Un nom présent partout (« Pays d'Aix »)
  ne distingue pas une page d'une autre ;
- sol : une phrase qui parle du sol (calcaire, argile, marne, roche, nappe, pente…) ET nomme la
  commune ou un lieu local ;
- urbanisme : idem pour PLU, PPRI, PPR, ABF, site classé, zone inondable, SPANC… ;
- source officielle liée (Géorisques, BRGM, Légifrance, sites .gouv.fr, PLU de la commune) ;
- chantier réel : photo ou fiche d'un chantier daté dans la commune (aucune sur le site à ce jour).

Note sur 6 : lieux locaux ≥ 10 → 2, 5 à 9 → 1 ; +1 sol, +1 urbanisme, +1 source, +1 chantier réel.
Verdict : 4 et plus solide, 3 correcte, 2 et moins faible.

Ce score est un indicateur, pas un jugement : il ne vérifie pas que les faits cités sont exacts.

Usage :
  python scripts/audit-city-pages.py              # tableau Markdown sur la sortie standard
  python scripts/audit-city-pages.py --md FICHIER # écrit le tableau dans FICHIER
"""
import glob
import html
import importlib.util
import os
import re
import sys
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_s = importlib.util.spec_from_file_location('bs', os.path.join(ROOT, 'scripts', 'build-sitemap.py'))
_bs = importlib.util.module_from_spec(_s)
_s.loader.exec_module(_bs)

TOWN_SLUGS = {'aix-en-provence': 'Aix', 'marseille': 'Marseille', 'aubagne': 'Aubagne', 'gardanne': 'Gardanne',
              'vitrolles': 'Vitrolles', 'marignane': 'Marignane', 'salon-de-provence': 'Salon', 'pertuis': 'Pertuis',
              'trets': 'Trets', 'fuveau': 'Fuveau', 'bouc-bel-air': 'Bouc-Bel-Air', 'cabries': 'Cabri',
              'eguilles': 'guilles', 'les-milles': 'Milles', 'luynes': 'Luynes', 'meyreuil': 'Meyreuil',
              'peynier': 'Peynier', 'simiane-collongue': 'Simiane', 'venelles': 'Venelles'}
SOIL = re.compile(r"calcaire|argil|marne|marneu|molasse|alluvi|colluvion|gypse|safre|poudingue|roche|rocheu|"
                  r"retrait-gonflement|nappe|karst|lignite|galerie|limon|grès|pente|dévers|restanque|ruissellement", re.I)
URBA = re.compile(r"\bPLU\b|PPRI|\bPPR\b|PPRN|\bABF\b|Bâtiments de France|secteur sauvegardé|site classé|site inscrit|"
                  r"zone inondable|déclaration préalable|permis d'aménager|règlement de lotissement|SPANC|"
                  r"zonage d'assainissement|loi ELAN|risques miniers", re.I)
OFFICIAL = re.compile(r'href="https?://(?:[\w-]+\.)*(?:gouv\.fr|brgm\.fr|geoportail\.gouv\.fr|legifrance\.gouv\.fr|'
                      r'ampmetropole\.fr|aixenprovence\.fr|marseille\.fr)', re.I)
JOB = re.compile(r'class="[^"]*\b(?:chantier-reel|case-study)\b')
CAP = re.compile(r"\b([A-ZÉÈÂ][a-zéèêàâîôûç]+(?:[ -](?:de|du|des|la|le|l'|d'|sur|en)?[ -]?[A-ZÉÈÂ][a-zéèêàâîôûç]+)*)")
LISTLINE = re.compile(r'<strong>\s*(?:Quartiers|Communes|Secteurs|Villes)[^<]*desservi[^<]*</strong>', re.I)
NEIGHBOUR_H2 = re.compile(r'<h2[^>]*>[^<]*Villes Voisines', re.I)


def town_of(slug):
    for t in sorted(TOWN_SLUGS, key=len, reverse=True):
        if slug.endswith('-' + t):
            return t
    return None


def city_pages():
    return sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, '*.html'))
                  if _bs.group_of(os.path.basename(p)) == 'villes' and os.path.basename(p) not in _bs.SKIP)


def main_html(t):
    return t[t.find('<main'):t.find('</main>')] if '<main' in t else t


def sentences(m):
    m = re.sub(r'<(script|style|form|noscript)\b.*?</\1>', ' ', m, flags=re.S)
    m = re.sub(r'<a\b[^>]*class="[^"]*card[^"]*"[^>]*>.*?</a>', ' ', m, flags=re.S)
    m = re.sub(r'<h[1-6][^>]*>.*?</h[1-6]>', ' ', m, flags=re.S)
    txt = html.unescape(re.sub(r'<[^>]+>', ' ', m))
    return [re.sub(r'\s+', ' ', s).strip() for s in re.split(r'(?<=[.!?;])\s+|\n\s*\n', txt) if s.strip()]


def names_in(s):
    return {m.group(1) for m in CAP.finditer(s) if m.start() > 0}


def audit():
    pages = city_pages()
    data = {}
    df = Counter()
    for p in pages:
        t = open(os.path.join(ROOT, p), encoding='utf-8').read()
        m = main_html(t)
        sents = sentences(m)
        names = set().union(*[names_in(s) for s in sents]) if sents else set()
        data[p] = (t, m, sents, names)
        df.update(names)
    rows = []
    for p in pages:
        t, m, sents, names = data[p]
        local = {n for n in names if df[n] <= 6}
        town_word = TOWN_SLUGS[town_of(p[:-5])]
        is_local = lambda s: town_word in s or any(n in s for n in local)
        soil = any(SOIL.search(s) and is_local(s) for s in sents)
        urba = any(URBA.search(s) and is_local(s) for s in sents)
        src = bool(OFFICIAL.search(m))
        job = bool(JOB.search(m))
        score = (2 if len(local) >= 10 else 1 if len(local) >= 5 else 0) + soil + urba + src + job
        issues = []
        if NEIGHBOUR_H2.search(m):
            issues.append('grille « villes voisines »')
        if LISTLINE.search(m):
            issues.append('ligne « … desservis : »')
        rows.append((p, score, len(local), soil, urba, src, job, issues))
    return rows


def verdict(s):
    return 'solide' if s >= 4 else 'correcte' if s == 3 else 'faible'


def table(rows):
    y = lambda b: 'oui' if b else '—'
    out = ['| Page | Note /6 | Verdict | Lieux locaux nommés | Sol localisé | Urbanisme localisé | Source officielle | Chantier réel | Listes de villes |',
           '|---|---|---|---|---|---|---|---|---|']
    for p, sc, nl, soil, urba, src, job, issues in sorted(rows, key=lambda r: (r[1], r[2], r[0])):
        out.append(f'| `{p}` | {sc} | {verdict(sc)} | {nl} | {y(soil)} | {y(urba)} | {y(src)} | {y(job)} | {"; ".join(issues) or "—"} |')
    c = Counter(verdict(r[1]) for r in rows)
    out += ['', f'{len(rows)} pages : ' + ', '.join(f'{k} {v}' for k, v in sorted(c.items()))]
    return '\n'.join(out)


if __name__ == '__main__':
    md = table(audit())
    if len(sys.argv) > 2 and sys.argv[1] == '--md':
        with open(sys.argv[2], 'w', encoding='utf-8', newline='\n') as fh:
            fh.write(md + '\n')
    else:
        print(md)
