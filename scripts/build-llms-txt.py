#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""llms.txt et llms-full.txt — le resume du site pour les assistants, GENERES depuis les pages.

Format : proposition llmstxt.org. Un H1 (le nom), un bloc de citation (le resume), de la prose
sans titre (identite, faits verifiables), puis des sections H2 qui ne contiennent QUE des listes
de liens « - [titre](url): note ». La section « Optional » regroupe ce qu'un lecteur presse peut
sauter (pages par commune, guides secondaires).

Google dit ne pas lire llms.txt ; d'autres assistants le lisent. Le fichier ne sert donc qu'a une
chose : etre cite juste. D'ou trois regles.

1. Exactitude. L'identite est LUE dans les mentions legales (memes libelles, activites garanties
   mot pour mot, meme periode d'attestation) : si la page change, le fichier suit, et rien n'y
   est affirme qui ne soit sur le site. Un fait cle qui n'est plus ecrit sur le site fait echouer
   le script (FACTS_ON_SITE).
2. Une note = la reponse. Chaque lien porte la reponse directe en une ligne : le premier point du
   bloc « En bref » de la page (fourchette, unite, TTC/HT, ou la regle et sa source), date par la
   grille (« grille verifiee <mois>, appliquee aux devis <annee> »).
3. Court. llms.txt vise 15 a 20 Ko ; les listes exhaustives (toutes les prestations, la FAQ de
   chaque page, les pages par commune) vont dans llms-full.txt.

Usage :
  python scripts/build-llms-txt.py            # apercu (dry run)
  python scripts/build-llms-txt.py --write    # ecrit llms.txt et llms-full.txt
  python scripts/build-llms-txt.py --check    # CI : non nul si un fichier a derive
