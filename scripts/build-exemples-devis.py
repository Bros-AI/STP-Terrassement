#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Exemples de devis : pose l'apercu et le lien PDF dans les guides, quand les fichiers existent.

Les exemples (un devis type par service, base sur un chantier reel, anonymise) sont produits a part
et deposes dans /exemples-devis/ sous les noms exemple-devis-<NOM>.pdf et exemple-devis-<NOM>.webp.
Les pages portent des emplacements :

  <!-- exemple-devis:NOM --><!-- /exemple-devis:NOM -->
      dans la section « Exemple de devis » d'un guide : apercu (figure) + lien « Telecharger
      l'exemple en PDF ». L'explication ligne a ligne s'ecrit APRES la balise de fin, a la main.

  <!-- exemple-devis-pdf:NOM --><!-- /exemple-devis-pdf:NOM -->
      dans une carte de devis-gratuit.html : le seul lien PDF.

Tant que les fichiers n'existent pas, l'emplacement reste vide : aucune image ni aucun lien casse,
seo-qa reste vert. Des que les deux fichiers sont la, `--write` remplit l'emplacement ; `--check`
(CI) echoue si une page n'est pas a jour ou si un NOM est inconnu (faute de frappe).

Usage :
  python scripts/build-exemples-devis.py            # apercu
  python scripts/build-exemples-devis.py --write    # applique
  python scripts/build-exemples-devis.py --check    # CI
"""
import glob
import io
import os
import re
import struct
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = 'exemples-devis'
NOMS = {
    'allee-goudronnee': "allée goudronnée",
    'raccordement-eau': "raccordement au réseau d'eau potable",
    'demolition-maison': "démolition d'une maison",
    'enrobe-allee': "allée en enrobé",
    'enrobe-cour': "cour en enrobé",
    'raccordement-tout-a-legout': "raccordement au tout-à-l'égout",
    'viabilisation-terrain': "viabilisation d'un terrain",
    'mur-soutenement': "mur de soutènement",
    'enrochement': "enrochement",
    'terrassement-piscine': "terrassement d'une piscine",
}
BLOCK_RE = re.compile(r'(<!-- exemple-devis:([a-z0-9-]+) -->)(.*?)(<!-- /exemple-devis:\2 -->)', re.S)
PDF_RE = re.compile(r'(<!-- exemple-devis-pdf:([a-z0-9-]+) -->)(.*?)(<!-- /exemple-devis-pdf:\2 -->)', re.S)
OPEN_RE = re.compile(r'<!-- (exemple-devis(?:-pdf)?):([a-z0-9-]+) -->')


def webp_size(path):
    """Largeur et hauteur d'un WebP (VP8, VP8L, VP8X), sans dependance : la CI n'a pas PIL."""
    b = io.open(path, 'rb').read(40)
    if b[:4] != b'RIFF' or b[8:12] != b'WEBP':
        raise ValueError(path + " n'est pas un WebP")
    chunk = b[12:16]
    if chunk == b'VP8X':
        w = 1 + int.from_bytes(b[24:27], 'little')
        h = 1 + int.from_bytes(b[27:30], 'little')
    elif chunk == b'VP8L':
        bits = int.from_bytes(b[21:25], 'little')
        w, h = (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    elif chunk == b'VP8 ':
        w, h = struct.unpack('<HH', b[26:30])
        w, h = w & 0x3FFF, h & 0x3FFF
    else:
        raise ValueError(path + ' : format WebP inconnu')
    return w, h


def files(nom):
    base = os.path.join(ROOT, DIR, 'exemple-devis-' + nom)
    pdf, img = base + '.pdf', base + '.webp'
    return (pdf if os.path.exists(pdf) else None), (img if os.path.exists(img) else None)


def prefix(page):
    return '../' if page.startswith('blog/') else ''


def block_html(page, nom):
    pdf, img = files(nom)
    if not (pdf and img):
        return ''
    p = prefix(page) + DIR + '/exemple-devis-' + nom
    w, h = webp_size(img)
    sujet = NOMS[nom]
    return ('\n<figure class="exemple-devis-figure">'
            f'<img src="{p}.webp" alt="Exemple de devis : {sujet}, devis type basé sur un chantier réel" '
            f'width="{w}" height="{h}" loading="lazy" decoding="async">'
            f'<figcaption>Devis type basé sur un chantier réel ({sujet}), noms et adresse retirés.</figcaption></figure>\n'
            f'<p><a class="exemple-devis-pdf" href="{p}.pdf" download>Télécharger l\'exemple en PDF ({sujet})</a></p>\n')


def pdf_html(page, nom):
    pdf, _ = files(nom)
    if not pdf:
        return ''
    p = prefix(page) + DIR + '/exemple-devis-' + nom
    # several examples sit side by side (devis-gratuit.html): the subject tells the PDFs apart for screen readers
    return f' · <a href="{p}.pdf" download>exemple en PDF<span class="visually-hidden"> : {NOMS[nom]}</span></a>'


LONE_RE = re.compile(r'<!-- (exemple-devis(?:-pdf)?):([a-z0-9-]+) -->')


def render(page, t, errors):
    # emplacement posé seul, sans balise de fin (forme courte acceptée) : il devient une paire
    # dès que les fichiers existent ; sans fichiers, la page n'est pas touchée
    src = t

    def pair(m):
        closed = src.find(f'<!-- /{m.group(1)}:{m.group(2)} -->', m.end()) != -1
        if not closed and m.group(2) in NOMS and all(files(m.group(2))):
            return m.group(0) + f'<!-- /{m.group(1)}:{m.group(2)} -->'
        return m.group(0)
    t = LONE_RE.sub(pair, t)
    for m in OPEN_RE.finditer(t):
        if m.group(2) not in NOMS:
            errors.append(f'{page}: nom inconnu « {m.group(2)} » ({m.group(1)})')
    t = BLOCK_RE.sub(lambda m: m.group(1) + (block_html(page, m.group(2)) if m.group(2) in NOMS else m.group(3)) + m.group(4), t)
    t = PDF_RE.sub(lambda m: m.group(1) + (pdf_html(page, m.group(2)) if m.group(2) in NOMS else m.group(3)) + m.group(4), t)
    # une balise ouvrante sans sa fermante ne serait jamais remplie
    return t


def main():
    os.chdir(ROOT)
    write, check = '--write' in sys.argv, '--check' in sys.argv
    pages = sorted(f.replace(os.sep, '/') for f in glob.glob('*.html') + glob.glob('blog/*.html'))
    errors, changed, slots = [], [], 0
    for p in pages:
        t = io.open(p, encoding='utf-8').read()
        if 'exemple-devis' not in t:
            continue
        slots += len(OPEN_RE.findall(t))
        new = render(p, t, errors)
        if new != t:
            changed.append(p)
            if write:
                io.open(p, 'w', encoding='utf-8', newline='').write(new)
    ready = sorted(n for n in NOMS if all(files(n)))
    print(f'build-exemples-devis: {slots} emplacement(s), exemples disponibles : {len(ready)}/{len(NOMS)}'
          + (f' ({", ".join(ready)})' if ready else ''))
    for p in changed:
        print('  a mettre a jour :', p)
    for e in errors:
        print('  ERREUR', e)
    if errors or (check and changed):
        if check and changed:
            print('FAIL: relancer scripts/build-exemples-devis.py --write')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
