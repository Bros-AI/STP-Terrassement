#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""dateModified generator — la date de mise a jour des pages, derivee de git.

53 pages annoncaient un `dateModified` anterieur a leur derniere modification reelle : un
guide retouche le 7 octobre declarait le 31 aout. C'est un signal de fraicheur faux, et il
compte deux fois - Google s'en sert pour decider de reexplorer, et les moteurs de reponse
pour arbitrer entre deux sources qui se contredisent sur un prix.

La date est celle du dernier commit ayant modifie la page EN DEHORS de son bloc
<!-- critical:start -->…<!-- critical:end -->, exactement comme le <lastmod> du sitemap :
une reconstruction de CSS critique ne rend pas un contenu plus frais, et gonfler la date
a chaque build detruirait la confiance dans le signal aussi surement que de la laisser
perimee.

La ligne visible "Mis a jour le …" des guides est alignee sur la meme date, ainsi que le
bandeau "Derniere mise a jour : <Mois> <annee>" des hubs de l'ancien gabarit.

Usage :
  python scripts/build-dates.py            # apercu
  python scripts/build-dates.py --write    # applique
  python scripts/build-dates.py --check    # CI : non nul si une date a derive
"""
import datetime as dt
import glob
import html
import importlib.util
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {'404.html', 'avis.html', 'v38cnl93ujw3zgpz916ykx807t2c3v.html'}
SKIP |= set(json.load(open(os.path.join(ROOT, 'scripts', 'redirects.json'), encoding='utf-8')))  # pages fusionnées (redirections), voir redirects.json
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
        'septembre', 'octobre', 'novembre', 'décembre']

# on reutilise la datation du sitemap plutot que de la reecrire : une seule definition
# de "quand cette page a-t-elle vraiment change"
_spec = importlib.util.spec_from_file_location(
    'build_sitemap', os.path.join(ROOT, 'scripts', 'build-sitemap.py'))
_bs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_bs)


def first_published(p, fallback):
    """Date du commit qui a ajoute la page ; a defaut (page pas encore suivie), `fallback`."""
    out = _bs.git('log', '--diff-filter=A', '--format=%cs', '--', p).split()
    return out[-1] if out else fallback


def ensure_page_dates(p, t, want):
    """Toute page porte une date lisible par machine ET par un lecteur.

    124 pages de service et de ville n'en avaient aucune : ni dateModified, ni ligne visible -
    seul le sitemap disait quand leurs prix avaient ete revus. On pose un noeud WebPage (ou on
    complete le noeud #webpage existant) et une ligne « Page mise a jour le » avant </main>.
    Idempotent : une page deja equipee n'est pas touchee.
    """
    url = 'https://stp-terrassement.com/' + ('' if p == 'index.html' else p)
    if '"dateModified"' not in t:
        pub = first_published(p, want)
        own = re.search(r'^([ \t]*)"@id":\s*"' + re.escape(url) + r'#webpage",[ \t]*$', t, re.M)
        if own:  # ContactPage, CollectionPage… : le noeud existe, on le complete
            ind = own.group(1)
            t = (t[:own.end()] + '\n' + ind + f'"datePublished": "{pub}",' + '\n' + ind
                 + f'"dateModified": "{want}",' + t[own.end():])
        else:
            title = html.unescape(re.search(r'<title>(.*?)</title>', t, re.S).group(1).strip())
            node = {'@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#webpage',
                    'url': url, 'name': title, 'inLanguage': 'fr-FR',
                    'isPartOf': {'@id': 'https://stp-terrassement.com/#website'}}
            if f'"{url}#service"' in t:
                node['about'] = {'@id': url + '#service'}
            node['datePublished'] = pub
            node['dateModified'] = want
            body = json.dumps(node, ensure_ascii=False, indent=2).replace('\n', '\n    ')
            block = '    <script type="application/ld+json">\n    ' + body + '\n    </script>\n'
            i = t.find('</head>')
            t = t[:i] + block + t[i:]
    if not re.search(r'Mis (?:&agrave;|à) jour le|Derni(?:&egrave;|è)re mise (?:&agrave;|à) jour|page-updated', t):
        i = t.rfind('</main>')
        if i > 0:
            t = (t[:i] + '<p class="page-updated"><i class="fa-solid fa-calendar-check"></i> Page mise à jour le '
                 + f'<time datetime="{want}">{want}</time></p>' + '\n' + t[i:])
    return t


def main():
    write = '--write' in sys.argv
    os.chdir(ROOT)
    pages = [f.replace(os.sep, '/') for f in sorted(glob.glob('*.html') + glob.glob('blog/*.html'))
             if os.path.basename(f) not in SKIP]
    dates = _bs.content_dates(pages)

    changed = []
    for p in pages:
        want = dates[p]
        t = open(p, encoding='utf-8').read()
        orig = t

        t = ensure_page_dates(p, t, want)

        # 1. schema.org dateModified (jamais anterieur a datePublished)
        pub = re.search(r'"datePublished":\s*"([^"]{10})', t)
        eff = max(want, pub.group(1)) if pub else want
        t = re.sub(r'("dateModified":\s*")[^"]{10}', lambda m: m.group(1) + eff, t)

        # 2. la ligne visible des guides, pour que l'affiche et le balisage concordent
        y, mo, d = eff.split('-')
        human = f'{int(d)} {MOIS[int(mo) - 1]} {y}'
        t = re.sub(r'(fa-calendar"></i>\s*Mis (?:&agrave;|à) jour le )[^<]*',
                   lambda m: m.group(1) + human, t)

        # 3. le bandeau des hubs de l'ancien gabarit ("Dernière mise à jour : Mars 2026") : il
        # affichait mars sur des pages reecrites en octobre, en contradiction avec le sitemap.
        # Ancre sur l'icone fa-calendar-check : la date de la politique de confidentialite
        # (changement de fond, choisie a la main) n'a pas cette icone et reste hors champ.
        month_year = f'{MOIS[int(mo) - 1].capitalize()} {y}'
        t = re.sub(r'(fa-calendar-check[^"]*"></i>\s*Derni(?:&egrave;|è)re mise (?:&agrave;|à) jour : )[^<\r\n]*',
                   lambda m: m.group(1) + month_year, t)

        # 4. la ligne de pied de page des pages de service et de ville
        t = re.sub(r'(<p class="page-updated">.*?<time datetime=")[^"]*(">)[^<]*',
                   lambda m: m.group(1) + eff + m.group(2) + human, t)

        if t != orig:
            old = re.search(r'"dateModified":\s*"([^"]{10})', orig)
            changed.append((p, old.group(1) if old else '?', eff))
            if write:
                open(p, 'w', encoding='utf-8', newline='').write(t)

    for p, old, new in changed[:12]:
        print(f'  {p[:52]:52} {old} -> {new}')
    if len(changed) > 12:
        print(f'  … {len(changed) - 12} de plus')
    print(f'\nbuild-dates: {len(pages)} pages | {len(changed)} date(s) a corriger')
    if write:
        print(f'  {len(changed)} page(s) ecrite(s)')
    if '--check' in sys.argv and changed:
        print('FAIL: des dateModified ont derive — run scripts/build-dates.py --write')
        return 1
    if not write and changed:
        print('  (dry run — relancer avec --write)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