"""
import collections
import functools
import glob
import html as H
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = 'https://stp-terrassement.com/'
SKIP = {'404.html', 'avis.html', 'v38cnl93ujw3zgpz916ykx807t2c3v.html'}
SKIP |= set(json.load(open(os.path.join(ROOT, 'scripts', 'redirects.json'), encoding='utf-8')))  # pages fusionnées (redirections), voir redirects.json
HUBS = ['terrassement.html', 'vrd-assainissement.html', 'amenagement-exterieur.html',
        'demolition.html', 'location-materiel.html', 'enrobe.html', 'enrochement.html',
        'goudronnage.html', 'mur-soutenement.html', 'fondations-maison.html',
        'terrassement-piscine.html', 'viabilisation-terrain.html',
        'raccordement-tout-egout.html', 'drainage-terrain.html',
        'allee-carrossable.html',
        'assainissement-non-collectif.html',
        'raccordement-tout-egout-copropriete.html',
        'vrd-lotissement.html',
        'genie-civil-borne-recharge-irve.html']
FIXED = ['tarifs-terrassement-2026.html', 'lexique-terrassement.html', 'realisations.html',
         'zones-intervention.html', 'plan-du-site.html', 'devis-gratuit.html', 'contact.html',
         'qui-sommes-nous.html', 'verifier-devis-terrassement.html',
         'outils.html', 'assistant-demarches-travaux.html', 'mur-cloture-regles-hauteur.html',
         'notice-descriptive-declaration-prealable.html', 'assistant-dt-dict.html', 'dossier-spanc-assainissement.html']
NOT_CITY = {'index.html', 'blog.html', 'mentions-legales.html', 'politique-confidentialite.html'}

# Communes : slug du nom de fichier -> libelle (code postal), dans l'ordre d'affichage.
COMMUNES = [('aix-en-provence', 'Aix-en-Provence (13080, 13090, 13100)'), ('marseille', 'Marseille (13001-13016)'),
            ('les-milles', 'Les Milles (13290)'), ('luynes', 'Luynes (13080)'),
            ('simiane-collongue', 'Simiane-Collongue (13109)'), ('gardanne', 'Gardanne (13120)'),
            ('bouc-bel-air', 'Bouc-Bel-Air (13320)'), ('cabries', 'Cabriès (13480)'),
            ('vitrolles', 'Vitrolles (13127)'), ('marignane', 'Marignane (13700)'),
            ('aubagne', 'Aubagne (13400)'), ('salon-de-provence', 'Salon-de-Provence (13300)'),
            ('fuveau', 'Fuveau (13710)'), ('trets', 'Trets (13530)'), ('peynier', 'Peynier (13790)'),
            ('meyreuil', 'Meyreuil (13590)'), ('venelles', 'Venelles (13770)'),
            ('eguilles', 'Éguilles (13510)'), ('pertuis', 'Pertuis (84120)')]
SERVICE = {'terrassement': 'terrassement', 'enrobe': 'enrobé', 'terrassement-piscine': 'piscine',
           'demolition': 'démolition', 'vrd-assainissement': 'VRD', 'amenagement-exterieur': 'aménagement extérieur',
           'fondations-maison': 'fondations', 'location-engins': 'location d\'engins', 'enrochement': 'enrochement',
           'goudronnage': 'goudronnage', 'viabilisation-terrain': 'viabilisation', 'mur-soutenement': 'mur de soutènement',
           'raccordement-tout-egout': 'tout-à-l\'égout', 'decaissement-terrain': 'décaissement',
           'drainage-terrain': 'drainage', 'assainissement-individuel': 'assainissement individuel',
           'bordures-caniveaux': 'bordures', 'demolition-maison': 'démolition de maison',
           'nivellement-terrain': 'nivellement', 'paves-autobloquants': 'pavés',
           'terrassement-terrain-constructible': 'terrain constructible'}

# Les prix les plus demandes que les notes des pages de service ne donnent pas deja, dans cet ordre. Libelles EXACTS de la grille (tarifs.json) : si une
# ligne disparait ou change de nom, le script echoue plutot que de publier un resume incomplet.
KEY_PRICES = [
    'Décapage de terre végétale (15 à 25 cm)', 'Remblai en terre saine, fourni-livré',
    'Évacuation de déblais inertes, chargement + transport + ISDI, décharge à moins de 10 km',
    'Benne 8 m³ posée et enlevée (Aix / Marseille)', 'Tranchée 0,80 m en terre ordinaire',
    'Raccordement eau potable, nouveau branchement (budget complet)',
    'Raccordement Enedis, moins de 30 m (facture Enedis 1 903,68 € TTC + travaux privés)',
    'Pavés béton 8 cm carrossables, fournis et posés', 'Gravier sur géotextile, fourni-posé',
    'Dalle béton fournie et posée', 'Rognage de souche, Ø 30 à 50 cm', 'Repérage amiante avant démolition',
]

# Une question, une page : ce qu'un assistant cherche le plus souvent, et ou c'est ecrit.
WHERE = [
    ('Combien coûte un terrassement ?', 'blog/prix-terrassement-m2.html'),
    ('Quel volume de terre à évacuer ?', 'blog/comment-calculer-volume-terrassement.html'),
    ('Faut-il une autorisation pour terrasser ?', 'blog/autorisation-terrassement-declaration-prealable.html'),
    ('Qui est l\'entreprise, est-elle assurée ?', 'qui-sommes-nous.html'),
    ('Intervient-elle dans ma commune ?', 'zones-intervention.html',
     'Aix-en-Provence, Marseille, Gardanne, Bouc-Bel-Air, Vitrolles, Aubagne, Salon-de-Provence, Pertuis et les '
     'communes voisines, depuis Simiane-Collongue ; liste des communes et pages par commune.'),
    ('Que veut dire ce terme de chantier ?', 'lexique-terrassement.html'),
    ('Le devis est-il gratuit ?', 'devis-gratuit.html'),
]
# Regles et obligations : les guides qui repondent a « a-t-on le droit / faut-il ».
RULES = ['blog/normes-assainissement-2026.html', 'blog/securite-tranchee-blindage-talus.html',
         'blog/pente-canalisation-evacuation-calcul.html', 'blog/permis-demolir-guide.html',
         'blog/debroussaillement-obligatoire-paca.html', 'blog/etude-sol-g1-g2.html']

# Faits du preambule qui ne sont pas lus dans les mentions legales : chacun doit rester ecrit
# sur le site, sinon le script echoue (un fait retire du site ne survit pas ici).
FACTS_ON_SITE = [
    ('qui-sommes-nous.html', "plus de 15 ans d'expérience"),
    ('mur-soutenement.html', 'au-delà, nous travaillons avec une entreprise partenaire spécialisée et assurée'),
    ('blog/cout-demolition-maison.html', 'entreprise partenaire certifiée'),
    ('contact.html', 'Dimanche : Urgences uniquement'),
    ('qui-sommes-nous.html', 'Devis détaillé sous 24 h'),
    ('qui-sommes-nous.html', 'Aix-en-Provence, Marseille, Gardanne, Bouc-Bel-Air, Vitrolles, Aubagne, Salon-de-Provence, Pertuis'),
    ('mentions-legales.html', 'générées par intelligence artificielle'),
    ('index.html', 'stp13109@gmail.com'),
]

PRICE_RE = re.compile(r'\b\d[\d  ]{0,6}(?:\s*à\s*\d[\d  ]{0,6})?\s*€\s*(?:/\s*(?:m²|m³|ml|t|jour|an))?')


@functools.lru_cache(maxsize=None)
def read(path):
    return open(os.path.join(ROOT, path), encoding='utf-8').read()


def clean(s):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', '', s))).replace(' ', ' ').replace('\xa0', ' ').strip()


@functools.lru_cache(maxsize=None)
def _dates():
    """{page: date du dernier changement de contenu}, via la datation du sitemap.

    On importe plutot que de reecrire : une seule definition de "quand cette page a-t-elle
    vraiment change" pour le sitemap, les dateModified et ce fichier.
    """
    import importlib.util
    spec = importlib.util.spec_from_file_location(
        'build_sitemap', os.path.join(ROOT, 'scripts', 'build-sitemap.py'))
    bs = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bs)
    cwd = os.getcwd()
    try:
        os.chdir(ROOT)
        pages = [f.replace(os.sep, '/')
                 for f in sorted(glob.glob('*.html') + glob.glob('blog/*.html'))
                 if os.path.basename(f) not in SKIP]
        return bs.content_dates(pages)
    finally:
        os.chdir(cwd)


def meta(path):
    """Titre, description, et UNIQUEMENT les prix que la page met elle-meme en avant."""
    t = read(path)
    ti = H.unescape(re.search(r'<title>(.*?)</title>', t, re.S).group(1)).strip()
    de = H.unescape(re.search(r'<meta name="description" content="([^"]*)"', t).group(1)).strip()
    prices = []
    for m in PRICE_RE.finditer(ti + ' ' + de):
        p = re.sub(r'\s+', ' ', m.group(0)).strip()
        if p not in prices:
            prices.append(p)
    return ti, de, prices[:2]


def short_title(path):
    return meta(path)[0].split(' | ')[0]


def brief(path):
    """Le bloc « En bref » sous le H1 : [(question, reponse)] tel qu'affiche sur la page."""
    m = re.search(r'<div class="cta-local-brief">(.*?)</div>', read(path), re.S)
    out = []
    if m:
        for li in re.findall(r'<li>(.*?)</li>', m.group(1), re.S):
            q = re.match(r'\s*<strong>(.*?)</strong>', li, re.S)
            out.append((clean(q.group(1)) if q else '', clean(li[q.end():] if q else li)))
    return out


