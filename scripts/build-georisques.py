#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bloc « Le sol de <commune> d'après les données publiques » — chiffres de Géorisques, cités.

Pourquoi : l'audit des pages ville (scripts/audit-city-pages.py, décembre 2026) classe « faibles »
les pages dont le contenu local est mince et qu'aucune source officielle ne vient étayer. Plutôt
que d'écrire du texte de plus, on y pose quatre données publiques qui changent vraiment d'une
commune à l'autre et qui comptent pour un terrassement : exposition au retrait-gonflement des
argiles, arrêtés de catastrophe naturelle, risques recensés, zone de sismicité. Chaque chiffre
vient de l'API publique de Géorisques (https://georisques.gouv.fr/api/v1/), avec la date de
consultation et le lien vers les données publiques de la commune.

Les données sont figées dans scripts/georisques-communes.json (pas de réseau en CI) ;
`--fetch` les recharge. Le bloc est posé entre <!-- georisques:start --> et <!-- georisques:end -->,
juste avant le bloc de prix (<!-- prix-grille:start -->).

Usage :
  python scripts/build-georisques.py --fetch   # recharge les données (réseau)
  python scripts/build-georisques.py --write   # pose / met à jour les blocs
  python scripts/build-georisques.py --check   # CI : non nul si un bloc a dérivé
