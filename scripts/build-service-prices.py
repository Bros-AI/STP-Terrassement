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

Pages ville (54e passe) : 81 pages « prestation + commune » sur 103 n'avaient ni tableau
ni titre en forme de question. Le meme bloc y est pose, par FAMILLE de page (FAMILIES) :
la question nomme la commune, la premiere phrase donne le chiffre, le tableau reprend les
trois ou quatre lignes de la grille qui concernent la prestation. Les prix sont ceux du
departement : la phrase le dit (« comme dans le reste des Bouches-du-Rhone »), elle ne
pretend pas a un prix propre a la commune. Une page ville qui porte deja un tableau a elle
n'est pas touchee.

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


# Pages ville : « <famille>-<commune>.html ». Commune -> (nom, « a Nom » tel qu'on l'ecrit).
VILLES = {
    'aix-en-provence': 'à Aix-en-Provence', 'marseille': 'à Marseille', 'aubagne': 'à Aubagne',
    'bouc-bel-air': 'à Bouc-Bel-Air', 'gardanne': 'à Gardanne', 'marignane': 'à Marignane',
    'salon-de-provence': 'à Salon-de-Provence', 'vitrolles': 'à Vitrolles', 'fuveau': 'à Fuveau',
    'trets': 'à Trets', 'pertuis': 'à Pertuis', 'simiane-collongue': 'à Simiane-Collongue',
    'cabries': 'à Cabriès', 'les-milles': 'aux Milles', 'luynes': 'à Luynes', 'peynier': 'à Peynier',
    'meyreuil': 'à Meyreuil', 'venelles': 'à Venelles', 'eguilles': 'à Éguilles',
}
L_PLAT = 'Terrassement terrain plat, sol meuble'
L_ROC = 'Terrassement sol rocheux (BRH)'
L_EVAC = 'Évacuation de déblais inertes, chargement + transport + ISDI, décharge à moins de 10 km'
L_TR = 'Tranchée 0,80 m en terre ordinaire'
L_TRC = 'Tranchée 0,80 m en sol calcaire / rocheux (BRH)'
L_EGOUT = 'Raccordement au tout-à-l\'égout, partie privée seule'
L_EGOUT_T = 'Raccordement au tout-à-l\'égout, budget complet (partie privée + branchement public + PFAC)'
L_VIAB = 'Viabilisation complète (eau, électricité, assainissement collectif, télécom), hors PFAC'
L_ENR = 'Enrobé à chaud noir, posé (hors préparation)'
# famille -> ce qu'on chiffre (dans la question), phrase d'ouverture, lignes (libelle de tarifs.json, libelle affiche)
FAMILIES = {
    'terrassement': ('un terrassement', 'un terrassement coûte <strong>{0} en terrain plat et en sol meuble</strong>, {1} en terrain en pente et {2} dans le rocher. L\'évacuation des déblais s\'ajoute&nbsp;: {3}.',
        [(L_PLAT, 'Terrain plat, sol meuble'), ('Terrassement terrain en pente', 'Terrain en pente'), (L_ROC, 'Sol rocheux, au brise-roche'), (L_EVAC, 'Évacuation des déblais, décharge à moins de 10&nbsp;km')]),
    'terrassement-piscine': ('le terrassement d\'une piscine', 'le terrassement d\'une piscine de 8&nbsp;×&nbsp;4&nbsp;m coûte <strong>{1} en sol meuble</strong>, {0} pour un bassin de 6&nbsp;×&nbsp;3&nbsp;m et {2} pour 10&nbsp;×&nbsp;5&nbsp;m. Dans le rocher, la fouille se compte au volume&nbsp;: {3}.',
        [('Terrassement piscine 6x3 m, sol meuble', 'Piscine 6&nbsp;×&nbsp;3&nbsp;m, sol meuble'), ('Terrassement piscine 8x4 m, sol meuble', 'Piscine 8&nbsp;×&nbsp;4&nbsp;m, sol meuble'), ('Terrassement piscine 10x5 m, sol meuble', 'Piscine 10&nbsp;×&nbsp;5&nbsp;m, sol meuble'), (L_ROC, 'Fouille en sol rocheux, au brise-roche')]),
    'enrobe': ('un enrobé', 'un enrobé à chaud noir coûte <strong>{0} posé</strong>, hors préparation du support&nbsp;; {1} en enrobé coloré et {2} en enrobé drainant. Une allée de garage de 30&nbsp;m² revient à {3}, préparation comprise.',
        [(L_ENR, 'Enrobé à chaud noir, posé'), ('Enrobé coloré, posé', 'Enrobé coloré, posé'), ('Enrobé drainant, posé', 'Enrobé drainant, posé'), ('Allée de garage 30 m² en enrobé (budget total TTC)', 'Allée de garage de 30&nbsp;m², budget total')]),
    'goudronnage': ('un goudronnage', 'un goudronnage bicouche coûte <strong>{0}</strong>, soit {1} pour une allée de 100&nbsp;m². Un enrobé à chaud, plus durable, revient à {2}.',
        [('Goudronnage bicouche économique', 'Goudronnage bicouche'), ('Allée goudronnée 100 m² (budget total)', 'Allée goudronnée de 100&nbsp;m², budget total'), (L_ENR, 'Enrobé à chaud noir, posé')]),
    'demolition': ('une démolition', 'démolir une maison en parpaings de plain-pied coûte <strong>{0} de surface au sol</strong>, {1} pour une maison en pierre, soit {2} pour 100&nbsp;m². Une dalle béton non armée se démolit pour {3}.',
        [('Maison en parpaings de plain-pied', 'Maison en parpaings de plain-pied'), ('Maison en pierre', 'Maison en pierre'), ('Maison 100 m² (budget total)', 'Maison de 100&nbsp;m², budget total'), ('Dalle béton non armée 8 à 12 cm', 'Dalle béton non armée, 8 à 12&nbsp;cm')]),
    'amenagement-exterieur': ('un aménagement extérieur', 'une allée en enrobé à chaud coûte <strong>{0} posée</strong>, hors préparation, des pavés béton {1} et un gravier sur géotextile {2}. Un enrochement paysager se compte au mètre&nbsp;: {3}.',
        [(L_ENR, 'Enrobé à chaud noir, posé'), ('Pavés béton 6 cm, fournis et posés (hors terrassement)', 'Pavés béton de 6&nbsp;cm, fournis et posés'), ('Gravier sur géotextile, fourni-posé', 'Gravier sur géotextile'), ('Enrochement paysager', 'Enrochement paysager')]),
    'vrd-assainissement': ('des travaux de VRD', 'une tranchée de réseaux coûte <strong>{0} en terre ordinaire</strong> et {1} dans le calcaire. Le raccordement de la partie privée au tout-à-l\'égout revient à {2}, et la viabilisation complète d\'un terrain à {3}.',
        [(L_TR, 'Tranchée de 0,80&nbsp;m en terre ordinaire'), (L_TRC, 'Tranchée de 0,80&nbsp;m en sol calcaire'), (L_EGOUT, 'Raccordement au tout-à-l\'égout, partie privée'), (L_VIAB, 'Viabilisation complète d\'un terrain')]),
    'viabilisation-terrain': ('la viabilisation d\'un terrain', 'viabiliser un terrain coûte <strong>{0}</strong> pour l\'eau, l\'électricité, l\'assainissement collectif et le télécom, hors taxe de raccordement. Dans ce total, le branchement d\'eau potable pèse {1} et le raccordement électrique à moins de 30&nbsp;m {2}.',
        [(L_VIAB, 'Viabilisation complète'), ('Raccordement eau potable, nouveau branchement (budget complet)', 'Branchement d\'eau potable'), ('Raccordement Enedis, moins de 30 m (facture Enedis 1 903,68 € TTC + travaux privés)', 'Raccordement électrique, moins de 30&nbsp;m'), (L_EGOUT_T, 'Raccordement au tout-à-l\'égout, budget complet')]),
    'raccordement-tout-egout': ('un raccordement au tout-à-l\'égout', 'se raccorder au tout-à-l\'égout coûte <strong>{0} au total</strong>, partie privée, branchement public et taxe compris&nbsp;; la partie privée seule revient à {1}. Si la maison est en contrebas du réseau, un poste de relevage ajoute {2}.',
        [(L_EGOUT_T, 'Budget complet'), (L_EGOUT, 'Partie privée seule'), ('Poste de relevage individuel, posé', 'Poste de relevage, posé'), (L_TR, 'Tranchée de 0,80&nbsp;m en terre ordinaire')]),
    'fondations-maison': ('des fondations de maison', 'des semelles filantes coûtent <strong>{0}</strong> et un radier {1}. Sur un sol argileux, des micropieux reviennent à {2} l\'unité. L\'étude de sol G2 qui en décide coûte {3}.',
        [('Semelles filantes de fondation', 'Semelles filantes'), ('Radier (dalle portée)', 'Radier'), ('Micropieux (par micropieu de 6 à 12 m, hors amenée de la foreuse)', 'Micropieu de 6 à 12&nbsp;m'), ('Étude de sol G2 AVP (avant-projet)', 'Étude de sol G2 avant-projet')]),
    'enrochement': ('un enrochement', 'un enrochement paysager coûte <strong>{0}</strong> et un enrochement de soutènement {1}. Un mur de soutènement, tous procédés confondus, revient à {2} de parement.',
        [('Enrochement paysager', 'Enrochement paysager'), ('Enrochement de soutènement', 'Enrochement de soutènement'), ('Mur de soutènement (enrochement, gabions, béton banché)', 'Mur de soutènement, au m² de parement')]),
    'mur-soutenement': ('un mur de soutènement', 'un mur de soutènement coûte <strong>{0} de parement</strong>, en enrochement, en gabions ou en béton banché. En enrochement seul, comptez {1}. Le drain posé derrière le mur revient à {2}.',
        [('Mur de soutènement (enrochement, gabions, béton banché)', 'Mur de soutènement, au m² de parement'), ('Enrochement de soutènement', 'Enrochement de soutènement'), ('Drain périphérique de maison neuve, en fouille ouverte', 'Drain en fouille ouverte')]),
    'location-engins': ('la location d\'un engin avec chauffeur', 'une mini-pelle de 1,5 à 3&nbsp;t avec chauffeur coûte <strong>{0}</strong>, contre {1} en location nue. Un tractopelle avec chauffeur se loue {2}. Le transport de l\'engin s\'ajoute&nbsp;: {3}.',
        [('Mini-pelle 1,5 à 3 t, avec chauffeur', 'Mini-pelle de 1,5 à 3&nbsp;t, avec chauffeur'), ('Mini-pelle 1,5 à 3 t, location nue', 'Mini-pelle de 1,5 à 3&nbsp;t, location nue'), ('Tractopelle avec chauffeur', 'Tractopelle avec chauffeur'), ('Transport porte-engin aller-retour, engin jusqu\'à 5 t (moins de 30 km)', 'Transport de l\'engin, aller-retour')]),
    'drainage-terrain': ('le drainage d\'un terrain', 'un drain périphérique coûte <strong>{0} autour d\'une maison neuve</strong>, fouille encore ouverte, et {1} autour d\'une maison existante. Un puits perdu pour les eaux de pluie revient à {2}.',
        [('Drain périphérique de maison neuve, en fouille ouverte', 'Drain, maison neuve'), ('Drain périphérique autour d\'une maison existante', 'Drain, maison existante'), ('Puits perdu busé Ø1 m, 2 à 3 m de profondeur', 'Puits perdu de 2 à 3&nbsp;m')]),
    'decaissement-terrain': ('un décaissement', 'un décaissement coûte <strong>{0}</strong>, hors évacuation. L\'évacuation des déblais ajoute {1}, et le décapage préalable de la terre végétale {2}.',
        [('Décaissement / mise à niveau', 'Décaissement, mise à niveau'), (L_EVAC, 'Évacuation des déblais, décharge à moins de 10&nbsp;km'), ('Décapage de terre végétale (15 à 25 cm)', 'Décapage de la terre végétale')]),
    'nivellement-terrain': ('un nivellement de terrain', 'un nivellement simple coûte <strong>{0}</strong>, sans apport de matériaux. S\'il faut décaisser, comptez {1}&nbsp;; s\'il faut remblayer, {2} de terre fournie et livrée.',
        [('Nivellement simple (réglage de surface)', 'Nivellement simple'), ('Décaissement / mise à niveau', 'Décaissement, mise à niveau'), ('Remblai en terre saine, fourni-livré', 'Remblai en terre saine, livré')]),
    'assainissement-individuel': ('un assainissement individuel', 'une fosse toutes eaux avec épandage coûte <strong>{0} posée</strong>, un filtre compact {1} et une micro-station {2}. La filière est fixée par l\'étude de sol et validée par le SPANC.',
        [('Fosse toutes eaux + épandage (ANC, posé TTC)', 'Fosse toutes eaux et épandage'), ('Filtre compact (ANC, posé TTC)', 'Filtre compact'), ('Micro-station 5 EH (ANC, posée TTC)', 'Micro-station 5 EH')]),
    'paves-autobloquants': ('des pavés autobloquants', 'des pavés béton de 6&nbsp;cm coûtent <strong>{0} fournis et posés</strong>, hors terrassement, et {1} en 8&nbsp;cm pour une surface carrossable. Les bordures qui les tiennent reviennent à {2}.',
        [('Pavés béton 6 cm, fournis et posés (hors terrassement)', 'Pavés béton de 6&nbsp;cm'), ('Pavés béton 8 cm carrossables, fournis et posés', 'Pavés béton de 8&nbsp;cm, carrossables'), ('Bordures béton P1 / T2, posées', 'Bordures béton, posées')]),
    'bordures-caniveaux': ('des bordures', 'des bordures béton coûtent <strong>{0} posées</strong>. Elles tiennent le revêtement qui suit&nbsp;: {1} pour des pavés carrossables, {2} pour un enrobé à chaud.',
        [('Bordures béton P1 / T2, posées', 'Bordures béton P1 ou T2, posées'), ('Pavés béton 8 cm carrossables, fournis et posés', 'Pavés béton de 8&nbsp;cm'), (L_ENR, 'Enrobé à chaud noir, posé')]),
}
FAMILIES['demolition-maison'] = FAMILIES['demolition']
FAMILIES['terrassement-terrain-constructible'] = FAMILIES['viabilisation-terrain']