def faq(path):
    """Les Q/R de la FAQ (JSON-LD = texte visible)."""
    res = []
    for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', read(path), re.S):
        try:
            o = json.loads(b)
        except Exception:
            continue
        if isinstance(o, dict) and o.get('@type') == 'FAQPage':
            for q in o.get('mainEntity', []):
                res.append((q.get('name', '').strip(),
                            re.sub(r'\s+', ' ', q.get('acceptedAnswer', {}).get('text', '')).strip()))
    return res


def site_facts():
    """Faits datables lus sur les pages elles-memes, jamais recopies a la main."""
    tar = read('tarifs-terrassement-2026.html')
    year = re.search(r'<title>[^<]*?(20\d\d)', tar).group(1)
    checked = re.search(r'Dernière vérification des prix[^:]*:\s*([a-zéû]+ 20\d\d)', tar)
    home = read('index.html')
    count = re.search(r'data-review-count>(\d+)<', home)
    rating = re.search(r'<strong>(\d,\d)</strong> sur Google', home) or re.search(r'Note de <strong>(\d,\d)/5', home)
    return {'year': year, 'checked': checked.group(1) if checked else '',
            'reviews': count.group(1) if count else '', 'rating': rating.group(1) if rating else ''}


def legal():
    """Les mentions legales telles qu'affichees : {libelle: valeur}, activites garanties, limites."""
    t = read('mentions-legales.html')
    fields = collections.OrderedDict()
    for lab, val in re.findall(r'<p[^>]*><strong>([^<]+?)\s*(?::|&nbsp;:)\s*</strong>\s*(.*?)</p>', t, re.S):
        fields.setdefault(clean(lab), clean(val))  # le premier est l'éditeur : l'hébergeur a aussi une « Adresse »
    i = t.find('Activités professionnelles garanties')
    ul = re.search(r'<ul[^>]*>(.*?)</ul>', t[i:], re.S).group(1)
    acts = [clean(li) for li in re.findall(r'<li>(.*?)</li>', ul, re.S)]
    lim = clean(re.search(r'<p[^>]*>(Certaines prestations relèvent.*?)</p>', t[i:], re.S).group(1))
    need = ('Dénomination', 'Nom commercial', 'Forme juridique', 'SIREN', 'SIRET',
            'N° TVA intracommunautaire', 'Code NAF/APE', 'Adresse', 'Téléphone', 'Date de création',
            'Assureur', 'Contrat', 'Période de validité', 'Couverture géographique', 'Médiateur')
    missing = [k for k in need if k not in fields]
    pres = [k for k in fields if 'directrice de la publication' in k]
    if missing or not pres or not acts:
        raise SystemExit(f'FAIL: mentions-legales.html : libellés introuvables {missing or "(présidente / activités)"}')
    fields['_pres'] = pres[0]
    return fields, acts, lim


