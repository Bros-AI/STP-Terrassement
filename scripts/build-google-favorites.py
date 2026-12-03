#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Favoris Google — pose les points d'entrée sur toutes les pages (décembre 2026).

Depuis le 1er décembre 2026, « Sources préférées » (Recherche) et « Suivre » (Discover) ne
font plus qu'une fonction, les favoris Google. Un lecteur qui met stp-terrassement.com en
favori voit nos pages remonter dans « À la une », Discover et les résumés IA.
Documentation : https://developers.google.com/search/docs/appearance/preferred-sources

Ce que le script pose (chaque insertion est entourée de <!-- gfav:start --> … <!-- gfav:end -->) :

1. Pied de page de chaque page : un lien discret « Ajouter STP Terrassement aux favoris
   Google » dans la ligne des liens légaux. Lien simple : ni script, ni cookie.
2. Fin de chaque guide (blog/*.html) : un encadré, une phrase et le bouton
   (data-placement="article_end"), à la fin du dernier bloc .article-content de la page.
3. « Qui sommes-nous » : le même encadré (data-placement="about").
4. Le module js/gfav.js (type="module"), qui ne charge le script de Google qu'au clic,
   et qui propose aussi le bouton après l'envoi d'un devis (post_action).
5. La CSP en <meta> : https://news.google.com autorisé là où le module en a besoin
   (script-src pour publisher.mjs, frame-src pour l'iframe de service de Google).

Les marqueurs servent à deux choses : rendre le script idempotent (il retire tout bloc
gfav puis le repose), et permettre à build-sitemap.py / build-dates.py d'ignorer ces
blocs pour dater les pages — un lien de pied de page n'est pas une mise à jour du contenu
et ne doit pas faire bouger dateModified ni lastmod.

Usage :
  python scripts/build-google-favorites.py            # aperçu
  python scripts/build-google-favorites.py --write    # applique
  python scripts/build-google-favorites.py --check    # CI : non nul si une page a dérivé
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEEPLINK = 'https://www.google.com/preferences/favorites?q=stp-terrassement.com'
LABEL = 'Ajouter STP Terrassement aux favoris Google'
START, END = '<!-- gfav:start -->', '<!-- gfav:end -->'
# un bloc qui occupe ses propres lignes est retiré avec son indentation et son saut de ligne ;
# un bloc en ligne (pied de page), seul. Retirer puis reposer rend exactement le même fichier.
LINE_RE = re.compile(r'^[ \t]*' + re.escape(START) + r'.*?' + re.escape(END) + r'\n', re.S | re.M)
INLINE_RE = re.compile(re.escape(START) + r'.*?' + re.escape(END), re.S)

BENEFIT = {
    'article_end': 'Retrouvez nos guides terrassement en priorité dans Google, Discover et ses résumés IA.',
    'about': 'Suivez STP Terrassement dans Google : nos guides de prix et nos conseils de chantier '
             'apparaîtront en priorité dans vos recherches, dans Discover et dans les résumés IA.',
}
# mesuré dans Edge le 3 décembre 2026 : sans script-src, publisher.mjs est bloqué (repli sur le
# lien) ; sans frame-src, l'iframe de service de Google l'est. connect-src n'est pas nécessaire :
# les échanges passent par cette iframe et par la fenêtre de Google, qui ont leur propre CSP.
CSP_NEED = {'script-src': 'https://news.google.com', 'frame-src': 'https://news.google.com'}


def button(placement):
    return (f'<a class="gfav" href="{DEEPLINK}" data-gfav data-placement="{placement}" rel="noopener" target="_blank">'
            f'<i class="fa-brands fa-google" aria-hidden="true"></i> {LABEL}</a>')


def aside(placement, indent):
    return (f'{indent}{START}\n'
            f'{indent}<aside class="gfav-box" aria-label="Favoris Google">\n'
            f'{indent}    <p>{BENEFIT[placement]}</p>\n'
            f'{indent}    {button(placement)}\n'
            f'{indent}</aside>\n'
            f'{indent}{END}\n')


def strip(t):
    return INLINE_RE.sub('', LINE_RE.sub('', t))


def last_article_content_end(t):
    """Position du </div> qui ferme le dernier .article-content avant </main> (None si absent)."""
    main_end = t.rfind('</main>')
    if main_end == -1:
        return None
    start = t.rfind('<div class="article-content"', 0, main_end)
    if start == -1:
        return None
    depth, i = 0, start
    tag = re.compile(r'<(/?)div\b[^>]*>', re.I)
    for m in tag.finditer(t, start):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return m.start() if m.start() < main_end else None
    return None


def with_csp(t):
    m = re.search(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")', t)
    if not m:
        return t
    parts = [d.strip() for d in m.group(2).split(';')]
    for name, src in CSP_NEED.items():
        for k, d in enumerate(parts):
            toks = d.split()
            if toks and toks[0] == name:
                if src not in toks:
                    toks = [x for x in toks if x != "'none'"] + [src]
                    parts[k] = ' '.join(toks)
                break
        else:
            parts.insert(len(parts) - 1, f'{name} {src}')
    return t[:m.start(2)] + '; '.join(parts) + t[m.end(2):]


def build(path, t):
    rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
    pre = '../' if rel.startswith('blog/') else ''
    # une partie des pages est en CRLF sur le disque : on travaille en LF, on rend la fin de ligne d'origine
    crlf = '\r\n' in t
    out = strip(t.replace('\r\n', '\n'))

    # 1. pied de page : après le dernier lien de la ligne des liens légaux
    m = None
    for m in re.finditer(r'<p class="legal-links">.*?</p>', out, re.S):
        pass
    if not m:
        return t, []  # page utilitaire sans pied de page (404, vérification)
    seg = m.group(0)
    cut = m.start() + seg.rfind('</a>') + len('</a>')
    footer = f'{START} &bull; <a href="{DEEPLINK}" data-placement="footer" rel="noopener" target="_blank">{LABEL}</a>{END}'
    out = out[:cut] + footer + out[cut:]
    placed = ['footer']

    # 2-3. encadré de fin de guide / de « Qui sommes-nous »
    placement = 'article_end' if rel.startswith('blog/') else 'about' if rel == 'qui-sommes-nous.html' else None
    if placement:
        pos = last_article_content_end(out)
        if pos is None:
            raise SystemExit(f'{rel}: pas de .article-content avant </main> — encadré favoris impossible à placer')
        line = out.rfind('\n', 0, pos) + 1
        indent = re.match(r'[ \t]*', out[line:]).group(0) + '    '
        if out[line:pos].strip():  # </div> en fin de ligne de contenu : on ouvre une ligne
            out = out[:pos] + '\n' + out[pos:]
            line = pos + 1
        out = out[:line] + aside(placement, indent) + out[line:]
        placed.append(placement)

    # 4. le module, juste après js/track.js (même emplacement sur toutes les pages)
    m = re.search(r'^([ \t]*)<script src="(?:\.\./)?js/track\.js" defer></script>\n', out, re.M)
    if not m:
        raise SystemExit(f'{rel}: js/track.js introuvable — module favoris impossible à placer')
    out = out[:m.end()] + f'{m.group(1)}{START}<script type="module" src="{pre}js/gfav.js"></script>{END}\n' + out[m.end():]

    # 5. CSP
    out = with_csp(out)
    return (out.replace('\n', '\r\n') if crlf else out), placed


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    files = sorted(glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'blog', '*.html')))
    drift, counts = [], {}
    for f in files:
        with open(f, encoding='utf-8', newline='') as fh:
            t = fh.read()
        out, placed = build(f, t)
        for p in placed:
            counts[p] = counts.get(p, 0) + 1
        if out != t:
            drift.append(os.path.relpath(f, ROOT))
            if mode == '--write':
                with open(f, 'w', encoding='utf-8', newline='') as fh:
                    fh.write(out)
    print('emplacements :', ', '.join(f'{k} {v}' for k, v in counts.items()))
    print(f'{len(drift)} page(s) {"mise(s) à jour" if mode == "--write" else "à mettre à jour"}')
    if mode == '--check' and drift:
        for d in drift[:20]:
            print('  ', d)
        print('lancer : python scripts/build-google-favorites.py --write')
        sys.exit(1)


if __name__ == '__main__':
    main()
