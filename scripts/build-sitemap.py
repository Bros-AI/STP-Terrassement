#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Sitemap lastmod generator — dates come from git, never from a hand edit.

Every <lastmod> in sitemap.xml was wrong: 173 read 2026-09-15 and 2 read
2026-09-03, while the pages had been rewritten since. `lastmod` is one of the few sitemap fields Google actually uses, and only
while it stays trustworthy: a value that is always wrong teaches the crawler to
ignore the field for the whole site.

The naive fix — "date of the last commit touching the file" — would be wrong in
the other direction. Most commits here rewrite the inlined critical CSS on all 175
pages at once, which changes no content a reader or a crawler cares about. Dating
every page from that inflates lastmod exactly as badly as leaving it stale.

So the date is the last commit where the page changed OUTSIDE its
<!-- critical:start -->…<!-- critical:end --> block. History is walked newest
first and a file drops out as soon as its date is known, so the walk stops early.

Everything else in sitemap.xml — <priority>, <changefreq>, <image:image> — is
preserved exactly as written; only <lastmod> is regenerated, and pages are added
or removed to keep parity with what is on disk.

Usage:
  python scripts/build-sitemap.py            # report only (dry run)
  python scripts/build-sitemap.py --write    # apply changes
  python scripts/build-sitemap.py --check    # CI: non-zero if lastmod or parity drifted
                                             # (needs full history: fetch-depth: 0)
