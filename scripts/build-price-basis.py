#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""« 2027 » dans un titre : la page dit sur quoi reposent ses prix, à côté de la grille.

Depuis le passage à 2027 (scripts/bump-year.py, 29 novembre 2026), une centaine de titres
annoncent des prix « 2027 », alors que la grille (tarifs.json) a été vérifiée en novembre 2026.
C'est honnête à une condition : dire au lecteur, près des prix, ce que recouvre ce « 2027 ».
Sur chaque page dont le <title> contient l'année tarifaire, ce script pose juste après le
premier tableau de prix (à défaut, après le premier paragraphe chiffré en €) :

    « Grille vérifiée en novembre 2026, appliquée à nos devis pour les chantiers 2027. »

Année et mois viennent de tarifs.json (annee_tarifaire, verification_marche) : rien à modifier
à la main l'an prochain. Le bloc est entre <!-- base-prix:start --> et <!-- base-prix:end -->.

Usage :
  python scripts/build-price-basis.py            # aperçu
  python scripts/build-price-basis.py --write    # applique
  python scripts/build-price-basis.py --check    # CI : non nul si une page a dérivé
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
START, END = '<!-- base-prix:start -->', '<!-- base-prix:end -->'
# le bloc est posé comme « \n<!-- start -->…<!-- end --> » : on retire exactement cela
BLOCK_RE = re.compile(r'\n' + re.escape(START) + r'.*?' + re.escape(END), re.S)
GRID = json.load(open(os.path.join(ROOT, 'tarifs.json'), encoding='utf-8'))
YEAR = str(GRID['annee_tarifaire'])
CHECKED = GRID['verification_marche']


def sentence(pre):
    return (f'<p class="u-muted base-prix">Grille vérifiée en {CHECKED}, appliquée à nos devis pour les chantiers {YEAR}. '
            f'Détail poste par poste&nbsp;: <a href="{pre}tarifs-terrassement-2026.html">grille de tarifs {YEAR}</a>.</p>')


def build(rel, t):
    crlf = '\r\n' in t
    out = BLOCK_RE.sub('', t.replace('\r\n', '\n'))
    title = re.search(r'<title>(.*?)</title>', out, re.S)
    if not title or YEAR not in title.group(1) or '<main' not in out or rel == 'tarifs-terrassement-2026.html':
        return t, None
    pre = '../' if rel.startswith('blog/') else ''
    if f'vérifiée en {CHECKED}' in out:  # la page le dit déjà, avec ses mots
        return (out.replace('\n', '\r\n') if crlf else out), 'formulation existante'
    main = out.find('<main')
    pos, where = None, None
    for m in re.finditer(r'<table\b.*?</table>', out[main:], re.S):
        if '€' in m.group(0):
            pos, where = main + m.end(), 'tableau'
            break
    if pos is None:
        for m in re.finditer(r'<p\b[^>]*>(?:(?!</p>).)*?€.*?</p>', out[main:], re.S):
            before = out[max(main, main + m.start() - 400):main + m.start()]
            inside_details = before.rfind('<details') > before.rfind('</details>')
            # une réponse de FAQ (question juste avant) : la phrase s'ajouterait à la réponse
            if inside_details or '?</' in before[-250:] or '&nbsp;?' in before[-250:]:
                continue
            pos, where = main + m.end(), 'paragraphe'
            break
    # un tableau généré par build-service-prices.py vit entre ses propres marqueurs : on pose la
    # phrase juste après le bloc, pas dedans (sinon son --check verrait une dérive)
    if pos is not None:
        s, e = out.rfind('<!-- prix-grille:start -->', 0, pos), out.find('<!-- prix-grille:end -->', pos)
        if s != -1 and e != -1 and out.rfind('<!-- prix-grille:end -->', 0, pos) < s:
            pos = e + len('<!-- prix-grille:end -->')
    # même règle pour un outil de calcul (build-outils.mjs)
    if pos is not None:
        for m in re.finditer(r'<!-- outil:([\w-]+) -->.*?<!-- /outil:\1 -->', out, re.S):
            if m.start() < pos < m.end():
                pos = m.end()
    if pos is None:  # page chiffrée sans « € » littéral : après le renvoi à la grille
        for m in re.finditer(r'<p\b[^>]*>(?:(?!</p>).)*?tarifs-terrassement-2026\.html.*?</p>', out[main:], re.S):
            pos, where = main + m.end(), 'renvoi à la grille'
            break
    if pos is None:
        return t, 'aucun prix'
    block = f'{START}{sentence(pre)}{END}'
    out = out[:pos] + '\n' + block + out[pos:]
    return (out.replace('\n', '\r\n') if crlf else out), where


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    files = sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'blog', '*.html')))
    drift, where, none = [], {}, []
    for f in files:
        rel = os.path.relpath(f, ROOT).replace(os.sep, '/')
        t = open(f, encoding='utf-8', newline='').read()
        out, w = build(rel, t)
        if w == 'aucun prix':
            none.append(rel)
        elif w:
            where[w] = where.get(w, 0) + 1
        if out != t:
            drift.append(rel)
            if mode == '--write':
                open(f, 'w', encoding='utf-8', newline='').write(out)
    print(f'pages « {YEAR} » : ' + ', '.join(f'{k} {v}' for k, v in where.items())
          + (f' ; sans prix (non traitées) : {", ".join(none)}' if none else ''))
    print(f'{len(drift)} page(s) {"mise(s) à jour" if mode == "--write" else "à mettre à jour"}')
    if mode == '--check' and drift:
        print('  ' + '\n  '.join(drift[:20]))
        sys.exit(1)


if __name__ == '__main__':
    main()