def faq_pos(t):
    """Ou commence le bloc FAQ d'une page : son commentaire s'il en a un, sinon sa <div>.

    Les pages ville n'ont pas toutes le meme commentaire (« FAQ Section », « FAQ », ou aucun) ;
    toutes ont le titre a pictogramme « fa-circle-question » dans une <div class="section …">.
    """
    a = t.find(ANCHOR)
    if a >= 0:
        return a
    # a partir du <body> : le CSS critique de l'en-tete nomme aussi ce pictogramme
    h = t.find('fa-circle-question', max(0, t.find('<body')))
    if h < 0:
        return -1
    d = t.rfind('<div class="section', 0, h)
    if d < 0:
        return -1
    c = t.rfind('<!--', 0, d)
    if c >= 0 and 'FAQ' in t[c:d] and t[c:d].rstrip().endswith('-->'):
        return c
    return d


def city_pages():
    """(page, famille, « a Commune », slug) pour chaque page ville d'une famille connue, par ordre de nom."""
    out = []
    for f in sorted(os.listdir('.')):
        if not f.endswith('.html'):
            continue
        stem = f[:-5]
        for slug, at in VILLES.items():
            if stem.endswith('-' + slug) and stem[:-len(slug) - 1] in FAMILIES:
                out.append((f, stem[:-len(slug) - 1], at, slug))
                break
    return out