def check_facts():
    for page, s in FACTS_ON_SITE:
        if s not in clean(read(page)):
            raise SystemExit(f'FAIL: fait clé absent du site : « {s} » ({page}) — le retirer de build-llms-txt.py ou le rétablir')


@functools.lru_cache(maxsize=None)
def _price_rows():
    import importlib.util
    spec = importlib.util.spec_from_file_location('bpd', os.path.join(ROOT, 'scripts', 'build-price-data.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return tuple(m.parse(read('tarifs-terrassement-2026.html'))[2])


def price_rows():
    return list(_price_rows())


def fmt_eur(x):
    return (f'{x:,.2f}' if x != int(x) else f'{int(x):,}').replace(',', ' ').replace('.', ',')


def unit(u):
    return {'forfait': ' le forfait', 'u': ' l\'unité'}.get(u, '/' + u)


@functools.lru_cache(maxsize=None)
def exemples():
    """Les devis types publies : PDF, guide qui les commente ligne a ligne, totaux, commune, date.

    Lu dans le tableau du guide (« Devis type, <objet>, <commune>, <mois annee> (prix HT) »), qui
    reprend le PDF ligne a ligne : les totaux sont ceux du document.
    """
    res = []
    for pdf in sorted(glob.glob(os.path.join(ROOT, 'exemples-devis', 'exemple-devis-*.pdf'))):
        nom = os.path.basename(pdf)[len('exemple-devis-'):-4]
        for g in sorted(glob.glob(os.path.join(ROOT, 'blog', '*.html'))):
            g = 'blog/' + os.path.basename(g)
            m = re.search(r'<!-- /exemple-devis:%s -->(.*?)</table>' % re.escape(nom), read(g), re.S)
            if not m:
                continue
            cap = re.search(r'<caption>(.*?)</caption>', m.group(1), re.S)
            c = re.match(r'Devis type, (.+), ([^,]+), ([a-zéû]+ 20\d\d) \(prix HT\)$', clean(cap.group(1)) if cap else '')
            if not c:
                continue
            txt = clean(re.sub(r'<[^>]+>', ' ', m.group(1)))
            ht = re.search(r'Total HT ([\d ]+(?:,\d\d)?) ?€', txt)
            tva = re.search(r'TVA (\d+) %', txt)
            ttc = re.search(r'Total TTC ([\d ]+(?:,\d\d)?) ?€', txt)
            if not (ht and ttc and tva):
                raise SystemExit(f'FAIL: {g}: totaux du devis type {nom} introuvables')
            res.append({'pdf': f'{D}exemples-devis/exemple-devis-{nom}.pdf', 'guide': g,
                        'objet': c.group(1), 'commune': c.group(2), 'date': c.group(3),
                        'ht': ht.group(1).strip(), 'ttc': ttc.group(1).strip(), 'tva': tva.group(1)})
            break
        else:
            raise SystemExit(f'FAIL: exemple-devis-{nom}.pdf : aucun guide ne le commente (tableau « Devis type, … (prix HT) »)')
    return tuple(res)


@functools.lru_cache(maxsize=None)
def cities():
    out = collections.OrderedDict((s, []) for s, _ in COMMUNES)
    for f in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
        f = os.path.basename(f)
        if f in SKIP or f in HUBS or f in FIXED or f in NOT_CITY:
            continue
        for s, _ in sorted(COMMUNES, key=lambda c: -len(c[0])):
            if f[:-5].endswith('-' + s):
                out[s].append((f[:-5][:-len(s) - 1], f))
                break
    return out


def note(path, stamp, ask=True):
    """La reponse directe en une ligne : premier point du bloc « En bref », sinon la description.

    Une fourchette de prix se lit seule ; une regle (« Oui, dans les deux ans… ») n'a de sens
    qu'avec sa question, qu'on garde alors devant la reponse.
    """
    b = brief(path)
    q, s = b[0] if b else ('', meta(path)[1])
    first = re.match(r'(.{60,}?[.!?])\s+(?=[A-ZÀ-Ý])', s)
    if first:
        s = first.group(1)  # la premiere phrase porte la reponse ; la suite est dans la page
    if len(s) > 220:
        cut = s[:220]
        end = max(cut.rfind('. '), cut.rfind(' ; '), cut.rfind(' : '))
        s = cut[:end].rstrip(' ;:') + '.' if end > 90 else cut.rsplit(' ', 1)[0] + '…'
    s = s.rstrip()
    if '€' in s:
        if 'grille vérifiée' not in s.lower():
            s = s.rstrip('.') + f' ({stamp}).'
    elif ask and q and re.match(r"(Oui|Non|Pas|En général|Le plus souvent|C'est|Au-delà|À partir|Dès|Pour |1 )", s):
        s = f'{q} {s}'  # « Oui, dans les deux ans » ne se comprend qu'avec sa question
    return s


def devis_line(e):
    de = "d'" if e["date"][:1].lower() in 'aeiouéh' else 'de '  # « chantier d'octobre », pas « de octobre »
    return (f'- [Devis type : {e["objet"]}, {e["commune"]} (PDF)]({e["pdf"]}): {e["ht"]} € HT, '
            f'{e["ttc"]} € TTC (TVA {e["tva"]} %), chantier {de}{e["date"]} ; détail commenté : {D}{e["guide"]}')


def preamble(F, today):
    fields, acts, lim = legal()
    check_facts()
    stamp = f'grille vérifiée {F["checked"]}, appliquée aux devis {F["year"]}'
    L = ['# STP Terrassement', '',
         f'> STP Terrassement est le nom commercial de {fields["Dénomination"]}, SAS installée à Simiane-Collongue '
         '(13109) : terrassement, VRD, assainissement, aménagement extérieur et démolition à Aix-en-Provence, '
         'Marseille et dans les Bouches-du-Rhône. Le site publie sa grille de prix '
         f'({stamp}), des guides chiffrés et des devis types tirés de chantiers réels.', '',
         f'Prix indicatifs pour un particulier, TTC sauf mention HT, Bouches-du-Rhône ({stamp}). '
         'Ils ne valent pas devis : un chiffrage ferme demande une visite. '
         f'Toutes les prestations chiffrées, en données : {D}tarifs.json. '
         f'Version longue (réponses « En bref » et FAQ de chaque page, pages par commune) : {D}llms-full.txt. '
         f'Contenu mis à jour le {today}.', '',
         f'Identité, reprise des mentions légales ({D}mentions-legales.html) :', '',
         f'- Dénomination : {fields["Dénomination"]}, {fields["Forme juridique"]} ; nom commercial : {fields["Nom commercial"]}',
         f'- {fields["_pres"]} : {fields[fields["_pres"]]}',
         f'- SIREN {fields["SIREN"]} · SIRET {fields["SIRET"]} · TVA {fields["N° TVA intracommunautaire"]} · NAF {fields["Code NAF/APE"]}',
         f'- Création : {fields["Date de création"]}',
         f'- Adresse : {fields["Adresse"]}',
         f'- Téléphone : {fields["Téléphone"]} (+33 7 45 14 20 49, aussi WhatsApp) · e-mail : stp13109@gmail.com · '
         'lundi-vendredi 8 h-19 h 30, samedi 11 h-19 h 30, dimanche : urgences uniquement',
         f'- Assureur : {fields["Assureur"]} ; contrat {fields["Contrat"]}',
         f'- Attestation d\'assurance : période de validité {fields["Période de validité"]} ; {fields["Couverture géographique"]}',
         '- Activités professionnelles garanties (libellés de l\'attestation) : ' + ' ; '.join(acts),
         f'- {lim} Au-delà de 1,50 m de hauteur (murs de soutènement, enrochements), l\'entreprise travaille avec '
         'une entreprise partenaire spécialisée et assurée pour ce type d\'ouvrage ; le retrait d\'amiante est confié à '
         'une entreprise partenaire certifiée.',
         f'- Médiateur de la consommation : {fields["Médiateur"]}, 49 rue de Ponthieu, 75008 Paris (www.cm2c.net)', '',
         'Faits clés :', '',
         '- Équipe cumulant plus de 15 ans d\'expérience du terrassement et du VRD ; société créée en 2025.']
    if F['reviews']:
        L.append(f'- Avis Google : {F["rating"]}/5, {F["reviews"]} avis (https://www.google.com/maps?cid=13986326121576911507).')
    L += ['- Zone : Aix-en-Provence, Marseille, Gardanne, Bouc-Bel-Air, Vitrolles, Aubagne, Salon-de-Provence, '
          'Pertuis et les communes voisines, depuis Simiane-Collongue.',
          '- Méthode : visite du terrain, puis devis gratuit et détaillé poste par poste sous 24 h.',
          '- Images : une partie des illustrations du site sont générées par IA et ne montrent pas des chantiers de '
          f'l\'entreprise ; les chantiers réels sont sur {D}realisations.html.', '']
    return L, stamp


def build():
    os.chdir(ROOT)
    # La date est celle du contenu le plus recent du site, calculee comme le <lastmod> du
    # sitemap : ni date.today() (CI en UTC, poste en Europe/Paris), ni la date du dernier
    # commit (le fichier est genere avant d'etre commite et ne concorderait jamais).
    today = max(_dates().values())
    F = site_facts()
    L, stamp = preamble(F, today)
    linked = set()

    def item(title, path, n):
        linked.add(path)
        L.append(f'- [{title}]({D}{path}): {n}')

    L += ['## Où trouver la réponse', '']
    for label, page, *fixed in WHERE:
        if os.path.exists(page):
            item(label, page, fixed[0] if fixed else note(page, stamp, ask=False))
    L.append('')

    L += [f'## Prix de référence {F["year"]}', '']
    rows = {r['prestation']: r for r in price_rows()}
    missing = [k for k in KEY_PRICES if k not in rows]
    if missing:
        raise SystemExit(f'FAIL: prestations absentes de la grille : {missing}')
    L.append(f'- [Grille complète des prix {F["year"]}]({D}tarifs-terrassement-2026.html): '
             f'{len(rows)} prestations, prix par unité, TTC sauf mention HT ; mêmes chiffres en JSON : {D}tarifs.json ({stamp}).')
    linked.add('tarifs-terrassement-2026.html')
    for k in KEY_PRICES:
        r = rows[k]
        L.append(f'- [{k}]({r["guide"]}): {fmt_eur(r["min"])} à {fmt_eur(r["max"])} €{unit(r["unite"])} {r["tva"]} ({stamp}).')
        linked.add(r['guide'].replace(D, ''))
    L.append('')

    L += ['## Exemples de devis', '']
    L += [devis_line(e) for e in exemples()]
    linked.update(e['guide'] for e in exemples())
    L.append('')

    L += ['## Comprendre et vérifier un devis', '']
    item(short_title('verifier-devis-terrassement.html'), 'verifier-devis-terrassement.html',
         note('verifier-devis-terrassement.html', stamp))
    chk = 'exemples-devis/checklist-verifier-devis-terrassement.pdf'
    if os.path.exists(chk):
        L.append(f'- [Checklist PDF : vérifier un devis de terrassement]({D}{chk}): les 15 points à cocher avant de signer.')
    for g in sorted(f.replace(os.sep, '/') for f in glob.glob('blog/*devis*.html')):
        item(short_title(g), g, note(g, stamp))
    L.append('')

    L += ['## Calculateurs et démarches', '']
    for g in ['outils.html', 'assistant-demarches-travaux.html', 'assistant-dt-dict.html', 'mur-cloture-regles-hauteur.html',
              'notice-descriptive-declaration-prealable.html', 'dossier-spanc-assainissement.html',
              'blog/ou-evacuer-terres-gravats-aix-marseille.html']:
        item(short_title(g), g, note(g, stamp))
    L.append(f"- [Grille PDF : viabilisation, VRD et SPANC en Pays d'Aix]({D}exemples-devis/grille-viabilisation-vrd-spanc-pays-d-aix.pdf): prix TTC sur une page, pour géomètres, agences et notaires.")
    L.append('')

    L += ['## Services', '']
    for h in HUBS:
        if os.path.exists(h):
            item(short_title(h).split(' : ')[0], h, note(h, stamp))
    L.append('')

    # « Optional » : le titre que la proposition reserve a ce qu'un lecteur presse peut sauter
    # (les outils llmstxt.org le retirent du contexte court) : regles, communes, guides secondaires.
    L += ['## Optional', '']
    for g in RULES:
        if os.path.exists(g):
            item(short_title(g), g, note(g, stamp, ask=True))
    for slug, label in COMMUNES:
        pages = cities()[slug]
        if not pages:
            continue
        main = next((f for p, f in pages if p == 'terrassement'), pages[0][1])
        others = [SERVICE.get(p, p.replace('-', ' ')) for p, f in pages if f != main]
        L.append(f'- [{label}]({D}{main})' + (f': aussi {", ".join(others)}' if others else ''))
    for g in sorted(f.replace(os.sep, '/') for f in glob.glob('blog/*.html')):
        if g not in linked:
            L.append(f'- [{short_title(g)}]({D}{g})')
    for f in ('realisations.html', 'contact.html', 'plan-du-site.html', 'blog.html'):
        if f not in linked and os.path.exists(f):
            L.append(f'- [{short_title(f).split(" : ")[0]}]({D}{f})')
    L.append(f'- [Flux Atom des guides]({D}feed.xml): les mises à jour, les plus récentes d\'abord')
    L.append(f'- [Version longue]({D}llms-full.txt): toutes les prestations, réponses « En bref » et FAQ de chaque page')
    L.append('')
    return '\n'.join(L) + '\n'


def build_full():
    """llms-full.txt : tout ce que llms.txt resume, en entier."""
    os.chdir(ROOT)
    dates = _dates()
    F = site_facts()
    L, stamp = preamble(F, max(dates.values()))
    L[0] = '# STP Terrassement — version longue'

    L += [f'## Tous les prix de la grille {F["year"]} ({stamp})', '']
    for r in price_rows():
        L.append(f'- [{r["prestation"]}]({r["guide"]}): {fmt_eur(r["min"])} à {fmt_eur(r["max"])} €{unit(r["unite"])} {r["tva"]}')
    L += ['', '## Exemples de devis', '']
    L += [devis_line(e) for e in exemples()]
    L.append('')

    def section(title, pages, with_faq=True):
        L.extend([f'## {title}', ''])
        for p in pages:
            if not os.path.exists(p):
                continue
            L.extend([f'### {meta(p)[0]}', f'URL : {D}{p} · mise à jour : {dates.get(p, "")}', ''])
            fq = faq(p) if with_faq else []
            asked = {q for q, _ in fq}
            answered = {a for _, a in fq}
            for q, a in brief(p):
                # la FAQ reprend souvent l'« En bref », en plus complet, parfois sous une autre question
                if q not in asked and not any(a and a in fa for fa in answered):
                    L.extend([f'**{q}** {a}' if q else a, ''])
            for q, a in fq:
                L.extend([f'**{q}** {a}', ''])

    section('Services', HUBS)
    section('Guides', sorted(f.replace(os.sep, '/') for f in glob.glob('blog/*.html')))
    section('Pages de référence', [f for f in FIXED if f != 'plan-du-site.html'])
    section('Pages par commune (réponses « En bref »)',
            [f for slug, _ in COMMUNES for _, f in cities()[slug]], with_faq=False)
    return '\n'.join(L).rstrip() + '\n'


def main():
    full = build_full()
    fpath = os.path.join(ROOT, 'llms-full.txt')
    fcur = open(fpath, encoding='utf-8').read() if os.path.exists(fpath) else ''
    if '--write' in sys.argv and fcur != full:
        open(fpath, 'w', encoding='utf-8', newline='').write(full)
        print(f'  llms-full.txt ecrit ({len(fcur.encode())} -> {len(full.encode())} octets)')
    if '--check' in sys.argv and fcur != full:
        print('FAIL: llms-full.txt a derive — run: python scripts/build-llms-txt.py --write')
        return 1
    out = build()
    path = os.path.join(ROOT, 'llms.txt')
    cur = open(path, encoding='utf-8').read() if os.path.exists(path) else ''
    same = cur == out
    print(f'build-llms-txt: {len(out.encode())} octets, {out.count(chr(10))} lignes, '
          f'{out.count("](https://")} liens')
    if '--write' in sys.argv:
        if same:
            print('  deja a jour')
        else:
            open(path, 'w', encoding='utf-8', newline='').write(out)
            print(f'  llms.txt ecrit ({len(cur.encode())} -> {len(out.encode())} octets)')
        return 0
    if '--check' in sys.argv and not same:
        print('FAIL: llms.txt a derive — run: python scripts/build-llms-txt.py --write')
        return 1
    if not same:
        print('  (dry run — relancer avec --write)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