"""
import json
import glob
import os
import re
import subprocess
import sys
import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMAIN = 'https://stp-terrassement.com/'
SKIP = {'404.html', 'avis.html', 'v38cnl93ujw3zgpz916ykx807t2c3v.html'}
SKIP |= set(json.load(open(os.path.join(ROOT, 'scripts', 'redirects.json'), encoding='utf-8')))  # pages fusionnées (redirections), voir redirects.json
CRITICAL_RE = re.compile(r'<!-- critical:start -->.*?<!-- critical:end -->', re.S)
# Same reasoning for the Google favorites entry points (scripts/build-google-favorites.py): a
# footer link and an "add to favorites" box are site chrome, not a content update, and the
# Content-Security-Policy meta is a security header. Neither may move lastmod or dateModified.
GFAV_LINE_RE = re.compile(r'^[ \t]*<!-- gfav:start -->.*?<!-- gfav:end -->\n', re.S | re.M)
GFAV_RE = re.compile(r'<!-- gfav:start -->.*?<!-- gfav:end -->', re.S)
CSP_RE = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>')
# The site header (<nav class="navbar">: top menu, « Services » sub-menu, mobile menu) is the same chrome on
# every page. Turning « Services » into a button (December 2026) rewrote it on 214 pages: a menu change is not
# a content update and must not move lastmod, dateModified or « Page mise à jour le ».
NAVBAR_RE = re.compile(r'<nav [^>]*class="navbar"[^>]*>.*?</nav>', re.S)
# The insurance badge of the header trust bar, hero and footer (« Garantie Décennale », renamed
# « Assurance décennale SMA » in December 2026 so it matches the attestation) is site chrome on every
# page: renaming it is not a content update and must not redate 206 pages.
BADGE_RE = re.compile(r'<span>(?:Garantie Décennale|Garantie<br>Décennale|Assurance décennale SMA|Assurance<br>décennale SMA)</span>'
                      r'|(<i class="fa-solid fa-shield-halved u-amber"></i> )(?:Garantie Décennale|Assurance décennale SMA)')
# Footer and hero zone badge (audit QA, December 2026): the footer is one template written by
# scripts/build-footer.py, and unifying five hand-copied variants rewrote it on 216 pages; the hero badge
# « Toute la PACA » became « Bouches-du-Rhône » on 60. Site chrome again, not a content update: neither may
# move lastmod, dateModified or « Page mise à jour le ».
FOOTER_RE = re.compile(r'<footer\b[^>]*>.*?</footer>', re.S)
ZONE_BADGE_RE = re.compile(r'>(?:Toute la<br>PACA|Bouches-<br>du-Rhône)</a></span>')


# Card chrome (December 2026): the card title became the only link, stretched over the card, and the
# generic button (« Lire l'article », « En savoir plus », « Découvrir ») became a visual span whose label
# depends on the card type. Same cards, same targets, same text a reader looks for: the old and new markup
# are folded to one form so the switch does not redate ~100 pages. A real change to a card (title, summary,
# target) still counts.
CARD_STRETCH_RE = re.compile(r'(<div class="card-body[^"]*?) card-stretch"')
CARD_LINK_RE = re.compile(r'<a class="u-plain card-link" href=')
CARD_CTA_RE = re.compile(r'<a href="[^"]+" class="(btn btn-primary[^"]*)"><i class="fa-solid fa-arrow-right"></i> '
                         r"(?:Lire l['’]article|En savoir plus|Découvrir)</a>"
                         r'|<span class="(btn btn-primary[^"]*?) card-cta" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i> [^<]*</span>')
CARD_CTA_LINK_RE = re.compile(r'(class="btn btn-primary[^"]*?) card-cta"')


def unify_cards(blob: str) -> str:
    blob = CARD_STRETCH_RE.sub(r'\1"', blob)
    blob = CARD_LINK_RE.sub('<a class="u-plain" href=', blob)
    blob = CARD_CTA_RE.sub(lambda m: f'<card-cta class="{m.group(1) or m.group(2)}">', blob)
    return CARD_CTA_LINK_RE.sub(r'\1"', blob)


# Typography only (December 2026): the H1s were typed in capitals (the CSS already sets them in capitals)
# and their two lines ran together for text readers (« AUBAGNEENROBÉ »). Writing them in sentence case
# with a space before the <br> changes nothing a reader sees, so H1 case and that space are folded.
# Same for the label of the second « Demander un devis » box, renamed so the two boxes differ for screen readers.
H1_RE = re.compile(r'(<h1[^>]*>)(.*?)(</h1>)', re.S)
ASIDE_LABEL_RE = re.compile(r'aria-label="Demander un devis, en fin de guide"')


def unify_typography(blob: str) -> str:
    blob = H1_RE.sub(lambda m: m.group(1) + re.sub(r'\s+<br>', '<br>', m.group(2)).lower() + m.group(3), blob)
    return ASIDE_LABEL_RE.sub('aria-label="Demander un devis"', blob)


# On-page cleanup (December 2026), none of it new for a reader, so none of it redates a page:
#  - bold: <strong>/<b> marks emphasis, not content — the words stay, the tags are folded away;
#  - text for screen readers only (class visually-hidden: « Lire l'exemple » + its subject, a city
#    link + its city) is not something a reader sees;
#  - « Télécharger l'exemple en PDF (sujet) »: the subject is the one already in the caption above;
#  - small rewordings of a link or a duplicated heading, listed page by page in scripts/minor-edits.json
#    as [new, old]: folded back to the old text. A real edit to the same sentence still counts.
BOLD_TAG_RE = re.compile(r'</?(?:strong|b)\b[^>]*>')
HIDDEN_RE = re.compile(r'<span class="visually-hidden">[^<]*</span>')
PDF_SUBJECT_RE = re.compile(r"(Télécharger l'exemple en PDF) \([^)<]*\)")
try:
    with open(os.path.join(ROOT, 'scripts', 'minor-edits.json'), encoding='utf-8') as _fh:
        MINOR_EDITS = {k: [(n.replace('\r\n', '\n'), o.replace('\r\n', '\n')) for n, o in v]
                       for k, v in json.load(_fh).items()}
except FileNotFoundError:
    MINOR_EDITS = {}


def unify_onpage(blob: str, page=None) -> str:
    for new, old in MINOR_EDITS.get(page, ()):
        blob = blob.replace(new, old)
    blob = HIDDEN_RE.sub('', blob)
    blob = PDF_SUBJECT_RE.sub(r'\1', blob)
    blob = BOLD_TAG_RE.sub('', blob)
    # '*': site-wide rewordings, folded once bold is gone so « les <strong>Bouches-du-Rhône</strong> » matches too
    for new, old in MINOR_EDITS.get('*', ()):
        blob = blob.replace(new, old)
    return blob


# Link labels (December 2026): « En savoir plus » on the « Autres prestations » cards now names what the page
# shows, card titles got their « à » (« Enrobé Pertuis » -> « Enrobé à Pertuis »), and the chips got a full
# label. Same links, same targets: the labels are folded, a link added or removed still counts.
MORE_RE = re.compile(r'(<span class="u-more">)[^<]*')
CARD_H3_RE = re.compile(r'<h3 class="u-h3dark">[^<]*</h3>(?=\s*<p class="u-p">)')
CHIP_RE = re.compile(r'(<a class="u-chip" href="[^"]*"[^>]*><i [^>]*></i>)[^<]*')


def unify_labels(blob: str) -> str:
    return CHIP_RE.sub(r'\1', CARD_H3_RE.sub('<h3></h3>', MORE_RE.sub(r'\1', blob)))


# The dates themselves (Search Console audit, December 2026). build-dates.py writes the date of the last
# content change into the page (dateModified, « Mis à jour le », « Page mise à jour le », the hub banner) and
# the blog lists show each guide's date (« — maj 7 décembre 2026 », the « maj-recentes » block). Counting
# those as content made dating feed on itself: the commit that wrote a date became the page's newest change,
# and one guide edited elsewhere redated every page that lists it. By 7 December 2026, 213 of 216 pages
# claimed an update on the 5th or the 7th. Dates and generated date lists are folded; the « base-prix » line
# (one sentence pointing to the price grid, written by a script on 97 pages) is folded too.
DATE_RES = [
    (re.compile(r'("date(?:Modified|Published)":\s*")[^"]*'), r'\1'),
    (re.compile(r'(Mis (?:&agrave;|à) jour le )[^<]*'), r'\1'),
    (re.compile(r'(Derni(?:&egrave;|è)re mise (?:&agrave;|à) jour : )[^<\r\n]*'), r'\1'),
    (re.compile(r'(<p class="page-updated">.*?<time datetime=")[^"]*(">)[^<]*'), r'\1\2'),
    (re.compile(r'<span class="maj-date">[^<]*</span>'), ''),
]
GENERATED_RE = re.compile(r'<!-- (maj-recentes|base-prix):start -->.*?<!-- \1:end -->', re.S)


def unify_dates(blob: str) -> str:
    for rx, rep in DATE_RES:
        blob = rx.sub(rep, blob)
    return GENERATED_RE.sub('', blob)


def git(*args):
    return subprocess.run(['git'] + list(args), cwd=ROOT, capture_output=True,
                          text=True, encoding='utf-8', errors='replace').stdout


def meaningful(blob: str, page=None) -> str:
    """The page without its inlined critical CSS, header menu, footer, favorites chrome and CSP — what a reader actually gets.
    Line endings are normalised: a CRLF working copy must compare equal to the LF blob git stores."""
    blob = blob.replace('\r\n', '\n')
    blob = unify_onpage(blob, page)
    blob = unify_dates(blob)
    blob = BADGE_RE.sub('<span>badge</span>', blob)
    blob = unify_cards(blob)
    blob = unify_typography(blob)
    blob = unify_labels(blob)
    blob = NAVBAR_RE.sub('<nav class="navbar"></nav>', blob)
    blob = FOOTER_RE.sub('<footer></footer>', blob)
    blob = ZONE_BADGE_RE.sub('>zone</a></span>', blob)
    return CSP_RE.sub('', GFAV_RE.sub('', GFAV_LINE_RE.sub('', CRITICAL_RE.sub('', blob))))


def content_dates(pages):
    """{page: 'YYYY-MM-DD'} — last commit that changed the page outside the critical block."""
    log = git('log', '--format=%x00%H %cs', '--name-only', '--', '*.html')
    commits = []
    for chunk in log.split('\x00'):
        if not chunk.strip():
            continue
        head, *files = chunk.strip().splitlines()
        sha, date = head.split(' ', 1)
        commits.append((sha, date.strip(), {f.replace(os.sep, '/') for f in files if f.strip()}))

    pending = set(pages)
    dates = {}
    # working tree first: an uncommitted edit means the page changed today - but only if the
    # edit touches the content. Rebuilding the critical CSS rewrites every page's inline block;
    # dating 95 pages "today" for that put a lastmod the CI (clean checkout) could not reproduce,
    # and bumped their dateModified for a change no reader can see.
    changed_now = set()
    for f in git('diff', '--name-only', 'HEAD').split():
        f = f.replace(os.sep, '/')
        try:
            with open(f, encoding='utf-8') as fh:
                work = fh.read()
            head = git('show', f'HEAD:{f}')
        except Exception:
            changed_now.add(f)
            continue
        if meaningful(work, f) != meaningful(head, f):
            changed_now.add(f)
    for sha, date, files in commits:
        if not pending:
            break
        for f in files & pending:
            if f in changed_now:
                continue  # resolved against the working tree below
            try:
                now = git('show', f'{sha}:{f}')
                before = git('show', f'{sha}^:{f}')
            except Exception:
                continue
            if not now:
                continue
            if meaningful(now, f) != meaningful(before, f):
                dates[f] = date
                pending.discard(f)
    # Un fichier modifie dans l'arbre de travail date d'aujourd'hui, pas du dernier commit :
    # prendre la date du dernier commit ici daterait d'hier un guide ecrit ce matin, et le
    # --check echouerait juste apres le commit.
    today = datetime.date.today().isoformat()
    last_commit = git('log', '-1', '--format=%cs').strip()
    for f in pending:
        dates[f] = last_commit or today
    for f in changed_now & set(pages):
        dates[f] = today
    return dates


# Un seul sitemap de 181 URL ne dit rien sur QUI est indexe. Search Console rapporte la
# couverture par sitemap : en separant guides, pages villes et services, le rapport "Pages"
# se filtre par groupe et montre directement lequel n'est pas explore. C'est exactement la
# question ouverte ici - 24 % des URL inspectees sont inconnues de Google, et il faut savoir
# lesquelles.
HUBS = {'terrassement.html', 'vrd-assainissement.html', 'amenagement-exterieur.html',
        'demolition.html', 'location-materiel.html', 'enrobe.html', 'enrochement.html',
        'goudronnage.html', 'mur-soutenement.html', 'fondations-maison.html',
        'terrassement-piscine.html', 'viabilisation-terrain.html',
        'raccordement-tout-egout.html', 'drainage-terrain.html',
        'allee-carrossable.html',
        'assainissement-non-collectif.html',
        'raccordement-tout-egout-copropriete.html',
        'vrd-lotissement.html',
        'genie-civil-borne-recharge-irve.html'}
FIXED = {'index.html', 'blog.html', 'tarifs-terrassement-2026.html', 'lexique-terrassement.html',
         'realisations.html', 'zones-intervention.html', 'plan-du-site.html',
         'devis-gratuit.html', 'contact.html', 'mentions-legales.html',
         'politique-confidentialite.html', 'qui-sommes-nous.html',
         'verifier-devis-terrassement.html',
         'outils.html', 'assistant-demarches-travaux.html', 'mur-cloture-regles-hauteur.html',
         'notice-descriptive-declaration-prealable.html', 'assistant-dt-dict.html', 'dossier-spanc-assainissement.html'}
HEAD = ('<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
        '        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n'
        '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n')


def group_of(page):
    if page.startswith('blog/'):
        return 'guides'
    if page in HUBS or page in FIXED:
        return 'services'
    return 'villes'


def main():
    write = '--write' in sys.argv
    os.chdir(ROOT)
    pages = [f.replace(os.sep, '/') for f in sorted(glob.glob('*.html') + glob.glob('blog/*.html'))
             if os.path.basename(f) not in SKIP]
    dates = content_dates(pages)

    # On relit les blocs <url> existants pour conserver priority, changefreq et les
    # entrees <image:image> telles qu'elles ont ete ecrites : seul <lastmod> est regenere.
    by_loc = {}
    for f in ['sitemap.xml'] + sorted(glob.glob('sitemap-*.xml')):
        if not os.path.exists(f):
            continue
        for b in re.findall(r'[ \t]*<url>.*?</url>\n?', open(f, encoding='utf-8').read(), re.S):
            loc = re.search(r'<loc>([^<]+)</loc>', b)
            if loc:
                by_loc[loc.group(1)] = b

    changed, added = [], []
    groups = {'guides': [], 'villes': [], 'services': []}
    for p in pages:
        loc = DOMAIN + ('' if p == 'index.html' else p)
        want = dates[p]
        block = by_loc.get(loc)
        if block is None:
            added.append(loc)
            block = (f'    <url>\n        <loc>{loc}</loc>\n'
                     f'        <lastmod>{want}</lastmod>\n'
                     f'        <changefreq>monthly</changefreq>\n'
                     f'        <priority>0.6</priority>\n    </url>\n')
        else:
            cur = re.search(r'<lastmod>([^<]+)</lastmod>', block)
            if cur and cur.group(1)[:10] != want:
                block = block.replace(f'<lastmod>{cur.group(1)}</lastmod>',
                                      f'<lastmod>{want}</lastmod>')
                changed.append((p, cur.group(1)[:10], want))
        groups[group_of(p)].append(block)

    # Documents telechargeables (exemples de devis, checklist) : Google indexe les PDF.
    # Date = dernier commit du fichier (comme les pages), jamais la date de construction.
    docs = sorted(f.replace(os.sep, '/') for f in glob.glob('exemples-devis/*.pdf'))
    doc_blocks, doc_dates = [], {}
    for d in docs:
        when = (git('log', '-1', '--format=%cs', '--', d) or '').strip() or datetime.date.today().isoformat()
        doc_dates[d] = when
        doc_blocks.append(f'    <url>\n        <loc>{DOMAIN}{d}</loc>\n        <lastmod>{when}</lastmod>\n    </url>\n')
    if doc_blocks:
        groups['documents'] = doc_blocks

    on_disk = {DOMAIN + ('' if p == 'index.html' else p) for p in pages} | {DOMAIN + d for d in docs}
    removed = sorted(set(by_loc) - on_disk)

    files = {f'sitemap-{g}.xml': HEAD + ''.join(blocks) + '</urlset>\n'
             for g, blocks in groups.items()}

    # Le <lastmod> d'un enfant dans l'index est celui de CET enfant, pas le maximum global.
    # Annoncer la date du jour sur un sitemap dont aucune page n'a bouge est un mensonge,
    # et c'est exactement ce qui a fait perdre a ce site la confiance de Google dans ses
    # dates : 175 lastmod figes au 15 septembre pendant des mois. Le protocole est clair,
    # et la credibilite du signal se joue sur ce genre de detail.
    per_group = {}
    for p in pages:
        g = group_of(p)
        per_group[g] = max(per_group.get(g, ''), dates[p])
    if doc_dates:
        per_group['documents'] = max(doc_dates.values())
    files['sitemap.xml'] = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'    <sitemap>\n        <loc>{DOMAIN}{n}</loc>\n'
                  f'        <lastmod>{per_group[n[8:-4]]}</lastmod>\n    </sitemap>\n'
                  for n in sorted(f for f in files if f != 'sitemap.xml'))
        + '</sitemapindex>\n')

    stale = [n for n, body in files.items()
             if not os.path.exists(n) or open(n, encoding='utf-8').read() != body]

    for p, old, new in changed[:10]:
        print(f'  {p[:52]:52} {old} -> {new}')
    if len(changed) > 10:
        print(f'  … {len(changed) - 10} de plus')
    print(f'\nbuild-sitemap: {len(pages)} pages | lastmod mis a jour: {len(changed)} | '
          f'ajoutees: {len(added)} | orphelines: {len(removed)}')
    for g, blocks in sorted(groups.items()):
        print(f'   sitemap-{g}.xml : {len(blocks)} URL')
    if removed:
        print('  A RETIRER:', removed[:5])
    from collections import Counter
    print('  repartition des dates:', dict(Counter(dates.values()).most_common()))

    if write:
        for n, body in files.items():
            if n in stale:
                open(n, 'w', encoding='utf-8', newline='').write(body)
        print(f'  {len(stale)} fichier(s) ecrit(s): {", ".join(sorted(stale)) or "aucun"}')
    elif stale:
        print(f'  (dry run — {len(stale)} fichier(s) a reecrire)')
    if '--check' in sys.argv and (stale or removed):
        print('FAIL: les sitemaps sont perimes — run scripts/build-sitemap.py --write')
        return 1
    return 1 if removed else 0


if __name__ == '__main__':
    sys.exit(main())
