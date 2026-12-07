#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pied de page commun : un seul modèle, posé à l'identique sur toutes les pages.

L'audit QA du 5 décembre 2026 a trouvé cinq variantes du pied de page, recopiées à la main au fil des
gabarits : sur les 83 guides, le téléphone était en texte brut (pas de lien `tel:`, donc pas d'appel d'un
appui sur mobile) ; huit guides disaient « Garantie Décennale » au lieu d'« Assurance décennale SMA »
(le libellé de l'attestation) ; 25 pages affichaient « © 2025 » et les autres « © 2025-2026 » ; les liens
rapides changeaient d'ordre ; et tous annonçaient « toute la région PACA » alors que la zone est celle des
Bouches-du-Rhône (pays d'Aix, Marseille).

Ce script remplace tout le bloc <footer>…</footer> de chaque page par le modèle ci-dessous (chemins en
`../` pour blog/). Les pages sans pied de page (404, vérification, redirections) ne sont pas touchées.
Le bloc des favoris Google est écrit tel que scripts/build-google-favorites.py le pose, pour que les deux
scripts s'accordent. Un changement du pied de page est un changement de gabarit : il ne date pas les pages
(voir FOOTER_RE dans build-sitemap.py).

Usage :
  python scripts/build-footer.py            # aperçu
  python scripts/build-footer.py --write    # applique
  python scripts/build-footer.py --check    # CI : non nul si une page s'écarte du modèle
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOOTER_RE = re.compile(r'<footer\b[^>]*>.*?</footer>', re.S)

TEMPLATE = '''<footer>
        <div class="container footer-content">
            <div class="footer-col">
                <h2>STP TERRASSEMENT</h2>
                <p>Entreprise spécialisée en travaux publics, VRD et terrassement. Intervention à <a class="u-x20" href="{p}zones-intervention.html">Aix-en-Provence, Marseille et dans les Bouches-du-Rhône</a>.</p>
                <div class="footer-badges">
                    <div class="footer-badge"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i><span>Assurance décennale SMA</span></div>
                    <div class="footer-badge"><i class="fa-solid fa-certificate" aria-hidden="true"></i><span>Devis gratuit sous 24&nbsp;h</span></div>
                </div>
            </div>
            <div class="footer-col">
                <h2>Nos Services</h2>
                <a href="{p}terrassement.html">Terrassement & Fouilles</a>
                <a href="{p}vrd-assainissement.html">VRD & Raccordements</a>
                <a href="{p}amenagement-exterieur.html">Aménagement Extérieur</a>
                <a href="{p}demolition.html">Démolition</a>
                <a href="{p}location-materiel.html">Location de matériel</a>
                <a class="hub-footer" href="{p}enrobe.html">Enrobé</a>
                <a class="hub-footer" href="{p}enrochement.html">Enrochement</a>
                <a class="hub-footer" href="{p}terrassement-piscine.html">Terrassement piscine</a>
                <a class="hub-footer" href="{p}fondations-maison.html">Fouilles de fondations</a>
                <a class="hub-footer" href="{p}mur-soutenement.html">Mur de soutènement</a>
                <a class="hub-footer" href="{p}goudronnage.html">Goudronnage</a>
                <a class="hub-footer" href="{p}viabilisation-terrain.html">Viabilisation de terrain</a>
                <a class="hub-footer" href="{p}raccordement-tout-egout.html">Raccordement tout-à-l'égout</a>
                <a class="hub-footer" href="{p}drainage-terrain.html">Drainage de terrain</a>
                <a class="hub-footer" href="{p}allee-carrossable.html">Allée carrossable</a>
                <a class="hub-footer" href="{p}assainissement-non-collectif.html">Assainissement non collectif</a>
                <a class="hub-footer" href="{p}raccordement-tout-egout-copropriete.html">Tout-à-l'égout en copropriété</a>
                <a class="hub-footer" href="{p}vrd-lotissement.html">VRD de lotissement</a>
                <a class="hub-footer" href="{p}genie-civil-borne-recharge-irve.html">Génie civil borne de recharge</a>
            </div>
            <div class="footer-col">
                <h2>Liens Rapides</h2>
                <a href="/">Accueil</a>
                <a href="{p}qui-sommes-nous.html">Qui sommes-nous</a>
                <a href="{p}realisations.html">Réalisations</a>
                <a href="{p}blog.html">Blog</a>
                <a href="{p}tarifs-terrassement-2026.html">Tarifs 2027</a>
                <a href="{p}outils.html">Calculateurs gratuits</a>
                <a href="{p}zones-intervention.html">Zones d'intervention</a>
                <a href="{p}contact.html">Contact</a>
                <a href="{p}devis-gratuit.html">Devis Gratuit</a>
            </div>
            <div class="footer-col">
                <h2>Contact</h2>
                <p><i class="fa-solid fa-phone" aria-hidden="true"></i> <a class="u-x41" href="tel:+33745142049">07 45 14 20 49</a></p>
                <p><i class="fa-solid fa-envelope" aria-hidden="true"></i> <a href="{p}contact.html" onclick="window.location.href='mai'+'lto:'+'stp13'+'109@'+'gma'+'il.com';return false;"><span class="email-protect" data-user="stp13109" data-domain="gmail.com">[email protégé]</span></a></p>
                <p><i class="fa-solid fa-location-dot" aria-hidden="true"></i> 798 C Chemin de la Roque, 13109 Simiane-Collongue</p>
                <p><i class="fa-solid fa-clock" aria-hidden="true"></i> Lun-Ven : 8h-19h30 · Sam : 11h-19h30</p>
                <div class="footer-social">
                    <a href="https://www.instagram.com/stp.terrassement/" target="_blank" rel="noopener noreferrer" aria-label="Suivez STP Terrassement sur Instagram" title="Instagram"><i class="fa-brands fa-instagram" aria-hidden="true"></i><span class="visually-hidden">Instagram</span></a>
                    <a href="https://www.facebook.com/STPTerrassement" target="_blank" rel="noopener noreferrer" aria-label="Suivez STP Terrassement sur Facebook" title="Facebook"><i class="fa-brands fa-facebook-f" aria-hidden="true"></i><span class="visually-hidden">Facebook</span></a>
                    <a href="https://x.com/stpterrassement" target="_blank" rel="noopener noreferrer" aria-label="Suivez STP Terrassement sur X" title="X (Twitter)"><i class="fa-brands fa-x-twitter" aria-hidden="true"></i><span class="visually-hidden">X (Twitter)</span></a>
                    <a href="https://www.tiktok.com/@stp.terrassement" target="_blank" rel="noopener noreferrer" aria-label="Suivez STP Terrassement sur TikTok" title="TikTok"><i class="fa-brands fa-tiktok" aria-hidden="true"></i><span class="visually-hidden">TikTok</span></a>
                    <a href="https://www.linkedin.com/company/stpterrassement" target="_blank" rel="noopener noreferrer" aria-label="Suivez STP Terrassement sur LinkedIn" title="LinkedIn"><i class="fa-brands fa-linkedin-in" aria-hidden="true"></i><span class="visually-hidden">LinkedIn</span></a>
                    <a href="https://www.youtube.com/@STPTerrassement" target="_blank" rel="noopener noreferrer" aria-label="Suivez STP Terrassement sur YouTube" title="YouTube"><i class="fa-brands fa-youtube" aria-hidden="true"></i><span class="visually-hidden">YouTube</span></a>
                    <a href="https://www.google.com/maps?cid=13986326121576911507" target="_blank" rel="noopener noreferrer" aria-label="STP Terrassement sur Google Maps" title="Google Maps"><i class="fa-brands fa-google" aria-hidden="true"></i><span class="visually-hidden">Google Maps</span></a>
                </div>
            </div>
        </div>
        <div class="copyright" data-nosnippet>
            <p>&copy; 2025-2026 STP Terrassement (SOPHIE TERRASSEMENT PROVENCE) - SIRET 994 240 588 00016 - 798 C Chemin de la Roque, 13109 Simiane-Collongue</p>
            <p class="legal-links"><a href="{p}mentions-legales.html">Mentions Légales</a> &bull; <a href="{p}politique-confidentialite.html">Politique de Confidentialité</a> &bull; <a href="{p}plan-du-site.html">Plan du site</a> &bull; <a href="{p}feed.xml">Flux RSS</a> &bull; <a href="{p}sitemap.xml">Sitemap XML</a><!-- gfav:start --> &bull; <a href="https://www.google.com/preferences/favorites?q=stp-terrassement.com" data-placement="footer" rel="noopener" target="_blank">Ajouter STP Terrassement aux favoris Google</a><!-- gfav:end --></p>
        </div>
    </footer>'''


def footer_for(rel):
    return TEMPLATE.replace('{p}', '../' if rel.startswith('blog/') else '')


def pages():
    os.chdir(ROOT)
    return sorted(f.replace(os.sep, '/') for f in glob.glob('*.html') + glob.glob('blog/*.html'))


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    drift = []
    for rel in pages():
        with open(rel, encoding='utf-8', newline='') as fh:
            t = fh.read()
        found = FOOTER_RE.findall(t)
        if not found:
            continue  # page utilitaire sans pied de page
        if len(found) > 1:
            raise SystemExit(f'{rel}: {len(found)} <footer> blocks')
        want = footer_for(rel)
        if '\r\n' in t:
            want = want.replace('\n', '\r\n')
        if found[0] == want:
            continue
        drift.append(rel)
        if mode == '--write':
            new = FOOTER_RE.sub(lambda m: want, t, count=1)
            with open(rel, 'w', encoding='utf-8', newline='') as fh:
                fh.write(new)
    verb = 'rewritten' if mode == '--write' else 'differ from the shared footer'
    print(f'build-footer: {len(drift)} page(s) {verb}' + (': ' + ', '.join(drift[:10]) + (' …' if len(drift) > 10 else '') if drift else ''))
    if mode == '--check' and drift:
        print('Run: python scripts/build-footer.py --write')
        sys.exit(1)


if __name__ == '__main__':
    main()
