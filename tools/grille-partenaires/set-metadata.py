# -*- coding: utf-8 -*-
"""Pose Title / Author / Subject sur la grille PDF (pypdf). Usage : python tools/grille-partenaires/set-metadata.py"""
import os
from pypdf import PdfReader, PdfWriter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'exemples-devis', 'grille-viabilisation-vrd-spanc-pays-d-aix.pdf')
r = PdfReader(P)
w = PdfWriter()
for pg in r.pages:
    w.add_page(pg)
w.add_metadata({
    '/Title': "Grille estimative : viabilisation, VRD et SPANC en Pays d'Aix – STP Terrassement",
    '/Author': 'STP Terrassement',
    '/Subject': "Prix indicatifs TTC pour géomètres, agences, notaires et diagnostiqueurs",
    '/Creator': 'stp-terrassement.com',
})
with open(P, 'wb') as fh:
    w.write(fh)
r2 = PdfReader(P)
print(len(r2.pages), 'page(s)', r2.metadata.title, '/', r2.metadata.author, os.path.getsize(P), 'octets')