"""
import json
import os
import re
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'scripts', 'georisques-communes.json')
START, END = '<!-- georisques:start -->', '<!-- georisques:end -->'
BLOCK_RE = re.compile(r'^[ \t]*' + re.escape(START) + r'.*?' + re.escape(END) + r'\n', re.S | re.M)
ANCHOR = '<!-- prix-grille:start -->'

# pages jugées faibles par l'audit du 3 décembre 2026 → commune (code INSEE)
PAGES = {
    'terrassement-gardanne.html': '13041',
    'amenagement-exterieur-gardanne.html': '13041',
    'terrassement-bouc-bel-air.html': '13015',
    'terrassement-cabries.html': '13019',
    'terrassement-marignane.html': '13054',
    'terrassement-vitrolles.html': '13117',
    'terrassement-venelles.html': '13113',
}
API = 'https://georisques.gouv.fr/api/v1/'
SOIL_RISKS = re.compile(r'terrain|Inondation|minier|Tassement|Glissement|boulement|Effondrement|cavit|Affaissement|'
                        r'Retrait|Ruissellement|Crue|Remont', re.I)
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre',
        'novembre', 'décembre']


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'site-build-script'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))


def fetch():
    import datetime
    out = {'consulte_le': datetime.date.today().isoformat(), 'communes': {}}
    for insee in sorted(set(PAGES.values())):
        c = get(f'https://geo.api.gouv.fr/communes/{insee}?fields=nom,code,centre')
        lon, lat = c['centre']['coordinates']
        rga = get(f'{API}rga?latlon={lon},{lat}')
        sis = get(f'{API}zonage_sismique?code_insee={insee}')['data'][0]
        risques = get(f'{API}gaspar/risques?code_insee={insee}')['data'][0]['risques_detail']
        catnat = get(f'{API}gaspar/catnat?code_insee={insee}&page_size=200')['data']
        out['communes'][insee] = {
            'nom': c['nom'],
            'centre': [lon, lat],
            'rga_exposition': rga.get('exposition'),
            'sismicite': sis['zone_sismicite'],
            'risques': [r['libelle_risque_long'] for r in risques],
            'catnat': [{'risque': a['libelle_risque_jo'], 'debut': a['date_debut_evt']} for a in catnat],
        }
    with open(DATA, 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print(f'{len(out["communes"])} communes enregistrées dans {os.path.relpath(DATA, ROOT)}')


def de(nom):
    return "d'" + nom if nom[0] in 'AEIOUÉÈÊ' else 'de ' + nom


def sismicite(z):
    n, lib = z.split(' - ', 1)
    lib = {'TRES FAIBLE': 'très faible', 'FAIBLE': 'faible', 'MODEREE': 'modérée', 'MOYENNE': 'moyenne', 'FORTE': 'forte'}[lib.strip()]
    return f'{n} ({lib})'


def years(evts):
    ys = sorted({int(e['debut'][-4:]) for e in evts})
    return ', '.join(str(y) for y in ys)


def block(page, d, consulte):
    c = d['communes'][PAGES[page]]
    nom, insee = c['nom'], PAGES[page]
    y, m, j = consulte.split('-')
    date = f'{int(j)} {MOIS[int(m) - 1]} {y}'
    sech = [a for a in c['catnat'] if 'cheresse' in a['risque']]
    inond = [a for a in c['catnat'] if 'Inondation' in a['risque']]
    mvt = [a for a in c['catnat'] if 'Mouvement' in a['risque'] and 'cheresse' not in a['risque']]
    soil = []
    for r in c['risques']:
        if not SOIL_RISKS.search(r) and not r.startswith('Par '):
            continue
        r = ('inondation ' + r[0].lower() + r[1:]) if r.startswith('Par ') else r[0].lower() + r[1:]
        soil.append(r.replace('par une crue', 'par crue'))
    # un intitulé général n'apporte rien quand ses sous-types sont listés
    if any(s.startswith('inondation par') for s in soil):
        soil = [s for s in soil if s != 'inondation']
    if any(re.match(r'glissement|eboulement|tassements|affaissements', s) for s in soil):
        soil = [s for s in soil if s != 'mouvement de terrain']
    if 'affaissement minier' in soil:
        soil = [s for s in soil if s != 'effondrements généralisés']
    soil = [s.replace('eboulement', 'éboulement') for s in soil]
    # L'ancien lien « rapport2?form-commune=true&codeInsee= » renvoie 404 depuis la refonte de Géorisques
    # (audit QA, décembre 2026) et la nouvelle page de rapport n'a pas d'adresse stable par commune. On cite donc
    # la réponse de l'API publique qui a servi à écrire le bloc (200, par code INSEE), et la page officielle de
    # recherche pour l'adresse du lecteur.
    rapport = f'{API}gaspar/risques?' + urllib.parse.urlencode({'code_insee': insee})
    slug = page[:-5]
    expo = (c['rga_exposition'] or 'non renseignée').replace('Exposition ', '').lower()
    cat = []
    if sech:
        cat.append(f'{len(sech)} pour sécheresse (années&nbsp;: {years(sech)})')
    if inond:
        cat.append(f'{len(inond)} pour inondations et coulées de boue (années&nbsp;: {years(inond)})')
    if mvt:
        cat.append(f'{len(mvt)} pour mouvements de terrain (années&nbsp;: {years(mvt)})')
    i = '                '
    lines = [
        f'{i}{START}',
        f'{i}<div class="section u-x6 article-content">',
        f'{i}<h2 id="sol-{slug}">Le sol {de(nom)} d\'après les données publiques</h2>',
        f'{i}<p>Avant un devis, quatre données publiques de Géorisques, le site de l\'État sur les risques, donnent une première idée du terrain. Elles ne remplacent ni la visite ni l\'étude de sol.</p>',
        f'{i}<ul>',
        f'{i}    <li><strong>Argiles qui gonflent et se rétractent</strong>&nbsp;: au centre de la commune, l\'exposition est <strong>{expo}</strong>. '
        f'Elle varie d\'une parcelle à l\'autre&nbsp;: vérifiez votre adresse. En zone d\'exposition moyenne ou forte, la loi ELAN impose au vendeur '
        f'd\'un terrain constructible une étude de sol préalable (voir notre <a href="blog/etude-sol-g1-g2.html">guide des études G1 et G2</a>).</li>',
    ]
    if cat:
        lines.append(f'{i}    <li><strong>Arrêtés de catastrophe naturelle</strong>&nbsp;: {" ; ".join(cat)}.</li>')
    if soil:
        lines.append(f'{i}    <li><strong>Risques liés au sol et à l\'eau recensés par l\'État</strong>&nbsp;: {" ; ".join(soil)}.</li>')
    lines += [
        f'{i}    <li><strong>Sismicité</strong>&nbsp;: zone {sismicite(c["sismicite"])}.</li>',
        f'{i}</ul>',
        f'{i}<p class="u-muted">Source&nbsp;: Géorisques, <a href="{rapport.replace("&", "&amp;")}" rel="noopener" target="_blank">données publiques de la commune {de(nom)}</a> '
        f'(ministère de la Transition écologique, BRGM), données consultées le {date}. L\'exposition aux argiles est lue au point central de la commune&nbsp;; pour votre adresse, '
        f'<a href="https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi" rel="noopener" target="_blank">cherchez-la sur Géorisques</a>.</p>',
        f'{i}</div>',
        f'{i}{END}',
    ]
    return '\n'.join(lines) + '\n'


def build(page, t, d):
    crlf = '\r\n' in t
    out = BLOCK_RE.sub('', t.replace('\r\n', '\n'))
    if page in PAGES:
        k = out.find(ANCHOR)
        if k == -1:
            raise SystemExit(f'{page}: repère {ANCHOR} introuvable')
        line = out.rfind('\n', 0, k) + 1
        out = out[:line] + block(page, d, d['consulte_le']) + out[line:]
    return out.replace('\n', '\r\n') if crlf else out


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    if mode == '--fetch':
        return fetch()
    d = json.load(open(DATA, encoding='utf-8'))
    drift = []
    for page in sorted(set(PAGES) | {p for p in os.listdir(ROOT) if p.endswith('.html')}):
        f = os.path.join(ROOT, page)
        t = open(f, encoding='utf-8', newline='').read()
        if START not in t and page not in PAGES:
            continue
        out = build(page, t, d)
        if out != t:
            drift.append(page)
            if mode == '--write':
                open(f, 'w', encoding='utf-8', newline='').write(out)
    print(f'{len(drift)} page(s) {"mise(s) à jour" if mode == "--write" else "à mettre à jour"} ; {len(PAGES)} pages équipées')
    if mode == '--check' and drift:
        print('  ' + '\n  '.join(drift))
        sys.exit(1)


if __name__ == '__main__':
    main()
