#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bloc « question, chiffre, tableau » des pages service, GENERE depuis tarifs.json.

Trois hubs (terrassement, VRD, demolition) repondaient au prix dans leur FAQ mais ne
portaient aucun tableau : le lecteur devait ouvrir la grille pour comparer deux postes.
Ce generateur pose, juste avant la FAQ, un titre en forme de question, une premiere
phrase qui donne le chiffre, et un tableau des postes de la grille qui concernent la page.

Aucun prix n'est ecrit ici : le script ne connait que le LIBELLE des lignes de
tarifs.json (lui-meme derive de tarifs-terrassement-2026.html par build-price-data.py).
Un libelle introuvable arrete le script : une ligne renommee dans la grille ne peut pas
laisser un prix perime sur une page service.

Ordre : apres build-price-data.py --write, avant build-dates.py.

Usage :
  python scripts/build-service-prices.py            # apercu
  python scripts/build-service-prices.py --write    # applique
  python scripts/build-service-prices.py --check    # CI : non nul si un bloc a derive
"""
import html
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
START = '<!-- prix-grille:start -->'
END = '<!-- prix-grille:end -->'
ANCHOR = '<!-- FAQ Section'
DOMAIN = 'https://stp-terrassement.com/'
GRID = 'tarifs-terrassement-2026.html'
UNITS = {'m³': '/m³', 'm²': '/m²', 'ml': '/ml', 'forfait': '', 'u': '/unité',
         'jour': '/jour', 'heure': '/heure'}

# page -> identifiant d'ancre, question, phrase d'ouverture ({0}, {1}… = prix de la ligne de ce rang),
# legende du tableau, lignes (libelle exact dans tarifs.json, libelle affiche, remarque)
PAGES = {
    'terrassement.html': {
        'id': 'combien-coute-un-terrassement',
        'question': 'Combien coûte un terrassement en {annee}&nbsp;?',
        'lead': ('Un terrassement coûte <strong>{0} en terrain plat et en sol meuble</strong>, {1} en '
                 'terrain en pente et {2} dans le rocher, au brise-roche. L\'évacuation des déblais '
                 's\'ajoute&nbsp;: {6} pour une décharge à moins de 10&nbsp;km.'),
        'caption': 'Terrassement&nbsp;: prix par poste ({annee}, TTC, Bouches-du-Rhône)',
        'rows': [
            ('Terrassement terrain plat, sol meuble', 'Terrassement en terrain plat, sol meuble', 'Terre, limon, remblai'),
            ('Terrassement terrain en pente', 'Terrassement en terrain en pente', 'Talus et plateformes à créer'),
            ('Terrassement sol rocheux (BRH)', 'Terrassement en sol rocheux, au brise-roche', 'Calcaire, fréquent autour d\'Aix et de Marseille'),
            ('Décaissement / mise à niveau', 'Décaissement, mise à niveau', 'Allée, terrasse, plateforme'),
            ('Nivellement simple (réglage de surface)', 'Nivellement simple', 'Réglage de surface, sans apport'),
            ('Décapage de terre végétale (15 à 25 cm)', 'Décapage de la terre végétale, 15 à 25&nbsp;cm', 'Terre gardée pour les finitions'),
            ('Évacuation de déblais inertes, chargement + transport + ISDI, décharge à moins de 10 km',
             'Évacuation des déblais, décharge à moins de 10&nbsp;km', 'Chargement, transport et mise en décharge'),
        ],
    },
    'vrd-assainissement.html': {
        'id': 'combien-coutent-les-travaux-de-vrd',
        'question': 'Combien coûtent des travaux de VRD en {annee}&nbsp;?',
        'lead': ('Une tranchée de réseaux coûte <strong>{0} en terre ordinaire</strong> et {1} dans le '
                 'calcaire. Le raccordement de la partie privée au tout-à-l\'égout revient à {3}, et la '
                 'viabilisation complète d\'un terrain à {4}, hors taxe de raccordement.'),
        'caption': 'VRD et assainissement&nbsp;: prix par ouvrage ({annee}, TTC, Bouches-du-Rhône)',
        'rows': [
            ('Tranchée 0,80 m en terre ordinaire', 'Tranchée de 0,80&nbsp;m en terre ordinaire', 'Ouverture, lit de pose, remblai'),
            ('Tranchée 0,80 m en sol calcaire / rocheux (BRH)', 'Tranchée de 0,80&nbsp;m en sol calcaire, au brise-roche', 'Sol dur, cadence plus lente'),
            ('Tranchée commune multi-réseaux', 'Tranchée commune à plusieurs réseaux', 'Eau, électricité, télécom superposés'),
            ('Raccordement au tout-à-l\'égout, partie privée seule', 'Raccordement au tout-à-l\'égout, partie privée', 'De la maison à la limite de propriété'),
            ('Viabilisation complète (eau, électricité, assainissement collectif, télécom), hors PFAC',
             'Viabilisation complète d\'un terrain', 'Eau, électricité, assainissement collectif, télécom'),
            ('Fosse toutes eaux + épandage (ANC, posé TTC)', 'Fosse toutes eaux et épandage, posés', 'Quand aucun réseau collectif ne dessert la parcelle'),
            ('Drain périphérique de maison neuve, en fouille ouverte', 'Drain périphérique de maison neuve', 'Fouille encore ouverte'),
        ],
    },
    'demolition.html': {
        'id': 'combien-coute-une-demolition',
        'question': 'Combien coûte une démolition en {annee}&nbsp;?',
        'lead': ('Démolir une maison coûte <strong>{0} de surface pour une construction en parpaings de '
                 'plain-pied</strong> et {1} pour une maison en pierre, soit {2} pour 100&nbsp;m². '
                 'Une dalle béton non armée se démolit pour {3}.'),
        'caption': 'Démolition&nbsp;: prix par ouvrage ({annee}, TTC, Bouches-du-Rhône)',
        'rows': [
            ('Maison en parpaings de plain-pied', 'Maison en parpaings de plain-pied', 'Au m² de surface au sol'),
            ('Maison en pierre', 'Maison en pierre', 'Murs épais, tri des pierres'),
            ('Maison 100 m² (budget total)', 'Maison de 100&nbsp;m², budget total', 'Démolition et évacuation'),
            ('Dalle béton non armée 8 à 12 cm', 'Dalle béton non armée, 8 à 12&nbsp;cm', 'Terrasse, allée'),
            ('Dalle béton armée 15 à 20 cm', 'Dalle béton armée, 15 à 20&nbsp;cm', 'Ferraillage à découper'),
            ('Démolition d\'un mur de clôture en parpaing, évacuation comprise', 'Mur de clôture en parpaings', 'Évacuation comprise'),
            ('Repérage amiante avant démolition', 'Repérage amiante avant démolition', 'Réalisé par un diagnostiqueur, avant les travaux'),
        ],
    },
}


def num(x):
    """25.0 -> '25' ; 4.5 -> '4,50' ; 16000.0 -> '16 000' (espace insecable entre les milliers)."""
    if float(x).is_integer():
        s = f'{int(x):,}'.replace(',', '&nbsp;')
    else:
        s = f'{x:.2f}'.replace('.', ',')
    return s


def price(row):
    unit = UNITS.get(row['unite'], '/' + row['unite'])
    return f'{num(row["min"])} à {num(row["max"])}&nbsp;€{html.escape(unit)}'


def block(page, cfg, data):
    by_label = {r['prestation']: r for r in data['prestations']}
    annee = data['annee_tarifaire']
    rows, prices = [], []
    for label, shown, note in cfg['rows']:
        if label not in by_label:
            sys.exit(f'{page}: ligne absente de tarifs.json : "{label}"')
        r = by_label[label]
        p = price(r)
        prices.append(p)
        guide = r.get('guide', '')
        if guide.startswith(DOMAIN):
            shown = f'<a href="{guide[len(DOMAIN):]}">{shown}</a>'
        rows.append(f'<tr><td>{shown}</td><td>{p}</td><td>{note}</td></tr>')
    ind = ' ' * 16
    lines = [
        START,
        '<div class="section u-x6 article-content">',
        f'<h2 id="{cfg["id"]}">{cfg["question"].format(annee=annee)}</h2>',
        f'<p>{cfg["lead"].format(*prices)}</p>',
        '<table class="price-table" tabindex="0">',
        f'<caption>{cfg["caption"].format(annee=annee)}</caption>',
        '<thead><tr><th scope="col">Poste</th><th scope="col">Prix</th><th scope="col">Précision</th></tr></thead>',
        '<tbody>',
        *rows,
        '</tbody>',
        '</table>',
        f'<p>Ces prix sont ceux de notre <a href="{GRID}">grille de tarifs {annee}</a>, relevés dans les '
        'Bouches-du-Rhône. Le sol et l\'accès décident du prix ferme&nbsp;: il est donné après une visite.</p>',
        '</div>',
        END,
    ]
    return '\n'.join(ind + l for l in lines).lstrip()


def main():
    write, check = '--write' in sys.argv, '--check' in sys.argv
    os.chdir(ROOT)
    data = json.load(open('tarifs.json', encoding='utf-8'))
    drift = 0
    for page, cfg in PAGES.items():
        t = open(page, encoding='utf-8', newline='').read()
        nl = '\r\n' if '\r\n' in t else '\n'   # le depot est en LF, la copie Windows en CRLF
        new = block(page, cfg, data).replace('\n', nl)
        if START in t:
            a, b = t.index(START), t.index(END) + len(END)
            out = t[:a] + new + t[b:]
        else:
            a = t.find(ANCHOR)
            if a < 0:
                sys.exit(f'{page}: repere "{ANCHOR}" introuvable')
            out = t[:a] + new + nl + nl + ' ' * 16 + t[a:]
        if out != t:
            drift += 1
            print(f'{"WRITE" if write else "DRIFT"} {page}')
            if write:
                open(page, 'w', encoding='utf-8', newline='').write(out)
        else:
            print(f'OK    {page}')
    if check and drift:
        print(f'build-service-prices: {drift} bloc(s) a regenerer (--write)')
        return 1
    if not write and not check:
        print('--- DRY RUN (--write pour appliquer)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