def city_cfg(family, at, slug):
    what, lead, rows = FAMILIES[family]
    town = at.split(' ', 1)[1]
    return {
        'id': f'prix-{family}-{slug}',
        'question': f'Combien coûte {what} {at} en {{annee}}&nbsp;?',
        'lead': f'{at[0].upper()}{at[1:]} comme dans le reste des Bouches-du-Rhône, {lead}',
        'caption': f'{what[0].upper()}{what[1:]} {at}&nbsp;: prix {{annee}} (TTC)',
        'rows': [(label, shown, '') for label, shown in rows],
        'town': town,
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
        rows.append(f'<tr><td>{shown}</td><td>{p}</td><td>{note}</td></tr>' if not cfg.get('town') else f'<tr><td>{shown}</td><td>{p}</td></tr>')
    ind = ' ' * 16
    lines = [
        START,
        '<div class="section u-x6 article-content">',
        f'<h2 id="{cfg["id"]}">{cfg["question"].format(annee=annee)}</h2>',
        f'<p>{cfg["lead"].format(*prices)}</p>',
        '<table class="price-table" tabindex="0">',
        f'<caption>{cfg["caption"].format(annee=annee)}</caption>',
        ('<thead><tr><th scope="col">Poste</th><th scope="col">Prix</th><th scope="col">Précision</th></tr></thead>' if not cfg.get('town')
         else '<thead><tr><th scope="col">Poste</th><th scope="col">Prix</th></tr></thead>'),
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
    targets = list(PAGES.items())
    for page, family, at, slug in city_pages():
        t = open(page, encoding='utf-8', newline='').read()
        outside = t if START not in t else t[:t.index(START)] + t[t.index(END):]
        # Une page ville qui a deja son tableau, ou pas de FAQ ou la poser, n'est pas touchee.
        if '<table' in outside or faq_pos(t) < 0:
            continue
        targets.append((page, city_cfg(family, at, slug)))
    for page, cfg in targets:
        t = open(page, encoding='utf-8', newline='').read()
        nl = '\r\n' if '\r\n' in t else '\n'   # le depot est en LF, la copie Windows en CRLF
        new = block(page, cfg, data).replace('\n', nl)
        if START in t:
            a, b = t.index(START), t.index(END) + len(END)
            out = t[:a] + new + t[b:]
        else:
            a = faq_pos(t)
            if a < 0:
                sys.exit(f'{page}: bloc FAQ introuvable')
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
