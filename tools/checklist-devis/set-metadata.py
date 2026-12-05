# -*- coding: utf-8 -*-
"""Pose Title / Author / Subject sur la checklist PDF (pypdf). Usage : python tools/checklist-devis/set-metadata.py"""
import os
from pypdf import PdfReader, PdfWriter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'exemples-devis', 'checklist-verifier-devis-terrassement.pdf')
r = PdfReader(P)
w = PdfWriter()
for pg in r.pages:
    w.add_page(pg)
w.add_metadata({
    '/Title': 'Checklist : vérifier un devis de terrassement – STP Terrassement',
    '/Author': 'STP Terrassement',
    '/Subject': 'Les 15 points à contrôler sur un devis de terrassement',
    '/Creator': 'stp-terrassement.com',
})
with open(P, 'wb') as fh:
    w.write(fh)
r2 = PdfReader(P)
print(len(r2.pages), 'page(s)', r2.metadata.title, '/', r2.metadata.author, os.path.getsize(P), 'octets')
