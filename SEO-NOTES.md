# Notes d'implémentation SEO — 31/08/2026

Suivi de l'implémentation du spec technique SEO v1.0. Ce fichier documente ce qui est
**fait dans le code** et ce qui reste **à faire côté administration** (fiche Google,
annuaires). Source de vérité NAP : voir §0 du spec.

## NAP (à utiliser partout, zéro variation)

- **Nom** : STP Terrassement
- **Raison sociale** : SOPHIE TERRASSEMENT PROVENCE — SIRET 994 240 588 00016
- **Adresse** : 798 C Chemin de la Roque, 13109 Simiane-Collongue
- **Téléphone** : 07 45 14 20 49 (+33745142049)
- **Email** : stp13109@gmail.com
- **Horaires** : Lun–Ven 08:00–19:30, Sam 11:00–19:30 (fiche Google ; corrigé le 26/11/2026, `contact.html` et un bloc de l'accueil disaient encore 7h–19h)
- **Site** : https://stp-terrassement.com
- **Fiche Google** : CID 13986326121576911507 · Place ID `ChIJIyE_mcKVyRIRk9JbPYFpGcI`

## Fait dans le code (ce dépôt)

- T-1.2 : géo cohérente partout (43.4302;5.4341 = Simiane-Collongue), meta geo sur les 161 pages,
  adresse complète en footer. *Si les coordonnées exactes du 798 C Chemin de la Roque diffèrent,
  remplacer `43.4302`/`5.4341` (grep) — valeurs issues du spec.*
- T-1.3 : `/avis.html` (noindex) redirige vers le formulaire d'avis Google ;
  QR codes dans `assets/qr-avis.svg` et `assets/qr-avis.png` (à imprimer sur factures et PV de réception).
- T-2.1 : LocalBusiness JSON-LD avec `@id` stable `#organization`, adresse complète, vrai email,
  PagesJaunes dans `sameAs` — sur toutes les pages.
- T-2.3 : plus aucune mention « 4,9/5 · 127 avis » ; wording exact « Notés 5/5 sur Google »
  lié à la fiche réelle. **Aucun `aggregateRating`** tant que la fiche n'a pas un volume d'avis vérifiable.
- T-3.1 : les 12 titles/metas du spec déployés à l'identique (commit dédié du 31/08/2026 pour
  l'attribution CTR dans GSC — comparaison 28 j avant/après à J+28).
- T-4.1/T-4.3 : composant `.cta-local` dans 11 guides (2 emplacements), hub blog en 3 sections ancrées.
- T-5.1/T-5.3 : refresh des 5 pages « striking distance » + section « quel type de roche » (enrochement)
  + nouvel article `blog/prix-terrassement-piscine-dimensions.html`.
- T-6.1 : sitemap sans pages légales, lastmod réels, article ajouté (160 URL).
- T-6.2 : preload de l'image hero (LCP) sur 113 pages.
- T-6.5 : `404.html` personnalisée (suggestion automatique + recherche + liens).

## À faire côté admin (pas de code)

### Fiche Google Business Profile (T-1.1)
Paramétrage complet selon le tableau du spec : catégorie principale « Entreprise de terrassement »,
catégories secondaires, zone de service (17 villes), lien site avec
`?utm_source=google&utm_medium=organic&utm_campaign=gbp`, description 750 c., un service GBP par
prestation, 10 photos nommées `terrassement-fondations-aix-en-provence-01.jpg`…, 1 post/semaine.

### Avis (T-1.3, process)
Objectif 5–10 avis réels/mois. Lien direct :
`https://search.google.com/local/writereview?placeid=ChIJIyE_mcKVyRIRk9JbPYFpGcI`
(ou l'URL courte imprimable `https://stp-terrassement.com/avis.html`).
Réponse du gérant à chaque avis sous 48 h, en mentionnant ville + type de travaux.
Quand la fiche dépassera ~10 avis, mettre à jour le wording « Notés 5/5 » si la note bouge,
ou brancher un widget API Places (`rating` + `user_ratings_total`, cache 24 h).

### Citations NAP (T-7)
PagesJaunes ✓ (pros/64870767). À compléter avec le NAP ci-dessus strictement identique :
Mappy (revendiquer), Houzz, Travaux.com, 123devis, Habitatpresto, Yelp FR, Bing Places,
Apple Business Connect, annuaire CCI Aix-Marseille, Batiactu. Lien vers la racine du site uniquement.

| Annuaire | URL du profil | Date | Statut |
|---|---|---|---|
| PagesJaunes | https://www.pagesjaunes.fr/pros/64870767 | existant | ✓ |
| Mappy | | | à revendiquer |
| Houzz | | | à créer |
| Travaux.com | | | à créer |
| 123devis | | | à créer |
| Habitatpresto | | | à créer |
| Yelp FR | | | à créer |
| Bing Places | | | à créer |
| Apple Business Connect | | | à créer |
| CCI Aix-Marseille | | | à créer |
| Batiactu | | | à créer |

### GSC après déploiement
1. Soumettre `sitemap.xml` à nouveau.
2. Demander l'indexation des pages refreshées (les 12 titles + 6 guides + nouvel article).
3. Vérifier sous 4–6 semaines l'onglet « Améliorations » : FAQ + fil d'Ariane doivent remonter.
4. À J+21 : suivi CTR par page (objectifs : prix-enrobe-m2 ≥ 1,5 %, prix-goudronnage-allee ≥ 1,0 %).
   Rollback : si CTR d'une page chute > 30 %, restaurer l'ancien title de cette page uniquement.

## Spec v2 « Perfection » — état (31/08/2026)

**Fait dans le code** : T-10 (preload/CSS, mesuré au Lighthouse), T-11 (FAQ générées, parité
exacte, 21 doublons fusionnés), T-12 (hygiène), T-20 (compression images −400 Ko, dimensions
déjà complètes sur les 302 img), T-23 (llms.txt daté, 17 guides décrits), T-30 (photos sur les
2 pages sans image, 13 titles formule T-3.2), T-40 (`scripts/seo-qa.py`, vert en --strict sur
165 pages), T-41 (GitHub Action `seo-qa.yml`, testée contre des régressions volontaires).

**Workflow permanent** : après toute modification d'une FAQ visible →
`python scripts/build-faq-schema.py --write` puis `python scripts/seo-qa.py --strict`.
La CI bloque tout push qui réintroduit un des bugs corrigés.

**Reste côté admin (v2 partie D)** : T-50 fiche GBP + avis (inchangé), T-51 analytics avec
4 événements (formulaire devis, clic tel:, WhatsApp, email) + annotation GSC de la date de
déploiement v2, T-52 citations + 3 partenariats de liens/trimestre. Audit axe-core complet
(T-22) : les contrôles statiques (h1 unique, aria-labels, labels de formulaire) sont verts ;
passer l'extension axe DevTools sur 3 gabarits pour la validation finale.

## Triage audit tiers (31/08/2026) — corrigé vs non-actionnable

**Corrigé dans le code** : lien email `href="#"` → fallback réel vers contact.html (168 occurrences) ;
SRI (`integrity` + `crossorigin`) sur le CSS Font Awesome (324 balises) ; lien d'évitement
« Aller au contenu principal » + `<main id="main-content">` sur toutes les pages (y compris
index/404/avis qui n'avaient pas de `<main>`) ; propriété `image` ajoutée aux 10 schemas Article
qui ne l'avaient pas ; `<title>` interne du SVG mur-soutènement remplacé par `aria-label`
(les outils naïfs le comptaient comme un 2ᵉ title de page).

**Révisé au 2e passage d'audit (commit 3af7629)** : le `noindex` hérité des pages légales a été
retiré (le spec ne demandait que l'exclusion du sitemap, qui reste en place) + og:image ajouté.
Le **CSS critique est désormais inliné** sur les 115 pages racine avec styles.css en async —
pattern redevenu viable grâce au calibrage des polices (CLS mesuré 0,002–0,013) ; les articles
de blog gardent la feuille bloquante. **Régénérer le bloc via `scripts/build-critical-css.py`
après toute modification de styles.css.** hreflang fr + x-default auto-référencés ajoutés
partout (site monolingue, documente l'intention de langue).

**3e passage d'audit** : indicateurs de focus rendus réellement visibles (outline 3px sur
:focus-visible et sur les champs du formulaire — l'ancien `outline:none` ne laissait qu'une
ombre à 10 % d'opacité) ; pattern critical+async étendu aux 47 pages blog (CLS mesuré 0),
plus aucune ressource bloquante nulle part ; schema WebSite ajouté sur les 162 pages templates
(sans SearchAction : pas de vraie recherche avec paramètre d'URL — ne jamais en déclarer une
fictive). Non-actionnable : le TTFB de 624 ms signalé sur une page est un cache-miss du CDN
Fastly de GitHub Pages (hébergement statique, aucun travail serveur) ; les téléphones en clair
sont volontaires (NAP visible = exigence du spec) ; fetchpriority sur les images de cartes
refusé (le LCP est le texte du hero, une seule image prioritaire suffit).

**Incident CLS du 31/08 (résolu)** : la vérification Lighthouse post-déploiement a détecté un
CLS de 0,42–0,55 sur les pages hero en production (articles à 0). Cause : le parseur de
`build-critical-css.py` refermait les `@keyframes` à leur première `}` interne — 5 des 6
`@media` de styles.css n'atteignaient jamais le bloc critique, la première frame rendait le
hero en tailles desktop sur mobile puis refluait. Corrigé (parsing à profondeur d'accolades,
keyframes exclus, print exclu), vérifié pixel-identique en rendu critique-seul à 412 px, et
re-mesuré en prod : **CLS 0,002–0,01 partout, desktop 98/100**. Invariant CI ajouté (le bloc
critique doit contenir ≥ 4 @media dont 768px). Leçon : toujours re-mesurer en production après
un changement de stratégie CSS — les simulations locales masquent les timings réels.
`Referrer-Policy` posée en meta (strict-origin-when-cross-origin) — seul « header » réalisable
sans proxy. L'avertissement « inline CSS > 10 Ko » de l'outil est assumé : ces ~11 Ko (≈3 Ko
gzip) sont précisément ce qui rend la première frame fidèle ; le TTFB « lent » signalé change
de page à chaque crawl = cache-miss du CDN, pas un problème de page.

**Audit approfondi (31/08 soir, commit 75a32bc)** : graphe de liens interne parfait
(162/162 pages atteignables depuis l'accueil, profondeur max 2 clics, 0 page orpheline) ;
vraie non-conformité WCAG trouvée et corrigée — les liens ambre #FFB400 sur blanc étaient à
1,78:1 → nouveau token `--link: #B45309` (5,0:1) sur 1 254 liens texte ; hiérarchie de titres
réparée sur 159 pages (footer h4→h2, cartes process h4→h3, 0 saut restant) ; 647 liens internes
vers index.html consolidés vers `/`. CI : budgets Lighthouse hebdomadaires sur la prod
(`.github/workflows/lighthouse-prod.yml`, lundi 06:17 UTC + déclenchement manuel).
**IndexNow** configuré (clé `76d268c7…txt` à la racine) : re-crawl accéléré Bing/Seznam/Yandex —
pour Google, seule l'inspection d'URL dans GSC fait foi (les 12 pages retitrées + sitemap, ~20 min,
côté admin — cf. rapport dev #2 §4). Boîte `contact@stp-terrassement.com` : si elle a existé,
mettre une redirection vers stp13109@gmail.com ; sinon rien. Web3Forms : activer la restriction
de domaine de la clé d'accès dans le dashboard (la clé est publique par design, la restriction
empêche son réemploi ailleurs).

**« Inline CSS 34,4 Ko » (audit tiers, LOW) — décompte réel et position** : le bloc critique
généré fait 10–11 Ko stables (≈2,6 Ko gzip) ; le reste = attributs `style=""` hérités du thème
(jusqu'à 23 Ko sur l'accueil) + styles propres aux articles. Externaliser les attributs = refactor
massif à risque visuel pour un LOW ; élaguer le bloc critique par page ferait ~−4 Ko sur les
articles mais fragmenterait un pattern qui a déjà causé deux incidents CLS avant d'être stabilisé
et vérifié pixel-perfect — refusé, la fiabilité prime sur le compteur. Prochain vrai levier perf
mobile (score 0,79 accueil) si souhaité un jour : remplacer Font Awesome (CSS 19 Ko + woff2
115/153 Ko) par des SVG inline — chantier visuel à part entière.

**Durcissement « GitHub Pages only » (Cloudflare et Netlify écartés par le propriétaire)** :
le plafond de la plateforme est atteint — **CSP complète en meta** sur les 161 pages
(appliquée par les navigateurs : default-src/script/style/font/img/connect/form-action
restreints à self + cdnjs + web3forms ; `frame-ancestors` volontairement omis car ignoré
en meta par la spec) + **frame-buster JS inline** (seule mitigation clickjacking possible
sans header ; contournable via sandbox, mais c'est le maximum atteignable). Vérifié :
rendu intact icônes comprises, formulaire OK. **Les lignes « Security » de l'outil d'audit
resteront rouges** : il teste les *headers HTTP*, que GitHub Pages ne peut pas émettre —
la protection réelle côté navigateur, elle, est en place. Ce point est définitif tant que
l'hébergement reste GitHub Pages seul.

**Limites plateforme GitHub Pages (pas de headers custom possibles)** : HSTS,
X-Frame-Options/frame-ancestors (le CSP en meta ignore frame-ancestors par spec),
Access-Control-Allow-Origin:* (posé par GitHub, sans risque pour un site statique public sans
credentials). **Seule vraie solution si exigé : passer le DNS derrière Cloudflare (gratuit) et
poser HSTS + frame-ancestors + security headers au proxy.** Décision propriétaire.

## Mesures Lighthouse production (31/08/2026, après v2)

| Gabarit | Mobile (simulé 4G lent) | Desktop |
|---|---|---|
| Accueil | 79 · LCP 4,0 s · CLS 0 · TBT 0 | — |
| Page ville (terrassement-marseille) | 81 · LCP 3,8 s · CLS 0,001 · TBT 0 | **98 · LCP 0,9 s · CLS 0,004** |
| Article (prix-enrobe-m2) | 84 · LCP 3,4 s · CLS 0 · TBT 0 | — |

Baseline avant v2 (même gabarit ville, mobile) : 62 · LCP 3,1 s · **CLS 0,311** · TBT 660 ms.
CLS et TBT sont à zéro partout ; le LCP mobile simulé reste au-dessus de 2,5 s à cause du
chemin réseau simulé (HTML + CSS bloquante + polices sur 1,6 Mbps). Les 2 leviers restants,
volontairement non appliqués (refactor lourd / coût de maintenance) :
1. inliner le critical CSS sur les 165 pages (gain estimé ~0,5-1 s de FCP simulé) ;
2. remplacer Font Awesome (CSS 19 Ko + woff2 115/153 Ko async) par des SVG inline.
À réévaluer avec les données CrUX réelles dans GSC/PSI à J+28 avant d'engager ce chantier.

## Décisions spec v2 (31/08/2026)

- **T-10** : preload de l'image hero supprimé partout. Mesuré au Lighthouse : le LCP est le
  **texte** du hero, pas l'image de fond (couverte à 85-92 % par l'overlay) ; le preload coûtait
  ~1 s de LCP. `styles.css` est repassé en feuille bloquante simple : le pattern preload+onload
  faisait rendre la page sans styles puis reflow complet (CLS mesuré 0,311 → 0,06).
- **T-11** : le schema FAQPage est désormais **généré** depuis le HTML visible par
  `scripts/build-faq-schema.py` (à relancer après toute modification d'une FAQ visible,
  puis re-passer `scripts/seo-qa.py`). Ne plus jamais éditer un bloc FAQPage à la main.
- **T-12** : `v38cnl93ujw3zgpz916ykx807t2c3v.html` = fichier de vérification de plateforme
  (contient uniquement son token, public par conception) → conservé, `Disallow` retiré de
  robots.txt pour ne pas bloquer la vérification. Les 4 schemas HowTo des pages piliers ont été
  supprimés : leurs étapes n'apparaissaient pas dans le texte visible (0-1 sur 5-6) et Google
  n'affiche plus de résultats enrichis HowTo depuis 2023. `.claude/` retiré du repo (.gitignore).

### Validation métier
Les fourchettes de prix (titles, FAQ, tableaux, devis types) reprennent celles du spec et des pages
existantes — **à faire valider par le métier** avant/juste après mise en ligne.
Valider chaque gabarit modifié sur https://search.google.com/test/rich-results.

## 2026-09-03 — Audit complet, enrichissement schema, 3 nouvelles pages

Audit lecture seule (11 catégories) puis corrections, puis 3 passes de vérification.

### Corrections
- `scripts/build-faq-schema.py` : une réponse s'arrête au premier bloc `<aside|div|section|figure|table>` ; les 11 réponses polluées par le texte du `cta-local` sont régénérées propres.
- Schéma `Service` (107 pages) : ajout `@id` (`canonical#service`), `name` (« {serviceType} à {ville} »), `url` ; `areaServed` City → `sameAs` Wikipédia (20 communes vérifiées HTTP 200).
- Nœud `LocalBusiness` (162 pages, y compris `provider`) : `url`, `image`, `logo`, `priceRange`, `geo`, `hasMap` (cid Google), `openingHoursSpecification` Lun-Sam 07:00-19:00.
- `og:image:width/height/alt` sur toutes les pages (dimensions lues sur les fichiers).
- Schéma de type page sur les 7 pages qui n'en avaient pas : CollectionPage (blog, réalisations), ContactPage (contact, devis), WebPage (zones, mentions, politique), reliés à `#website` et `#organization`.
- `robots.txt` : `Allow: /` explicite pour GPTBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended.
- `realisations.html` : section « Les types de chantiers que nous réalisons » (6 familles, liens prix), sans projet inventé.

### Nouvelles pages
- `tarifs-terrassement-2026.html` : grille de prix par poste, chaque ligne reprend la fourchette du guide qu'elle relie ; schéma WebPage + OfferCatalog ; lien « Tarifs 2026 » dans le footer de toutes les pages.
- `lexique-terrassement.html` : 45 définitions, schéma `DefinedTermSet` généré depuis le texte visible, `sameAs` Wikipédia uniquement sur les URL vérifiées.
- `blog/prix-terrassement-rocheux-brh.html` : sol rocheux, BRH, calcaire de Provence, 3 exemples chiffrés, FAQ ; Article avec `about` entités, `wordCount`, `spatialCoverage`.
- Intégration : sitemap, feed.xml, maj-recentes, llms.txt, 404 (liens + index de recherche), carte blog, RECRAWL.md.

### Nouveaux invariants seo-qa
`og:image:width/height/alt` présents ; `Service` avec `@id/name/url` ; `LocalBusiness` avec `geo/hasMap/openingHoursSpecification` ; au moins un schéma de type page ; aucune réponse FAQ contenant le texte d'un bouton `cta-local` ; le check WebSite tolère les deux formats JSON.

### Piège rencontré
Insertion d'un lien dans un footer sur une seule ligne : calculer l'indentation avec `rfind('
')` duplique le préfixe de ligne (29 pages avec un `<div` orphelin, détecté par validate.py avant push). Toujours re-valider l'équilibre des balises après une insertion générique.

### Vérification finale 2026-09-03 (3 passes)
1. Locale : seo-qa --strict (168 pages), validate.py, deep_audit (165/165 atteignables, profondeur max 2, 0 id dupliqué, 0 saut de titre, 0 référence @id non résolue), check_dates (0 désync), feed/fresh-links --check.
2. Live : 3 nouvelles URL en 200 avec schémas, sitemap 163 URL, feed 48 entrées, robots IA, 404 ; CI SEO QA + IndexNow + Pages verts sur f6ab27a, f1d44ee, 5c5e1d0.
3. Lighthouse production : SEO 100, bonnes pratiques 100, TBT 0 partout ; accessibilité 96 → 100 après correction des 3 contrastes (h3 d'article ambre 1,78:1 → `--link` 5,0:1 ; marque navbar ; WhatsApp `#25D366` → `#075E54`, 7,7:1) ; perf mobile 74-95, desktop 98.

### CLS : lire les bons chiffres
En mode `simulate` (défaut), Lighthouse a attribué un CLS de 0,181 à l'image lazy de l'article sol rocheux sur une mesure sur deux, alors que la même page donnait 0,009 juste avant. Reproduit en local avec `--throttling-method=devtools` sur quatre variantes (témoin, `aspect-ratio` explicite, sans image, sans lazy) : CLS strictement identique (0,046 / 0,016) dans les quatre cas, uniquement dû aux permutations de polices (h1 Oswald 0,03, paragraphes Inter 0,016). L'image est hors de cause ; le 0,181 est un artefact d'attribution du mode simulé (image lazy chargée pendant la capture pleine page). Règle : pour diagnostiquer un CLS, mesurer avec `--throttling-method=devtools` et faire un A/B local sur une copie servie par `python -m http.server`, jamais conclure sur une seule mesure simulée.

## 2026-09-03 (2e passe) — icônes, contraste, débordement mobile, validité

Constats de la passe « secrets » et corrections, toutes vérifiées en local avant push.

### Icônes : 6 classes Font Awesome Pro invisibles, puis auto-hébergement
- `fa-excavator` (icône du logo, 165 pages), `fa-merge`, `fa-shield-check`, `fa-shovel`, `fa-wall`, `fa-wall-brick` n'existent pas dans FA Free 6.5.1 : elles ne s'affichaient nulle part. Remplacées par des icônes Free (`fa-person-digging`, `fa-network-wired`, `fa-shield-halved`, `fa-trowel`, `fa-trowel-bricks`).
- Font Awesome n'est plus chargé depuis cdnjs (19 Ko CSS + 268 Ko de polices tierces) : sous-ensemble généré par `fontTools` depuis les webfonts officielles (`fonts/fa-solid-subset.woff2` 20 Ko / 187 glyphes, `fonts/fa-brands-subset.woff2` 2 Ko / 13 glyphes, licence dans `fonts/FONT-AWESOME-LICENSE.txt`), règles CSS ajoutées à `styles.css` et inlinées dans le bloc critique (jeton `fa-`), deux preloads. Vérification : rendu des 204 icônes pixel-identique au CDN (0 px de différence). Si une nouvelle icône est utilisée, régénérer le sous-ensemble (script `fa_subset.py` de la session, ou refaire : cmap depuis all.min.css → pyftsubset).
- `seo-qa` refuse désormais toute référence cdnjs et exige les deux preloads.

### Contraste (accessibilité 92-97 → 100)
- 1 837 textes ambre `#FFB400` en style inline sur fond clair (1,78:1) basculés vers `var(--link)` ; 20 conservés sur fond sombre. Décision élément par élément par luminance réelle du fond calculée dans Chrome headless (`classify_amber.mjs`), jamais par remplacement aveugle.
- `--link` `#B45309` → `#A64B07` (5,2:1 sur le fond crème des `cta-local`, 5,8:1 sur blanc) ; `--text-light` `#6b7280` → `#5f6b7b` (4,8:1 sur `--gray`).
- Règles : `.subtitle`, `.blog-tag`, lien actif du menu (règle injectée par `js/script.js`), h1 des pages légales, `.contact-infos .info-item`, texte du footer, `.email-protect`.

### Débordement horizontal mobile (réel, mesuré en émulation 412 px)
- `.feature-list li` / `.service-list li` étaient en `display:flex` : chaque fragment de texte et chaque `<strong>` devenait un item flex séparé par le `gap`, la ligne débordait de 9 à 79 px (pages service et ville). Icône en absolu, texte en bloc normal.
- `.grid-2 > *` etc. : `min-width: 0` (une image de 470 px ou un mot long forçait la colonne `1fr` au-delà de l'écran).
- Listes multi-colonnes (`columns: 3` sur blog.html, `columns: 2` sur le lexique) : largeur mini de colonne pour retomber à 2 colonnes sur mobile.
- Contrôle : `scrollWidth == 412` sur 10 gabarits.

### Validité W3C et divers
- Suppression de `<meta http-equiv="X-Content-Type-Options">` (valeur invalide, inopérante en meta), des `/>` sur les éléments vides, des rôles ARIA redondants, de `autocomplete` sur la case honeypot ; `<style>` du body de l'accueil déplacé dans le head.
- Appel ERP (`admin.stp-terrassement.com`) retiré de `js/script.js` et `script.min.js` : le propriétaire confirme que l'envoi Web3Forms suffit ; la CSP reste stricte.
- `sitemap.xml` : lastmod 2026-09-03 sur réalisations, devis, blog (contenu visible modifié). Schémas `Article` alignés (author/publisher `@id`, `isPartOf`, `inLanguage`).
- LCP réel (throttling devtools) : accueil 2,07 s, ville 1,64 s, tarifs 2,07 s ; les 3,5-4 s du mode simulé sont le pessimisme de Lantern face aux ressources préchargées.
- Test « premier rendu » : styles calculés identiques entre bloc critique seul et rendu complet ; seules différences de pixels = animations (`@keyframes` volontairement hors bloc critique).

### TBT accueil et `content-visibility`
Après suppression du CDN, le FCP de l'accueil est passé de ~3,9 s à ~2,1 s (simulé) : la fenêtre TBT commence plus tôt et capte désormais le layout complet du DOMContentLoaded (profil de trace : 213 ms de Layout sur 1 241 éléments, 3 ms de JS). Correctif ciblé accueil uniquement : `main > section.section:nth-of-type(n+3) { content-visibility: auto; contain-intrinsic-size: auto 1200px }` (A/B local ×3 : TBT 50 → 2, style/layout −30 %, CLS 0, pixels du premier écran identiques hors animations). Non généralisé aux autres gabarits (TBT déjà 0) ; les deux premières sections restent en rendu immédiat car la première chevauche le premier écran. Le CLS 0,181 intermittent de l'article sol rocheux n'a pas été reproduit sur 16 mesures locales supplémentaires (avec et sans image, avec polices de repli forcées) : artefact rare du mode simulé, aucune cause dans la page.

## 2026-09-03 — Spec SEO v1.0 (auditeur externe) : faisabilité et livraison

Contrainte rappelée : GitHub Pages seul (décision propriétaire), Web3Forms seul canal des demandes, aucun outil de mesure choisi.

| Ticket | Statut | Détail |
|---|---|---|
| SEO-01 mesure | partiel | `js/track.js` livré (événements `appel_telephone`, `clic_whatsapp`, `clic_email`, `devis_envoye` émis une fois après la réponse OK de Web3Forms via `stp:lead`). Aucune donnée ne part tant qu'aucun outil n'est chargé : choix Plausible/GA4, vérification domaine Search Console et ajout du domaine de l'outil à la CSP (`script-src`, `connect-src`) restent côté propriétaire. |
| SEO-02 visuels | intérimaire | 47 articles reçoivent 1 photo topique existante (dimensionnée, lazy, légende honnête) et `Article.image` devient un `ImageObject` réellement présent dans la page. Les photos par article, schémas et avant/après dépendent du client. |
| SEO-03 images | partiel | Cartes Open Graph 1200×630 par famille (7 fichiers `images/og/`), balises `og:image`/`twitter:image` mises à jour partout. `srcset`/AVIF/2400 px impossibles sans originaux photo. |
| SEO-04 preuve | non fait | Nombre d'avis réel, attestation décennale, études de cas : contenu propriétaire. Aucun `aggregateRating` ajouté (règle conservée). |
| SEO-05 cannibalisation | option B déjà en place | Les 11 pages satellites lient leur page principale dans les 2-18 % du contenu. L'option A (fusion + 301) n'est pas faisable sans redirection serveur ; le repli meta-refresh n'a pas été appliqué : décision stratégique à prendre par page. |
| SEO-06 maillage | fait | Cartes « communes voisines » géographiques (20) + liens contextuels dans les articles (11) + 3 paragraphes de proximité : plus aucune page sous 5 liens entrants. Accueil : 101 liens internes uniques (les 214 de l'audit comptaient les doublons). |
| SEO-07 barre d'appel | fait | `.callbar` sur les 164 pages gabarit, safe-area iOS, cibles 48 px, bouton flottant masqué sur mobile, `body{padding-bottom:76px}`. |
| SEO-08 mobile | fait | Parallaxe désactivée ≤ 1024 px, `overflow-x:hidden` retiré du body (scrollWidth = clientWidth vérifié à 360/390/414 sur 15 gabarits), planchers 16 px / 14 px, `.brand-sub` 12 px. |
| SEO-09 icônes | fait | PNG rendus depuis favicon.svg par Chrome headless (180/192/512 + maskable), `manifest.json`, balises sur toutes les pages. |
| SEO-10 contraste | fait | 38 textes `#A64B07` sur fonds sombres ou dégradés remis en ambre (la classification précédente ignorait les dégradés) ; jetons `--primary-ink-light` / `--primary-ink-dark`. |
| SEO-11 Cloudflare | refusé | Contraire à la décision d'hébergement. Conséquence : en-têtes HTTP, Brotli, cache long et 301 restent impossibles. |
| SEO-12 sitemap / RGPD / champs | fait | Pages légales dans le sitemap (165 URL, lastmod réel), Web3Forms nommé dans la politique (durée de conservation « 12 mois maximum » à confirmer par le propriétaire), mention sous les 3 formulaires, champs `commune` (obligatoire) et `delai` (facultatif tant que le taux de complétion n'est pas mesuré). |
| Annexe C | fait | `tools/seo-check.mjs` dans le dépôt. |

Effet de bord corrigé au passage : dans 46 articles le bloc « Pour Aller Plus Loin » était un `<h3>` à l'intérieur de la section FAQ, donc le `FAQPage` généré contenait une fausse question. Passé en `<h2>`, schémas régénérés.

## 2026-09-03 — Illustrations générées (SEO-02 / SEO-03 sans photos client)

- 69 illustrations techniques générées avec l'API Gemini (`gemini-3.1-flash-image`, 2752 × 1536, style vectoriel isométrique / coupe, charte ambre + marine, aucun texte) : une par article (48) et une pour chaque page hors blog qui manquait de visuel (21). Sujets et légendes dans le catalogue de session ; **chaque figure est légendée « Illustration »**, jamais présentée comme une photo de chantier réel ni localisée.
- Variantes `images/illustrations/<slug>-{400,800,1600}.{webp,avif}` (AVIF ≈ 8 / 25 / 63 Ko), `<picture>` AVIF → WebP, `srcset` + `sizes`, `width="1600" height="900"`, `loading="lazy"`, `decoding="async"`, CSS `.post-figure`. Total ajouté au dépôt : ≈ 19 Mo d'illustrations + 6,7 Mo de cartes OG.
- Articles : figure placée avant le 2e `<h2>`, `Article.image` = l'illustration en `ImageObject` (unique par article, présente dans la page), carte Open Graph 1200 × 630 par article (`images/og/blog/`) avec titre et bandeau marque.
- Pages : illustration après le premier paragraphe de la première section, plus une photo existante quand la page n'en avait aucune → toutes les pages indexables ont ≥ 2 images sauf les deux pages légales (choix : pas d'image décorative sur des mentions légales ; l'outil de l'annexe C les signale).
- `sitemap.xml` : 69 entrées `<image:image>` supplémentaires.
- Incident corrigé : 10 articles sans bloc `.article-meta` avaient reçu la photo d'illustration **avant `<head>`** (ancre introuvable → position 0). Déplacées dans l'article ; invariant seo-qa « le document commence par `<!DOCTYPE html>` ».
- Clé API : utilisée depuis un fichier du scratchpad, jamais dans le dépôt ni dans une commande ; à révoquer côté propriétaire après lecture.

## 2026-09-03 — Alignement sur la fiche Google (source de vérité NAP)

Fiche publique lue en navigateur headless (consentement accepté, lecture seule) : STP Terrassement, catégorie « Entreprise de terrassement », 798 Chem. de la Roque 13109 Simiane-Collongue, **note 5,0 sur 3 avis**, **horaires lun-ven 08:00-19:30, sam 11:00-19:30, dim fermé**, repère Plus code CFG5+GJ ≈ **43,42634 ; 5,45900**, 3 photos (miniatures 533 px, originaux non accessibles).

Écarts corrigés sur le site :
- Horaires : « Lun-Sam 7h-19h » (footer des 165 pages + `openingHoursSpecification` de 173 nœuds) → horaires de la fiche.
- Coordonnées : 43,4302 ; 5,4341 (≈ 2 km à l'ouest du repère de la fiche) → 43,42634 ; 5,45900 sur `geo.position`, `ICBM` et 189 nœuds `GeoCoordinates` ; constante `GEO` de seo-qa mise à jour, ancienne valeur ajoutée aux valeurs interdites.
- Preuve (SEO-04) : les 11 mentions « Notés 5/5 sur Google » deviennent un bloc `.proof-google` lié à la fiche avec le nombre réel d'avis (`<span data-review-count>3</span>`), idem carte statistique de l'accueil et bloc contact ; aucun `aggregateRating` ajouté. **À chaque nouvel avis, mettre à jour les `data-review-count`** (recherche du motif dans le dépôt) ; l'ancienne formule « Notés 5/5 » est désormais interdite par seo-qa.
- llms.txt : horaires et avis ajoutés.

Reste côté propriétaire : collecter des avis (3 aujourd'hui ; avis.html + QR existent), envoyer les originaux des 3 photos de la fiche pour remplacer des illustrations, vérifier que le repère de la fiche est bien le bon (le site le suit désormais).

## 2026-09-03 (4e passe) — audit tiers n° 4

Lignes visibles (message tronqué après « Duplicate headin… ») et réponses :
- **CSS inline 39 Ko** : l'outil additionne les attributs `style` (18 450 sur le site, 934 Ko cumulés). Les 30 motifs les plus répétés (11 442 attributs) sont devenus des classes utilitaires `u-*` (règles dans styles.css **et** dans le bloc critique, jeton `u-`, pour un premier rendu identique). Le reste (styles uniques) est conservé.
- **Tableaux sans légende** : 154 `<caption>` générées depuis le titre h2/h3 qui précède chaque tableau ; invariant seo-qa.
- **Liens icônes sans texte** (réseaux sociaux, Google Maps, WhatsApp flottant) : texte masqué visuellement (`.visually-hidden`, inline dans le bloc critique) ajouté dans 1 155 liens ; invariant seo-qa.
- **`srcset` manquant** : variantes 400 px générées pour les 9 photos existantes (`images/<nom>-400.webp`), `srcset`/`sizes` sur 369 balises + sur les `<img>` de repli des 69 `<picture>`.
- **2 images au-dessus du pli sans `fetchpriority`** : première image de chaque page en `eager` + `high` (règle de la spec), deuxième en `high` (reste en lazy : l'attribut n'agit qu'au moment du chargement). 230 balises.
- **En-têtes HTTP** (CSP, Referrer-Policy, Permissions-Policy, X-Content-Type-Options) : impossibles sur GitHub Pages, comme documenté ; `referrer` et CSP existent en meta.
- **Téléphone en clair** : voulu (entreprise locale, la spec exige le numéro visible).
- **Premier octet lent au premier appel (28 pages)** : cache CDN GitHub Pages froid ; le second appel est à 8 ms ; rien à faire côté site.
- **Titres dupliqués** : l'outil vise probablement les titres de cartes répétés dans une même page ; aucun doublon exact de `<h3>` détecté après vérification, ligne non reproduite.
- Piège rencontré : la feuille contenait déjà un commentaire `/* --- UTILITIES --- */`, la garde d'idempotence du script a cru le bloc présent et les règles `u-*` n'ont pas été écrites au premier passage (11 442 éléments sans style dans l'arbre de travail, détecté par le contrôle des styles calculés avant tout push). Règle : une garde d'idempotence doit tester un marqueur unique. Les utilitaires portent `!important` car un attribut inline gagnait toujours sur la feuille.

## 2026-09-03 — Audit final approfondi (dernière passe)

Nouveaux angles, tous exécutés sur les 165 pages : validation du vocabulaire schema.org propriété par propriété (contre le graphe officiel `schemaorg-current-https.jsonld`), axe-core en viewport mobile, validateur W3C Nu sur toutes les URL de production, ancres de fragments, mojibake, liens `http://`, textes placeholders, fichiers orphelins, cohérence des `lastmod`.

Corrigé :
- schema.org : `speakable` retiré des nœuds `Service`/`LocalBusiness` (réservé aux types page, ré-attaché sur `WebPage` quand il existe), `PriceSpecification` + `unitText` → `UnitPriceSpecification` (26 nœuds), `legalName` retiré d'un `Article`, `City.postalCode` → `address` PostalAddress (8 pages). Le vocabulaire est désormais propre et gardé par seo-qa.
- W3C : 21 `<` littéraux échappés en `&lt;` (« < 500 m² ») sur 17 pages ; ces caractères cassaient aussi l'extraction des FAQ (texte avalé) → FAQPage régénérés depuis le texte corrigé ; `<style>` déplacé hors de `<main>` (zones-intervention). Restent deux avertissements advisory : h1 à l'intérieur de `<section>` sur les 48 articles et « section sans titre » sur les hero des pages légales (h1 présent).
- axe-core : la seule violation réelle était `scrollable-region-focusable` (tableaux à défilement horizontal non atteignables au clavier) → `tabindex="0" role="region" aria-label` sur 24 conteneurs, gardé par seo-qa. Les 3 613 « contrastes » signalés juste après le chargement sont un artefact : l'animation d'apparition des cartes (opacité en transition) fausse la couleur calculée ; 0 violation 2,5 s après le chargement.
- `sitemap.xml` : `lastmod` 2026-09-03 sur les 65 pages dont le contenu visible a changé (illustrations, accueil, contact) ; RECRAWL.md régénéré (80 pages à soumettre).
- Budgets Lighthouse de la CI hebdomadaire resserrés (desktop ≥ 95, mobile ≥ 88, LCP mobile ≤ 3,2 s).
- Non modifié, assumé : 70 titres à deux séparateurs « | » (réécriture = décision CTR, la spec impose une attribution par commit) ; `images/logo-stp-terrassement.webp` n'est référencé que dans le JSON-LD (faux positif « orphelin »).
- axe-core (second passage, avec délai de stabilisation) : 21 lignes d'en-tête de tableau en blanc sur ambre (1,78:1) passées en texte sombre (9,7:1), `tabindex="0"` sur les 115 tableaux `.price-table` à défilement propre, libellés de régions uniques (« Tableau : {légende} »). Résultat : 0 violation sur les 8 pages les plus concernées, 0 sur l'échantillon accueil / ville / contact.

## 2026-09-03 (5e passe) — audit tiers n° 5 (re-check)

- **Titres dupliqués (20 pages)** : trois causes. Cartes de maillage répétant une carte « service » déjà présente sur la même page (96 cartes retirées, aucune perte de lien entrant : même page, même cible) ; questions de FAQ reprenant un h2 du contenu ou présentes dans deux sections FAQ (7 reformulées « En résumé : … », schémas régénérés) ; trois doublons de contenu renommés. Résultat : 0 doublon sur 165 pages.
- **Landmark `<header>` absent** : `<header class="article-header">` autour du h1 (+ méta) des 49 articles et du lexique ; `.page-hero` des pages légales devient un `<header>`.
- **H1 trop longs** : 51 H1 raccourcis sous 70 caractères en tronquant la seconde ligne item par item (alt Open Graph mis à jour), un cas manuel.
- **Balises sociales des pages légales** : og:title / description / url / type / locale, twitter:card / title / description ajoutés.
- **Trop de liens (accueil 234, blog 217)** : liste « Nos interventions » du footer retirée (13 pages, doublon du bloc zones), colonne « Aménagement & Spécialités » retirée de l'accueil (pages toujours liées depuis les pages villes et services ; un lien compensatoire pour enrochement-fuveau), deux auto-liens « Accueil » retirés de l'accueil → 199 et 199.
- **CSS inline 17,7 Ko** : le générateur élague désormais, page par page, les règles du bloc critique dont les classes n'apparaissent pas dans la page (classes ajoutées par JS en liste blanche) : articles ≈ 9,5 Ko, pages légales ≈ 10 Ko, pages hero ≈ 15-16 Ko (la barre des 10 Ko de l'outil n'est pas atteignable sur les pages hero sans dégrader le premier rendu). Les règles `.post-figure` sont ajoutées au bloc critique : la marge des figures arrivait avec la feuille et produisait le CLS 0,03 des articles.
- Contrôles : premier rendu critique vs complet inchangé (différences = animations et bruit de dégradé, styles calculés identiques), 0 titre dupliqué, QA/validate/feed/FAQ verts.
- Non modifiables : en-têtes HTTP (CSP, Referrer-Policy, Permissions-Policy, X-Content-Type-Options, Content-Language), extension `.html` des URL (changer les URL sans 301 est exclu), premier octet froid du CDN, DNS GoDaddy.

## 6e passe (2026-09-03) — CLS résiduel des titres : Oswald en `font-display: optional`

Symptôme : CLS ≈ 0,03 sur les articles (throttling devtools), attribué au swap de la police Oswald sur les titres.

Diagnostic (Chrome headless, 412 px, 8 gabarits, 302 titres) :
- tous les titres h1–h3 sont en `text-transform: uppercase` (règle globale), donc le repli « Oswald Fallback » calibré à 77,8 % est le bon ; une piste « repli casse mixte » (91 %) a été testée puis abandonnée (elle aggravait : 35 à 64 titres décalés selon la valeur).
- le ratio largeur Oswald/Arial par chaîne va de 0,99 (p10) à 1,05 (p90) : aucune valeur unique de `size-adjust` ne supprime les changements de nombre de lignes (balayage 76 → 80 % : 11 à 20 titres décalés sur 302, 2 à 4 H1). 77,8 % reste l'optimum et n'est pas modifié.
- A/B local avec polices retardées de 1,5 s : `swap` → CLS 0,083 (page ville, héros) et 0,031 (tarifs) ; `optional` → ≤ 0,0025 (résidu Inter sur `.badge`). Sans retard : 0 dans les deux cas.

Correctif : les 2 blocs `@font-face` d'Oswald passent en `font-display: optional` (styles.css + bloc critique). La police est préchargée, donc utilisée dès le premier rendu quand elle arrive à temps ; sinon le repli calibré reste pour cette vue et aucun décalage n'est possible. Inter (corps) garde `swap` : son repli est calibré à 1,000 et son résidu est négligeable.

Piège : `getComputedStyle(el).fontFamily` renvoie la pile déclarée, pas la police effectivement rendue — pour savoir quelle face est affichée, comparer les hauteurs/largeurs mesurées ou `document.fonts.check`.

Complément (même jour) — Inter aussi en `optional` : en retardant chaque famille séparément (Chrome headless, 412 px), seul le swap d'Inter décale la mise en page : 0,023 sur `prix-enrobe-m2` et 0,085 sur `terrassement-piscine-guide` (les spans de `.article-meta` se recomposent) ; Oswald (optional), icônes FA et images donnent 0. Les 2 blocs `@font-face` d'Inter passent donc aussi en `font-display: optional` : première visite lente = Arial calibré (repli « Inter Fallback »), visites suivantes = Inter depuis le cache. Aucune police du site ne peut plus décaler la mise en page après le premier rendu.

Dernier résidu (polices toutes retardées, 16 gabarits × 2 largeurs) : 0,009 sur la ligne `.article-meta` de 2 articles en mobile, quand les glyphes d'icônes arrivent après un premier rendu aux métriques Arial. Correctif : les `<i>` de `.article-meta` ont une boîte de largeur fixe (1,25 em, centrée) → 0 partout.

## 7e passe (2026-09-03) — export d'audit n° 4 : priorisation des images, CSS inline, titre dupliqué

**Images au-dessus de la ligne de flottaison (45 pages signalées).** L'outil ne mesure pas la position réelle : un sondage Chrome (167 pages × 412 px et 1366 px) donne la position de chaque `<img>` et l'élément LCP. Résultat : 49 images seulement sont réellement dans le premier écran, 162 pages portaient `loading="lazy"` ET `fetchpriority="high"` sur la même balise (contradictoire : le navigateur diffère puis priorise), et 116 images hors écran étaient en `eager`. Les attributs sont désormais posés d'après la mesure : 48 images `eager` + `fetchpriority="high"`, tout le reste `lazy`. Invariant seo-qa : aucune image ne peut être `lazy` et prioritaire à la fois.

**Vraie LCP des pages de service/ville : l'image de fond du héros.** Sur 47 pages, l'élément LCP mesuré est `images/hero-terrassement-bouc-bel-air.webp` (fond CSS). A/B local, Lighthouse throttling devtools, 3 exécutions alternées :

| page | sans préchargement | avec préchargement |
|---|---|---|
| demolition.html | LCP 2268 ms | **1930 ms** |
| terrassement-gardanne.html | 1666 ms | 1642 ms |
| index.html | 1739 ms | **1848 ms** (dégradation) |

Le préchargement n'est donc posé que sur les 47 pages dont la LCP est cette image ; la liste est figée dans `scripts/hero-lcp-pages.txt` et seo-qa l'exige là et l'interdit ailleurs (l'ancienne règle « jamais précharger un fond CSS » venait d'une mesure sur des pages où la LCP est le texte du héros : les deux mesures sont vraies, elles ne portent pas sur les mêmes pages).

**CSS inline 35,4 Ko (accueil).** Décomposition réelle : 15,7 Ko de bloc critique + 19,3 Ko d'attributs `style`. 99 valeurs répétées (6 296 occurrences, 383 Ko) sont devenues des classes `.u-xN` avec `!important`. Les propriétés d'animation (`transition`, `animation`) ne prennent pas `!important` pour rester surchargeables par `prefers-reduced-motion`. Accueil 35,4 → 24,5 Ko ; médiane du site 16,3 → 16,8 Ko (le bloc critique augmente un peu puisqu'il embarque les nouvelles classes, mais l'octet est mutualisé au lieu d'être répété). Bloc critique gzippé : 4,3 à 4,6 Ko.

Vérification de la conversion (avant/après, deux serveurs locaux) : 166 pages × 2 largeurs, 17 940 éléments convertis comparés propriété par propriété en style calculé → 2 écarts, tous deux sur `404.html`, qui ne charge pas `styles.css` : ses styles en ligne sont restaurés et le script ignore désormais toute page sans feuille partagée. Contrôle `prefers-reduced-motion` : 5 216 éléments, 0 différence. 32 captures pleine page (16 pages × 2 largeurs, animations désactivées) : **0 pixel de différence**.

**Titre dupliqué (accueil).** « VRD & Assainissement » apparaissait en `h3` de carte de service et en `h3` de colonne du maillage. La colonne devient « VRD & Assainissement par Ville », aligné sur ses colonnes sœurs. Le détecteur précédent ne décodait pas les entités HTML (`&amp;`), d'où l'oubli.

**Toujours impossibles sur GitHub Pages** (aucune action possible sans CDN, l'hébergement est un choix du propriétaire) : `Access-Control-Allow-Origin: *` (imposé par les serveurs GitHub Pages), CSP, Referrer-Policy et Permissions-Policy en en-tête (le `<meta>` couvre CSP et referrer, pas les autres), `X-Content-Type-Options`, `Content-Language`, HSTS. Démarrage à froid (1 848 ms puis 7 ms) = cache Varnish/Fastly de GitHub, pas un serveur lent. Délai DNS sur 4 pages : hors de notre contrôle. Téléphone en clair : volontaire, c'est un artisan qui veut être appelé.

**Accueil, dernier point de performance.** Le fil principal de l'accueil est dominé par le calcul de style et la mise en page (1 500 ms à 4× de bridage), pas par le JavaScript (19 ms d'évaluation). La conversion en classes l'a déjà allégé (A/B local : TBT 491 → 409 ms). En prime, `content-visibility` démarre maintenant à la section 2 au lieu de la section 3 : TBT 440 → 398 ms, premier écran identique au pixel près en 412 et 1366 px.

**Piège de mesure (nouveau) : comparer deux captures avec `font-display: optional`.** La police n'est appliquée que si elle arrive avant la fin de la période de blocage ; deux chargements identiques peuvent donc rendre l'un en Oswald, l'autre en Arial calibré. Une première comparaison a montré 42 000 pixels d'écart qui n'étaient qu'une course de chargement. Il faut naviguer deux fois (le premier passage remplit le cache) avant de capturer, et vérifier `document.fonts.check()` avant de conclure.

**Faux positifs des rapports Lighthouse.** Tester `https://stp-terrassement.com/index.html` fait échouer l'audit `canonical` (la canonique pointe la racine, comme il se doit) : score SEO 92 au lieu de 100. Toujours mesurer l'accueil sur son URL canonique. Un CLS simulé de 0,121 sur `demolition.html` ne s'est pas reproduit : 0,000 sur 4 exécutions simulées et 0,001 sur 4 exécutions bridées par devtools.

**Accessibilité, deux derniers défauts réels (axe sur 10 pages de production × 2 largeurs).** Le bouton WhatsApp flottant était placé après `</footer>`, donc hors de tout repère ARIA : il est désormais enveloppé dans un repère complémentaire nommé (invariant seo-qa). La légende de la figure de `zones-intervention.html` utilisait `--text-light` sur la section sombre `#111827`, soit un contraste de 3,27:1 : la section porte maintenant la classe `bg-dark` et les légendes y passent en `#cbd5e1`. Capture avant/après : seule la ligne de légende change (2 960 pixels), tout le reste est identique.

**Résolution des photos (côté propriétaire).** Les photos de chantier du site font 470 × 300 px à la source ; elles sont affichées jusqu'à 1 160 px de large sur grand écran (× 2,5), y compris l'image de fond du héros. Lighthouse ne le signale que sur un article (bonnes pratiques 96 au lieu de 100), mais c'est visible à l'œil. Aucune correction honnête n'est possible sans photos haute résolution : les illustrations générées, elles, sont bien en 1600 px et correctement servies (le navigateur choisit la variante 800 sur mobile à densité 2). À noter : `naturalWidth` est corrigé par la densité choisie dans un `srcset` en `w`, donc il ne peut pas servir tel quel à détecter un agrandissement.

## 8e passe (2026-09-15) — le formulaire de devis sur toutes les pages, en 3 champs

**Constat de départ.** 3 pages sur 168 portaient un formulaire ; il demandait 7 champs (nom, téléphone, e-mail, type de travaux, commune, délai, message). Les 165 autres pages renvoyaient vers `devis-gratuit.html` : une navigation de plus avant de pouvoir écrire quoi que ce soit.

**Le formulaire.** Trois champs : téléphone (seul obligatoire), e-mail et projet, plus quatre champs cachés (clé Web3Forms, objet reprenant le H1 de la page, expéditeur, page d'origine) et un pot de miel. Chaque champ a un vrai `<label for>` lié, `autocomplete` (`tel`, `email`), `inputmode` et `enterkeyhint`. Les contrôles sont en `font-size: 1rem` : en dessous de 16 px, Safari iOS zoome la page au focus.

**Correction d'autocomplétion.** L'ancien `pattern="[0-9]{10}"` et la validation JS `^[0-9]{10}$` rejetaient tout ce que le remplissage automatique produit : `+33 6 12 34 56 78`, `06 12 34 56 78`, `07.45.14.20.49`. Le `pattern` HTML accepte désormais ces formes et le JS normalise avant de valider (espaces, points, tirets, espace insécable retirés, `+33`/`0033` ramenés à `0`). Les deux règles sont testées ensemble : 9 formats acceptés, 5 rejetés, accord complet.

**Où il est posé (163 pages).** 111 pages à héros reçoivent une carte blanche dans le héros, à côté du texte ; 3 pages qui avaient déjà un formulaire le voient simplifié ; 38 articles le reçoivent dans leur bloc `.cta-blog` et 10 dans leur `.cta-box` (carte blanche sur fond sombre) ; le lexique reçoit une section dédiée. Les 2 pages légales n'en ont pas, volontairement.

**Appels à l'action.** Le bouton principal du héros pointait vers `devis-gratuit.html` alors que le formulaire est maintenant juste à côté : il devient un appel direct (`tel:`) sur 105 pages, et une ancre vers le formulaire (`#devis`) sur les 9 pages dont la formulation est spécifique (« Demander un tarif », « Vérifier mon éligibilité »). Au passage, 10 boutons d'articles affichaient le numéro de téléphone mais ouvraient `contact.html` : ils appellent désormais. Un invariant seo-qa interdit qu'un lien affichant le numéro ne le compose pas.

**Coût mesuré, assumé.** A/B local (Lighthouse, bridage devtools, mobile, 3 exécutions alternées) sur une page ville : performance 92 → 89, TBT 321 → 398 ms, LCP 1693 → 1791 ms, CLS inchangé à 0,002. C'est le prix d'un formulaire réel dans le héros. Deux tentatives de récupération : `transition: all` remplacé par `transition: border-color` (gardé), et `content-visibility: auto` sur la carte du héros en mobile — **abandonné, il faisait passer le CLS à 0,578** (la carte est dans le flux du héros, son gabarit provisoire décale tout ce qui suit). Gardé en revanche : les règles `.lead-*` ne sont inlinées que sur les pages où le formulaire est dans le héros (articles 11,4 → 10,4 Ko de bloc critique).

**Piège d'outillage (revu).** Écrire un invariant seo-qa depuis un heredoc bash a transformé les `` et `\s` des expressions régulières en caractères de contrôle : le contrôle passait mais ne détectait plus rien (326 fausses erreurs). Les scripts qui contiennent des expressions régulières doivent être écrits en fichier. Un test négatif (casser volontairement une page) doit suivre chaque nouvel invariant.

## 9e passe (2026-09-15) — lecture des données Search Console, page devis, découvrabilité

**Ce que disent les données (3 mois, export du 15/09/2026).** 3 811 clics, 337 244 impressions, CTR 1,13 %, position moyenne 8,8. Le blog porte **86 % des impressions** (les 20 premières pages par impressions sont presque toutes des articles) tandis que les pages commerciales rankent entre la position 15 et 35. Les impressions ont été multipliées par 8 en trois mois (590/jour à ~5 000/jour).

**Le trou le plus net : les requêtes « devis ».** Environ 4 000 impressions cumulées (« devis terrassement » 524 en position 19,5 ; « devis enrobé » 296 ; « devis fondation maison » 276 ; « devis raccordement tout à l'égout » 290…) pour **zéro clic**, et `devis-gratuit.html` ne captait que 12 impressions. La page n'était qu'un formulaire : 484 mots, deux sections, rien à indexer. Les internautes cherchent aussi des **exemples** (« exemple devis terrassement », « exemple devis raccordement tout-à-l'égout »).

La page contient désormais **7 devis types chiffrés poste par poste** (terrain 100 m², raccordement tout-à-l'égout, fondations, allée carrossable, piscine 8 × 4, démolition de dalle, mur de soutènement), les **mentions légales obligatoires** d'un devis français, une méthode pour **comparer trois devis** et une FAQ de 6 entrées (schéma FAQPage généré). 484 → 2 088 mots. Tous les montants sont repris des tableaux de prix déjà publiés sur le site : aucun chiffre nouveau n'a été inventé.

**Bug réel trouvé en pilotant la page dans un vrai navigateur** (puppeteer, l'équivalent de Playwright déjà installé ici) : la console affichait `Pattern attribute value … is not a valid regular expression`. Les navigateurs compilent l'attribut `pattern` avec le drapeau `v` des expressions régulières, où `[\s.-]` est une **erreur de syntaxe** — et un `pattern` invalide est **silencieusement ignoré**, donc le champ ne validait plus rien. Seule l'écriture à tiret échappé `[\s.\-]` compile (vérifié sur 5 variantes dans Chrome). Corrigé sur les 164 pages, avec un invariant seo-qa sur la chaîne exacte.

**Découvrabilité.** Le flux Atom existait mais n'était référencé nulle part : `<link rel="alternate" type="application/atom+xml">` ajouté dans l'en-tête des 165 pages indexables, et liens **Plan du site / Flux RSS / Sitemap XML** dans le pied de page. Nouvelle page `plan-du-site.html` : index HTML de 165 liens classés en 10 groupes (services, communes, guides), schéma `CollectionPage`, inscrite au sitemap.

**Accessibilité.** Les 7 tableaux de devis débordent horizontalement sur mobile : ils portent `tabindex="0"` comme les tableaux de prix des articles (axe : 0 violation sur les 5 pages testées en 2 largeurs).

### Trois nouveaux guides, choisis sur les données (15/09/2026)

| Article | Requêtes visées (impressions sur 3 mois) | Position actuelle |
|---|---|---|
| `blog/revetement-allee-carrossable.html` | « voie carrossable » 601, « chemin carrossable » 539, « revêtement (pour) allée carrossable » 503, « aménagement allée voiture » 461, « allée carrossable pas cher » 634 | 8 à 12, 2 clics au total |
| `blog/enrobe-colore-prix.html` | « enrobé beige » 533, « prix m2 enrobé colas » 641, « prix rabotage enrobé m2 » 227, « prix m2 enrobé particulier » 226 | 8 à 11 |
| `blog/enrochement-pierres-mise-en-oeuvre.html` | « enrochement pierre » 758, « comment faire enrochement » 190, « enrochement jardin » 183, « enrochement gabion talus » 212 | 6 à 21 |

Chaque guide reprend les fourchettes de prix déjà publiées sur le site (aucun chiffre inventé), contient des tableaux avec légende et `tabindex`, une FAQ visible convertie en `FAQPage`, et des liens internes vers les guides existants. Les illustrations sont générées avec **Vertex AI (`gemini-3.1-flash-image`) via les identifiants gcloud du propriétaire** — aucune clé n'est collée nulle part — puis recadrées en 16:9 **sur le contenu** : le modèle laisse une large bande de son propre fond, qu'un recadrage centré classique conserverait.

### Deux bugs corrigés, trouvés en vérifiant plutôt qu'en supposant

**Le formulaire était dans la navigation.** Sur les 38 articles à bloc `.cta-blog`, le sélecteur `class="btn[^"]*"` du script d'insertion a aussi capturé le bouton de menu `class="btn-nav"`, qui apparaît plus tôt dans le document : le formulaire remplaçait le bouton « Devis Gratuit » de la barre de navigation. 41 pages réparées (bouton restauré, formulaire déplacé dans le bloc CTA), sélecteur resserré sur `class="btn btn-primary btn-lg"`.

**Mention légale blanche sur blanc.** Les blocs `.cta-blog` et `.cta-box` peignent leurs `p` et `a` en blanc (fond sombre). La carte du formulaire est blanche : la mention RGPD et la ligne « Pressé ? » y étaient invisibles sur 41 pages. Corrigé par des règles plus spécifiques (`.cta-blog .lead-wrap p`), vérifié en couleur calculée : #5f6b7b sur blanc et liens #A64B07.

### Le plan du site et le CLS : ce qui a été trouvé

Le nouvel index HTML (165 liens) a d'abord décalé la page de **0,769 en ordinateur et 0,116 en mobile** : ses règles `.plan-*` n'étaient pas dans le bloc critique, l'index se composait sans style puis sautait. Après ajout du jeton `plan-` : **0,000 en ordinateur, 0,073 en mobile**, performance 100 / 96.

Le résidu mobile a été isolé en retardant chaque ressource séparément : il n'apparaît que lorsque **`styles.css` arrive en retard**, pas les polices. Aucune propriété calculée ne change entre les deux instants — c'est la **police rendue** qui change. Cause : les mêmes `@font-face` sont déclarés **deux fois**, dans le bloc critique en ligne et dans `styles.css`. Avec `font-display: optional`, le premier rendu peut utiliser le repli calibré ; quand `styles.css` redéclare les faces, le navigateur crée de nouvelles entrées, cette fois déjà en cache, et re-rend le texte en Inter — d'où le décalage, proportionnel au nombre de lignes qui se recomposent (165 liens ici, négligeable ailleurs).

Test de la suppression du doublon (8 blocs `@font-face` retirés de `styles.css`) : le décalage avec feuille retardée de 1,5 s passe de **0,2406 à 0,0734**. Non appliqué : `styles.css` deviendrait dépendant du bloc critique pour ses polices, et le gain réel en production est faible (0,073 reste sous le seuil « bon » de Google, et toutes les autres pages sont à 0,000). À reconsidérer si d'autres pages à forte densité de liens apparaissent.

Exception ajoutée au générateur de CSS critique : les règles `.lead-*` sont élaguées sur les articles (formulaire très bas dans la page) mais **conservées** sur les pages dont le formulaire est sa propre `.lead-section` (plan du site, lexique), où leur arrivée tardive faisait grandir la section de 300 px.

**Le vrai coupable du CLS, trouvé par comparaison de géométrie.** L'hypothèse de la police était fausse : supprimer le doublon `@font-face` ne change rien (0,0744 avant comme après). En parcourant tout le DOM et en comparant la hauteur de chaque élément avec le bloc critique seul puis avec la feuille complète, deux règles manquantes sont apparues sur `lexique-terrassement.html` : la taille `.875rem` de la **ligne de métadonnées** — elle vit dans un sélecteur groupé (`small, .meta, figcaption, .article-meta`) qu'aucun jeton ne capturait, donc la ligne se composait en 16 px, passait sur une ligne de plus et décalait toute la page — et l'encadré `.cta-local`, qui grandissait de 93 px. Les deux jetons ajoutés : **CLS 0,1903 → 0,0001**, et plus aucune différence de hauteur supérieure à 4 px. Ce correctif profite à tous les articles, qui portent la même ligne de métadonnées.

Reste 0,073 en mobile sur le plan du site, sans différence de géométrie mesurable : un ressaut transitoire au moment où la feuille est analysée. Sous le seuil « bon » de Google (0,1), sur une page utilitaire — laissé tel quel.

## 10e passe (2026-09-15) — audit de mots-clés complet et pages piliers

**Ce que dit l'export complet (925 requêtes, marques concurrentes retirées) :** 90 661 impressions, 668 clics, CTR 0,74 %.

| Position | Requêtes | Impressions | Clics | CTR |
|---|---|---|---|---|
| Top 3 | 40 | 2 719 | 95 | 3,49 % |
| Page 1 (4-10) | 478 | 51 919 | 468 | 0,90 % |
| Page 2 (11-20) | 276 | 26 894 | 99 | 0,37 % |
| Page 3 (21-30) | 82 | 5 796 | 5 | 0,09 % |

**Pourquoi 100 pages de plus auraient été une erreur.** Sur les 925 requêtes, **124 seulement nomment un lieu**, pour **8 992 impressions (10 %)** — et le site aligne déjà **114 pages ville × service** dessus, qui rankent entre la position 15 et 35. Plusieurs de ces requêtes ne sont même pas commerciales (« peynier code postal », « débarras gardanne », « travertin meyreuil »). Multiplier des pages quasi identiques sur ce volume, c'est exactement le motif *doorway pages* que Google sanctionne. Le levier réel est ailleurs : **~635 clics** sont laissés sur la table par 32 requêtes **déjà en page 1**, soit presque le double du trafic actuel.

**Ce qui a été fait à la place.**

1. **14 titres et méta-descriptions réécrits** sur les pages qui perdent le plus de clics. Ce sont des requêtes de prix, où Google répond en ligne : le snippet doit donc promettre ce qu'une réponse générée ne donne pas — le chiffre exact, un devis type, un tableau. Chaque titre reprend la formulation de la requête pour que Google la mette en gras.

2. **Six pages piliers de service**, créées parce que le site avait des pages villes **sans page mère au-dessus** : enrobé (16 086 impressions de cluster, 11 pages villes, aucun pilier), enrochement (11 724 / 4), terrassement piscine (4 571 / 11), fondations (3 386 / 6), mur de soutènement (2 039 / 3), goudronnage (1 914 / 4). Chacune porte son propre contenu, un tableau de prix repris des guides publiés, une FAQ, le formulaire de devis, et relie **vers le bas** ses pages communes et **en travers** les guides du blog. Les 39 pages villes concernées renvoient désormais vers leur pilier. C'est une architecture pilier / satellite, pas une duplication.

3. Illustrations générées avec Vertex AI sur le compte du propriétaire, recadrées sur le contenu.

**Ce qui reste mesuré mais non fait** : « mur de soutènement » (1 212 impressions en page 2) est capté par la page ville de Marseille plutôt que par le guide — c'est une cannibalisation à surveiller maintenant que le pilier existe.

### Rapport de couverture d'indexation (export du 15/09/2026)

**129 pages indexées, 46 non indexées.** Détail des 46 : 19 « détectées, actuellement non indexées », 18 « explorées, actuellement non indexées », 3 introuvables (404), 3 en redirection, 2 exclues par `noindex` (volontaire), 1 avec canonique correcte.

Le réflexe serait d'incriminer un contenu trop mince. **C'est faux, et mesuré** : les 27 pages que Google n'a jamais affichées comptent **2 151 mots de médiane**, contre **2 076** pour les pages qu'il affiche. Ce qui les sépare, ce sont les **liens internes** : 5 à 12 liens entrants, contre 124 pour tout ce qui figure dans le pied de page. Ce sont presque toutes des publications récentes, peu maillées.

Correctif : **120 liens contextuels** ajoutés dans les listes « Pour aller plus loin » de 40 articles, choisis par recouvrement de mots-clés entre titres et sous-titres et pondérés vers les pages qui en manquent le plus (aucune liste ne dépasse 8 entrées, aucun doublon). Puis **47 liens** ajoutés dans les rangées de guides des pages villes concernées par les trois nouveaux guides, qui passent de 3 à 27, 18 et 11 liens entrants.

Les 3 URL en 404 ne figurent pas dans l'export (seuls les comptes y sont) et aucun fichier HTML n'a été supprimé dans l'historique Git : ce sont des liens externes ou d'anciennes URL. La page 404 renvoie bien un code 404 et propose une recherche interne, donc leur impact est nul. Pour les identifier, il faut ouvrir le rapport « Pages » dans la Search Console et exporter la liste des URL concernées.

## 11e passe (2026-09-15) — audit navigateur mobile et ordinateur

24 pages pilotées dans Chrome à **4 largeurs** (360, 412, 1366, 1920 px) : erreurs console, requêtes en échec, débordement horizontal, images cassées, cibles tactiles, ancres mortes, liens sans texte, identifiants dupliqués, éléments masqués par la barre d'appel fixe.

**Résultat : 0 erreur console, 0 requête en échec, 0 débordement, 0 ancre morte, 0 lien sans texte, 0 identifiant dupliqué, 0 élément masqué par la barre d'appel.** Deux catégories restaient.

**Les « images cassées » n'en étaient pas.** Les 38 signalements correspondent exactement aux images en `loading="lazy"` : en navigateur sans affichage, le défilement scripté ne déclenche pas toujours leur chargement. Vérifié page par page : toutes sont `lazy`, aucune n'est absente du disque ni en 404.

**Cibles tactiles : un vrai défaut.** 23 liens autonomes mesuraient 16 à 20 px de haut à 360 px — fil d'Ariane, lien vers les avis, listes de communes et de guides des pages piliers, lien e-mail, listes « Pour aller plus loin ». La règle WCAG 2.2 AA (2.5.8) demande 24 × 24 px, avec une exception pour les liens insérés dans une phrase. La zone cliquable est étendue par une **surcouche `::after`, jamais par du `padding`** : rien ne bouge, donc aucun décalage de mise en page. Vérification : **731 contrôles, 0 sous 24 px, 0 chevauchement** entre zones voisines.

**Bouton du menu mobile.** Il portait `aria-label` mais pas `aria-expanded`, et le script ne le mettait jamais à jour : un lecteur d'écran annonçait « replié » en permanence, menu ouvert compris. Ajout de `aria-expanded="false"` et `aria-controls="mobile-menu"` sur les 175 pages, de l'`id` correspondant sur le menu, et mise à jour de l'attribut dans les trois chemins de fermeture (bouton, clic sur un lien, clic à l'extérieur). Vérifié : `false → true → false → false`.

## 12e passe (2026-09-15) — photographies régénérées en haute résolution

**Le problème mesuré.** Les 11 photographies du site faisaient 470 × 300 px (quelques-unes un peu plus) et s'affichaient jusqu'à 1 160 px de large : c'est ce que Lighthouse signalait sous « serves images with low resolution », et c'était visible à l'œil sur grand écran.

**Ce qui a été fait.** Les 11 images sont régénérées avec Vertex AI (`gemini-3.1-flash-image`) via les identifiants gcloud du propriétaire, **chacune recadrée sur son ratio d'origine exact** pour que rien ne bouge dans la mise en page, puis écrites en 1280 px (1920 px pour le fond du héros) avec des variantes 800 et 400. Style documentaire, Provence, aucun visage identifiable, aucune marque, aucun texte dans l'image.

**Ce sont des images générées, pas des photos des chantiers de STP** : tous les textes alternatifs qui l'affirmaient ont été reformulés (68 corrections), les légendes « Chantier STP Terrassement en Provence » deviennent « Illustration : … » (66), et la page Réalisations porte une mention visible expliquant que les images illustrent les types de travaux et ne sont pas des photographies de chantiers précis. Une vraie photothèque reste le meilleur investissement de confiance.

**Trois corrections techniques associées.**
- `srcset` reconstruit sur 369 balises : le fichier principal est passé de 470 w à 1280 w et une variante 800 w existe désormais, donc les descripteurs ne décrivaient plus la réalité.
- `width`/`height` corrigés sur 369 balises : ils étaient faux (un fichier 470 × 300 déclaré 600 × 400 ou 400 × 220), ce qui réservait la mauvaise boîte avant chargement.
- `sizes` réécrit sur 547 balises et sources `<picture>` **d'après la largeur mesurée** dans Chrome : il annonçait 470 px (ou 760 px pour les illustrations) pour des images rendues jusqu'à 1 160 px, donc le navigateur choisissait une variante trop petite — l'agrandissement persistait malgré les nouveaux fichiers. Après correction : **0 image agrandie** en 1366/dpr1, 412/dpr2 et 360/dpr3.

**Le héros est un fond CSS, donc sans `srcset`** : tous les écrans téléchargeaient le même fichier. En 1920 px il pesait 295 Ko, ce qu'un téléphone n'a pas à payer. Il est désormais servi en trois largeurs par media query (800 / 1280 / 1920) avec un préchargement par palier. Poids de l'accueil : 321 Ko avant (image floue de 21 Ko), **355 Ko en mobile** et 431 Ko en ordinateur après — 34 Ko de plus sur mobile pour un héros net.

**Régression introduite et corrigée dans la foulée** : les 6 liens des pages piliers, destinés à la colonne « services » du pied de page, ont d'abord atterri dans le `<li>` « Démolition » de la **navigation principale** (le motif recherché apparaissait plus tôt dans le document), faisant déborder la barre sur le logo des 175 pages. Détecté à la capture d'écran, pas par la QA : un contrôle automatique ne remplace pas un coup d'œil au rendu.

## Lignes d'audit récurrentes : ce qui est déjà fait, ce qui est impossible (16/09/2026)

Le même outil tiers remonte les mêmes lignes à chaque export. Voici l'état vérifié de chacune, pour éviter d'y revenir.

| Ligne signalée | État réel |
|---|---|
| Content-Security-Policy manquante | **Fausse alerte.** Une CSP existe et est appliquée par les navigateurs via `<meta http-equiv="Content-Security-Policy">` sur les 175 pages. L'outil ne lit que les en-têtes HTTP. Vérifié : 0 violation en console sur 5 pages, 61 requêtes toutes vers le domaine du site. |
| Referrer-Policy manquante | **Fausse alerte.** `<meta name="referrer" content="strict-origin-when-cross-origin">` est présente et respectée par les navigateurs. |
| Strict-Transport-Security manquante | **Impossible.** GitHub Pages n'envoie HSTS que sur les domaines `*.github.io`, pas sur un domaine personnalisé. Aucune balise meta n'existe pour cet en-tête. |
| Access-Control-Allow-Origin: * | **Impossible.** C'est GitHub Pages qui l'envoie, sur toutes les réponses. Sans conséquence ici : le site est public et statique, ce en-tête n'autorise que la lecture de pages déjà publiques. |
| Permissions-Policy manquante | **Impossible.** Pas d'équivalent en balise meta (la liste des `http-equiv` acceptés par la spécification HTML ne la contient pas). |
| X-Content-Type-Options manquant | **Impossible.** Même raison. |
| Démarrage à froid (2 238 ms puis 6 ms) | **Impossible.** C'est le cache Fastly de GitHub qui se réveille, pas un serveur applicatif. Aucune instance à garder chaude : il n'y en a pas. |
| CSS inline 26,6 Ko | **Compromis assumé et mesuré.** La couverture réelle du bloc critique est de 58 à 82 % dès le premier écran (Chrome CSS coverage). Le sortir en fichier externe rendrait le rendu bloquant : c'est l'inverse du gain recherché. |
| Téléphone en clair | **Volontaire.** C'est un artisan dont le métier est d'être appelé. |
| Trop de liens (3 pages) | **Volontaire.** Ce sont `plan-du-site.html` (234), `blog.html` (217) et l'accueil (210) — des pages d'index. La règle des 100 liens n'existe plus chez Google, et réduire ces listes retirerait des liens entrants aux pages qui peinent déjà à être indexées. |

**Un seul levier existe pour les 4 en-têtes impossibles** : passer le domaine derrière un CDN capable d'ajouter des en-têtes (Cloudflare en gratuit le fait en quelques minutes). Le propriétaire a écarté cette option ; elle reste la seule façon d'obtenir HSTS, Permissions-Policy, X-Content-Type-Options et une CORS restreinte, et elle apporterait en prime Brotli et un cache long.

**Durcissement effectué** : la CSP autorisait encore `cdnjs.cloudflare.com` en `style-src` et `font-src`, héritage d'avant l'auto-hébergement des polices. Vérification faite que le site ne charge plus rien d'externe, l'autorisation est retirée et `object-src 'none'` / `frame-src 'none'` ajoutés. 0 violation après changement, formulaire de devis toujours fonctionnel.

## 13e passe (2026-09-22) — lecture croisée des rapports Search Console

### La trajectoire : mai contre septembre

| | export de mai (fév.-mai) | export de septembre (juin-sept.) |
|---|---|---|
| Clics | 2,3 / jour | **51,3 / jour** (14 derniers jours) |
| Impressions | 307 / jour | **4 753 / jour** |
| Position moyenne | 11,0 | **8,6** |
| CTR | 1,72 % | 1,08 % |

Le site a été multiplié par 20 en six mois, porté par le blog : `prix-enrobe-m2` passe de 288 à 39 280 impressions, `raccordement-tout-egout-prix` de 3 à 27 809, `prix-terrassement-m2` de 6 à 27 101. 61 pages sont apparues dans les résultats, 2 ont disparu.

### Le CTR n'est pas le problème qu'il paraît

**18 % des impressions ne viennent pas d'humains.** 78 requêtes portent la marque d'un concurrent suisse (`travaux-terrassement.ch`, 18 090 impressions, 12 clics), auxquelles s'ajoutent des familles de requêtes très longues et calibrées — six variantes de « goudronnage … marseille » en position médiane 1,3 avec **zéro clic sur 647 impressions**, ce qui est statistiquement impossible pour un vrai résultat en première position. Une requête commence même par « 35. » : c'est une ligne de liste collée dans Google, pas une recherche.

Sur les requêtes qui génèrent réellement des clics : **337 requêtes, 41 581 impressions, 668 clics, CTR 1,61 % en position moyenne 8,3** — soit exactement ce qu'on attend à cette position. La requête de marque « stp terrassement » fait 29,5 % de CTR en position 1,4, ce qui confirme que le site convertit normalement quand la requête est réelle.

**Conséquence** : le levier n'est pas le CTR, c'est la position sur les requêtes qui convertissent.

### Cannibalisation : 61 % des titres se disputaient les mêmes requêtes

« devis terrassement » : 524 impressions, position 19,5, **zéro clic** — alors que la page faite pour y répondre ne récoltait que 12 impressions. Cause trouvée : **108 titres sur 177 (61 %) contenaient « devis »**, dont 86 en suffixe (« | Devis », « | Devis 24h », « | Devis Gratuit »). Chaque page ville était donc candidate, et les signaux se répartissaient sur tout le site.

Correctif : le suffixe de 85 titres est remplacé par une promesse propre au service (« Tri & Évacuation », « Réseaux & Tranchées », « Semelle & Radier », « Avec Chauffeur »…). **La tête du titre — service + commune, qui porte le poids du classement — n'est pas touchée.** « Devis » tombe de 61 % à 13 % des titres et reste sur les pages qui doivent posséder ces requêtes. Unicité et longueur (< 65) vérifiées par la QA.

C'est un pari argumenté, pas une certitude : le titre est un signal fort, et il faut compter 2 à 4 semaines avant de savoir. Le changement est entièrement réversible par Git.

### Ce qui n'a délibérément pas été touché

Les ancres internes sont **déjà saturées** : `enrochement.html` reçoit 179 liens dont 178 avec l'ancre exacte « Enrochement » (le lien de pied de page, présent partout). En ajouter serait contre-productif. Le levier sur « enrochement » (2 622 impressions en position 10,8, le plus gros terme du site) est le contenu et le temps, pas le maillage.

### Rapport d'indexation : le diagnostic complet (22/09/2026)

129 pages indexées, 46 non. Quatre causes possibles ont été testées une par une, sur le site en ligne.

**1. Blocage technique — écarté.** Les 175 URL du sitemap ont été récupérées : **0 anomalie**. Aucune redirection, aucun `noindex`, toutes les canoniques pointent sur elles-mêmes, tous les codes 200. Temps de réponse médian **169 ms**, p90 198 ms, maximum 443 ms. `robots.txt` ne bloque rien et référence le sitemap. Sitemap et disque coïncident exactement (175 = 175).

**2. Contenu dupliqué — écarté, et c'est le résultat le plus utile.** Le soupçon logique sur 114 pages ville × service construites depuis un gabarit. Mesure du texte visible (shingles de 6 mots, hors navigation et pied de page) : le recouvrement médian à l'intérieur d'une même famille va de **2 % à 11 %**, le maximum observé est de 15 %, et **aucune paire du site ne dépasse 45 %**. Les pages villes sont réellement différenciées.

**3. Données structurées — conformes.** Un premier contrôle a signalé 84 pages sans `areaServed` de commune ; vérification faite, c'était une erreur de mon contrôle : les pages villes déclarent bien `{"@type": "City", "name": "Gardanne", "sameAs": "…wikipedia…"}`. Les nœuds signalés étaient les entrées de l'`OfferCatalog`, qui n'ont pas à porter ce champ. Le rapport Google « données structurées non analysables » affiche d'ailleurs **0 page concernée**.

**4. Maillage interne — c'était bien la cause, déjà corrigée.** Les pages jamais affichées n'étaient pas maigres (2 151 mots de médiane contre 2 076 pour les indexées) mais peu liées (5 à 12 liens entrants). 174 liens contextuels ont été ajoutés le 15 septembre.

**Conclusion honnête** : il ne reste aucun défaut technique ni éditorial qui explique les 37 pages non indexées. C'est une question d'âge du site, de budget d'exploration et d'autorité — cela se résout avec le temps, les liens et les demandes d'indexation manuelles.

### Lacunes de contenu comblées

En attribuant chaque requête à la page qui la mérite le mieux, les pages à fort trafic couvrent déjà tout leur vocabulaire. Deux exceptions, corrigées : « épaisseur enrobé particulier » et « épaisseur enrobé cour » (200 impressions, sur la page qui convertit le mieux du site à 1,88 %) et « combien de micropieux par m² » (94 impressions). Ajoutées aux FAQ visibles, donc reprises automatiquement dans le schéma `FAQPage`.

## 14e passe (2026-09-22) — audit expert sur les dimensions encore non couvertes

Sept dimensions testées sur les 175 pages. **Cinq sont parfaites**, deux ont révélé de vrais défauts.

| Dimension | Résultat |
|---|---|
| Profondeur de clic depuis l'accueil | **maximum 2 clics**, 0 page inaccessible. Aucun problème d'exploration. |
| Hiérarchie des titres | **0 page** avec un niveau sauté (h2 → h4). |
| Textes alternatifs | **0 image** sans alt exploitable, aucune phrase réutilisée plus de 20 fois. |
| Troncature des titres en résultats | **0 titre** dépassant la largeur affichée par Google. |
| Descriptions | 17 sur 175 dépassent 155 caractères, de 5 caractères au maximum — négligeable, laissé tel quel. |
| **Épaisseur des pages piliers** | **défaut réel** — voir ci-dessous. |
| **Citations de sources** | **défaut réel** — voir ci-dessous. |

**Défaut 1 : les 6 pages piliers étaient les plus maigres du site.** 524 à 605 mots quand la médiane est de 1 907 — et ce sont précisément les pages qui visent les termes principaux (enrobé 16 086 impressions de cluster, enrochement 11 724, piscine 4 571, fondations 3 386, soutènement 2 039, goudronnage 1 914). Chacune gagne trois sections qui répondent à ce qu'un client demande avant de signer : le déroulement du chantier étape par étape, ce que le devis doit préciser, et ce qui coince localement (l'argile dans les Bouches-du-Rhône, la roche sous les piscines, le mur en limite de propriété, le calcul bicouche/enrobé sur dix ans). Elles passent à 769-1 104 mots, sans remplissage ni répétition des guides qu'elles chapeautent.

**Défaut 2 : aucune source officielle citée.** Le site affirme des règles — exposition au retrait-gonflement des argiles, déclaration préalable, DT/DICT — sans jamais renvoyer à l'autorité qui les fixe, et ne pointe que vers 10 hôtes externes, presque tous ses propres réseaux sociaux. Cinq citations ajoutées vers **Géorisques**, **service-public.fr** et le **guichet unique des réseaux**.

**Vérification qui a évité une erreur** : quatre URL candidates ont été récupérées et leur sujet contrôlé avant citation. Deux fiches service-public envisagées se sont révélées porter sur le **permis de conduire** et le **congé du locataire** — elles ont été écartées. Ne jamais citer une source sans avoir ouvert la page.

**Piège** : la première insertion automatique a placé une citation à l'intérieur d'une réponse de FAQ, ce qui a cassé la parité entre le texte visible et le schéma `FAQPage` (détecté par seo-qa). La note a été déplacée dans la section réglementaire.

## 15e passe — vérifications de conformité (2026-09-22)

Contrôles qui n'avaient jamais été faits, sur les exigences réelles des moteurs
plutôt que sur les recommandations d'outils d'audit :

- **sitemap.xml / feed.xml** : parsent en XML valide, 175 URL distinctes, 175
  `lastmod`, aucune date dans le futur, aucune URL en `http://`.
- **JSON-LD** : 0 propriété obligatoire manquante sur les types que Google
  exploite (Article, LocalBusiness, BreadcrumbList, FAQPage, Service).
  0 `headline` d'Article au-delà de 110 caractères (au-delà, Google ignore
  le balisage).
- **Cartes sociales** : og:title / og:description / og:image / og:url / og:type
  et les 3 balises twitter présentes sur les 175 pages.
- **Contenu mixte** : 0 référence `http://` dans tout le site.
- **Sur-optimisation** : densité du terme principal entre 3,5 % et 4,1 % sur les
  6 pages les plus denses, sur des pages dont c'est le sujet — pas du bourrage.
- **Canonicals** : 175/175 présents, auto-référents, et tous présents dans le
  sitemap. Les 2 pages en `noindex` (404, avis) sont absentes du sitemap.

### Corrigé : un piège dans robots.txt

`Googlebot` figurait dans un groupe « LLM context » qui ne contenait que
`Allow: /llms.txt`. Or un user-agent nommé **remplace intégralement** le groupe
`User-agent: *` : Googlebot ne lisait donc plus les règles générales.

Sans effet aujourd'hui (aucun `Disallow` nulle part, donc tout restait
crawlable), mais tout `Disallow` ajouté plus tard au groupe `*` aurait été
silencieusement ignoré par Google seul — le genre de panne invisible qui ne se
découvre qu'au moment où le trafic tombe.

`robots.txt` réécrit : Googlebot retiré du groupe (il hérite de `*`),
`Claude-Web` (jeton retiré) remplacé par `Claude-User`, ajout de `OAI-SearchBot`
et `Bingbot`, `Sitemap:` placé en fin de fichier.

### Corrigé : une entité, neuf noms

Huit pages villes (Cabriès, Éguilles, Les Milles, Luynes, Meyreuil, Peynier,
Simiane-Collongue, Venelles) déclaraient un `LocalBusiness` sous l'`@id`
canonique `https://stp-terrassement.com/#organization` — donc **la même entité
que les 167 autres pages** — mais avec le nom `STP Terrassement - <Ville>`,
alors que l'adresse du même bloc restait Simiane-Collongue.

Deux problèmes réels :

1. **Données contradictoires sur une entité unique.** Google fusionne par `@id` :
   il recevait un seul établissement décrit sous neuf noms différents, avec un
   nom disant « Éguilles » et une adresse disant « Simiane-Collongue ».
2. **Nom d'établissement géo-enrichi.** Les règles de Google Business
   Profile demandent que le nom reflète le nom réel de l'entreprise ; y ajouter
   une ville est précisément le motif sanctionné.

Nom ramené à `STP Terrassement` sur les 8 pages. Le ciblage local n'est pas
perdu : il est porté par `areaServed` (présent, 2 occurrences par page), le
`<title>`, le H1 et le corps de texte — là où il doit l'être.

Invariant ajouté à `seo-qa.py` (`BUSINESS_NAME`, helper `ld_nodes`) : tout nœud
LocalBusiness / Organization / GeneralContractor doit porter exactement
`STP Terrassement`. Testé en réintroduisant la régression : l'erreur remonte.

### Vérifié sans défaut

- **Ancres internes** : 0 lien `href="#..."` pointant vers un id inexistant.
- **Adresse et téléphone** : une seule valeur sur tout le site
  (798 C Chemin de la Roque, 13109 Simiane-Collongue, +33745142049), identique
  dans les 637 liens `tel:`. Le `06 12 34 56 78` présent 346 fois est le
  `placeholder`/`title` du champ téléphone — le format attendu, jamais du texte
  visible ni un numéro d'entreprise.
- **Horaires** : une seule déclaration, en `openingHoursSpecification`.

### Liens externes

46 liens externes distincts testés en GET : **45 répondent 200**. Le seul écart
est `linkedin.com/company/stpterrassement` qui renvoie `999` — le code
anti-robot que LinkedIn sert à toute requête non authentifiée, pas un lien mort.

Deux pièges de mesure rencontrés sur ce test, notés pour la prochaine fois :

- `curl -I` (HEAD) renvoie `000` sur la quasi-totalité de ces hôtes. Il faut un
  GET (`curl -sL`) : un HEAD refusé ressemble exactement à un lien mort.
- Une liste d'URL produite par Python sous Windows porte des `\r` en fin de
  ligne ; passée à `curl` dans une boucle `while read`, chaque URL est demandée
  avec un octet parasite et échoue. `tr -d '\r'` avant l'appel.

### Piège de vérification : la sentinelle d'attente

Pour confirmer un déploiement j'attendais l'apparition de
`"name": "STP Terrassement",` sur la page Éguilles. Cette chaîne était **déjà
présente** dans les autres nœuds JSON-LD de la même page (Service, WebSite) :
la boucle est sortie immédiatement et a déclaré déployée une page encore à
l'ancienne version. La sentinelle doit porter sur la **disparition** de l'ancienne
valeur, pas sur la présence de la nouvelle, et la requête doit casser le cache
(`?cb=$RANDOM`).

## 16e passe — sitemap, flux, guides, fil d'Ariane (2026-09-22)

### Le flux et les guides étaient déjà justes

`feed.xml` : Atom valide, **51 `<entry>` pour 51 guides sur disque**, 0 absent,
0 entrée fantôme, `id`/`title`/`updated` présents partout, `link rel="self"` et
`rel="alternate"` corrects, autodiscovery `<link rel="alternate">` sur les
175 pages. Les 51 guides portent tous un `Article` avec `datePublished` et
`dateModified`, tous sous le même parent `Blog`, et **aucun n'a moins de
3 liens entrants**. Rien à corriger.

### Corrigé : deux fils d'Ariane concurrents qui avaient divergé

Chaque page portait **deux** déclarations maintenues séparément :

1. les microdonnées schema.org dans le `<nav aria-label="Fil d'Ariane">` visible ;
2. un bloc JSON-LD `BreadcrumbList` autonome.

Elles avaient divergé sur **38 maillons répartis sur 38 pages** — toutes les URL
étaient bonnes, seuls les noms différaient :

| Cas | Pages | JSON-LD | Visible |
|---|---|---|---|
| Hubs de service | 6 | `Terrassement` | `Enrobé`, `Enrochement`, `Goudronnage`… |
| Guides issus d'un gabarit | 3 | `Prix Goudronnage Allée` | leur propre sujet |
| Pages villes | 29 | `Démolition Aubagne` | `Aubagne` |

Les 6 hubs affichaient donc dans Google un fil identique
« stp-terrassement.com › Terrassement », et 3 guides celui d'une page qui n'a
rien à voir. Google demande que les données structurées correspondent au contenu
visible : **le fil visible devient la source de vérité** et le JSON-LD en dérive,
via `scripts/build-breadcrumbs.py` — même principe que `build-faq-schema.py`.
La parité n'est plus à maintenir, elle est structurelle.

Au passage :

- 3 guides récents affichaient leur **titre complet** (48 à 54 caractères) en
  dernier maillon, contre une médiane de 24 sur les 48 autres. Raccourcis.
- Le séparateur `/` était un `<li>` à part entière dans l'`<ol>` : un lecteur
  d'écran l'annonçait comme un élément de liste. `aria-hidden` sur 172 pages.
- `mentions-legales` et `politique-confidentialite` balisaient un fil d'Ariane
  **qu'aucun lecteur ne voyait** — contraire aux règles générales de Google sur
  les données structurées. Fil visible ajouté plutôt que balisage retiré.
- L'accueil déclarait un fil à **un seul maillon pointant sur lui-même**, sans
  fil visible. Balisage retiré : un fil à un élément n'apporte rien.

W3C : 0 erreur sur les pages modifiées.

### Corrigé : un lastmod périmé sur la totalité du sitemap

173 des 175 `<lastmod>` indiquaient `2026-09-15` et les 2 derniers
`2026-09-03`, alors que les pages avaient été réécrites depuis — **les 175
étaient faux**, mesuré contre l'historique git. `lastmod` est l'un des rares champs du sitemap que Google
exploite réellement — **et seulement tant qu'il reste fiable** : une valeur
toujours fausse apprend au robot à ignorer le champ pour tout le site.

Le correctif naïf — « date du dernier commit touchant le fichier » — serait
faux dans l'autre sens : la plupart des commits ici réécrivent le CSS critique
inliné sur les 175 pages d'un coup, ce qui ne change rien pour un lecteur ni
pour un robot. Dater toutes les pages là-dessus gonfle le `lastmod` aussi
gravement que de le laisser périmé.

`scripts/build-sitemap.py` date donc chaque page sur **le dernier commit qui l'a
modifiée en dehors de son bloc `<!-- critical:start -->…<!-- critical:end -->`**.
`priority`, `changefreq` et les entrées `<image:image>` sont préservés à
l'identique ; seul `lastmod` est régénéré.

Logique vérifiée, pas supposée : en se plaçant 3 commits en arrière, les dates
se répartissent **96 / 79 sur deux dates distinctes** au lieu d'une seule — la
discrimination fonctionne, il n'y a pas de repli silencieux. Aujourd'hui les
175 pages partagent la même date parce qu'elles ont toutes réellement changé
hors bloc critique (fil d'Ariane sur 40, séparateur sur 172, nom d'entreprise
sur 8).

### Garde-fous CI

`seo-qa.yml` exécute désormais `build-breadcrumbs.py --check` et
`build-sitemap.py --check` : tout écart entre le fil visible et le JSON-LD, ou
tout `lastmod` non régénéré, casse le build. Le checkout passe en
`fetch-depth: 0`, la datation ayant besoin de l'historique complet.

## 17e passe — 5 nouveaux guides sur des manques mesurés (2026-09-23)

### La méthode : ne pas écrire au hasard

Les sujets ne sont pas choisis par intuition mais par croisement de deux mesures sur
l'export Search Console du 15 septembre (107 908 impressions, 1 000 requêtes) :

1. **Les requêtes qui génèrent déjà des impressions** sans qu'aucune page ne leur
   réponde — c'est là que Google hésite, faute de page dédiée ;
2. **Le test de cannibalisation** : le sujet ne doit apparaître dans **aucun `<title>`
   ni `<h1>`** du site. Un doublon casserait les deux pages.

Le bruit a d'abord été retiré : `travaux-terrassement.ch` (concurrent suisse) et
`meusetravaux.be` pèsent des dizaines de milliers d'impressions pour **0 clic** — les
garder aurait faussé tout le classement des opportunités.

### Les 5 sujets retenus

| Guide | Impressions | Position | Couverture avant |
|---|---|---|---|
| Chemin d'accès carrossable | ~1 428 | 9-14 | 1 seul H2 |
| Prix enrochement à la tonne | ~650 | 6-11 | aucune |
| Enrobé drainant | 362 | 9,4 | aucune |
| Location chargeuse compacte | 242 | 21,9 | aucune |
| Rabotage d'enrobé | 227 | 7,9 | 1 seul H2 |

### Le sujet écarté, et pourquoi

**« Décaissement de terrain »** (385 impressions) était tentant. Il est écarté :
**21 pages du site le portent déjà en titre ou en H1**. Publier un guide de plus aurait
mis 22 pages en concurrence sur la même requête. La cannibalisation des titres avait
déjà été ramenée de 61 % à 13 % ; la recréer volontairement n'aurait aucun sens.

### Cohérence des prix

Les fourchettes des nouveaux guides sont alignées sur celles déjà publiées (enrobé
25-60 €/m², enrochement 100-200 €/m², tractopelle 500-800 €/jour). Le guide sur
l'enrochement à la tonne **démontre explicitement la conversion** : 1 m² de parement
≈ 1,5 à 2 t, ce qui redonne bien 100-200 €/m². Deux articles qui se contrediraient sur
un prix décrédibiliseraient les deux.

### Ce qui a été construit

- 5 guides de **1 554 à 2 124 mots**, 7 questions FAQ chacun, 0 erreur W3C.
- **35 fichiers image** générés via Vertex AI (illustrations 400/800/1600 en webp et
  avif, plus l'image Open Graph 1200×630). Images générées, pas des photos de chantiers
  STP : les textes alternatifs et légendes le disent. Aucun visage, aucune marque,
  aucun texte dans l'image.
- **11 liens contextuels** insérés depuis les guides voisins, dans le corps du texte
  plutôt qu'en pied de page. Chaque nouveau guide reçoit 3 à 5 liens entrants : sans
  cela une page neuve reste des mois inconnue.
- Inscription dans `sitemap.xml` (avec entrée `<image:image>`), `blog.html` et
  `feed.xml` (56 entrées).

Les schémas `FAQPage` et `BreadcrumbList` ne sont pas écrits à la main : ils sont
dérivés du HTML visible par `build-faq-schema.py` et `build-breadcrumbs.py`.

### Corrigé au passage

- **`build-sitemap.py` datait les fichiers non commités sur le dernier commit.** Un
  guide écrit le 23 était donc daté du 22, et le `--check` aurait échoué juste après le
  commit. Les fichiers modifiés dans l'arbre de travail prennent désormais la date du
  jour. (Piège rencontré dans la foulée : la variable de boucle s'appelait aussi
  `date` et masquait `datetime.date`.)
- **Deux dépassements de longueur invisibles à l'écriture** : mon compteur mesurait le
  texte brut, `seo-qa` mesure le HTML échappé — chaque apostrophe devient `&#x27;` et
  coûte 5 caractères. Un titre de 56 caractères en faisait 66 dans le fichier.

### Le CI a attrapé ce que j'avais oublié

Le premier push des 5 guides a **cassé le workflow SEO QA** :
`build-fresh-links.py --check` a signalé que le bloc « mises à jour récentes »
de `blog.html` ne listait pas les nouveaux articles. Je l'avais oublié — le
garde-fou a fait exactement son travail.

Cela met en évidence un **ordre obligatoire** entre les générateurs, parce que
chacun modifie du HTML et donc le `lastmod` de la page qu'il touche :

```
1. build-faq-schema.py   --write   (FAQPage depuis le HTML visible)
2. build-breadcrumbs.py  --write   (BreadcrumbList depuis le fil visible)
3. build-fresh-links.py  --write   (bloc « mises à jour récentes » de blog.html)
4. build-feed.py         --write   (feed.xml)
5. build-critical-css.py           (CSS critique inliné)
6. build-sitemap.py      --write   ← TOUJOURS EN DERNIER
7. seo-qa.py             --strict
```

`build-sitemap.py` doit passer en dernier&nbsp;: il date les pages sur leur
dernière modification, donc toute régénération faite après lui invalide son
résultat. C'est ce qui s'est produit ici — régénérer `blog.html` après le
sitemap a immédiatement fait échouer `build-sitemap.py --check`.

Vérifié au passage&nbsp;: **pas de problème de fuseau horaire.** Le runner CI
affiche `2026-09-22T23:15 UTC`, mais git enregistre le décalage
(`2026-09-23T01:15+02:00`) et `%cs` rend bien `2026-09-23`, comme la date locale.

## 18e passe — le flux RSS était doublement échappé (2026-09-23)

### Le défaut

Contrôle du flux et du sitemap en production après l'ajout des 5 guides. Le
sitemap était juste. Le flux ne l'était pas&nbsp;:

```xml
<title>Rabotage enrob&amp;eacute; : prix au m&amp;sup2;, fraisage et reprise</title>
```

Une fois le XML analysé, cela donne le texte littéral
`Rabotage enrob&eacute; : prix au m&sup2;` — c'est **ce que les lecteurs RSS
affichaient**, entités comprises.

**Cause.** `build-feed.py` lisait le `<title>` du HTML tel quel — donc avec ses
entités HTML (`&eacute;`, `&sup2;`, `&#x27;`, `&amp;`) — puis appliquait
`html.escape()` en écrivant le XML. Le `&` de `&eacute;` devenait `&amp;`, d'où
`&amp;eacute;`. XML ne connaît que **cinq** entités (`&amp; &lt; &gt; &quot;
&apos;`)&nbsp;; tout le reste doit être un vrai caractère.

**Ampleur&nbsp;: 6 titres et 5 résumés sur 56.** Trois titres étaient touchés
**avant** les nouveaux guides (`Prix Remblai Terrain au m² 2026 | Remblaiement
&amp; Apport` et deux autres contenant une esperluette). Le défaut existait donc
depuis la création du flux et n'avait jamais été vu&nbsp;: `build-feed.py --check`
comparait une sortie fausse à une sortie fausse, et passait.

**Correctif à la racine.** `html.unescape()` au moment de l'extraction, avant le
ré-échappement XML. Les 11 entrées sont corrigées d'un coup, anciennes comprises.

### Garde-fou

Invariant ajouté à `seo-qa.py`&nbsp;: aucune entité HTML littérale dans un
`<title>`, `<summary>` ou `<content>` de `feed.xml`. Testé en réintroduisant la
régression — l'erreur remonte. L'expression couvre les entités nommées
(`&eacute;`), décimales (`&#39;`) et hexadécimales (`&#x27;`) sans se déclencher
sur une esperluette isolée.

### Vérifié sans défaut

- **Sitemap**&nbsp;: 180 URL distinctes, 90 entrées `<image:image>`, aucune entité
  littérale dans les `<image:title>`, dates réparties 160 au 22 / 20 au 23.
- **Flux**&nbsp;: Atom valide, 56 entrées, `id`/`title`/`updated`/`author`
  présents, `rel="self"` et `rel="alternate"` corrects, entrées triées du plus
  récent au plus ancien, les 5 nouveaux guides présents.

### Leçon de méthode

Un générateur qui se vérifie lui-même (`--check` compare sa sortie au fichier sur
disque) ne détecte que les **dérives**, jamais ses propres **erreurs
systématiques**. Il faut un contrôle qui porte sur le résultat attendu — ici,
l'absence d'entité littérale — et non sur la cohérence entre le générateur et sa
propre production.

## 19e passe — audit en production et Open Graph des hubs (2026-10-07)

### Audit sur le site servi, pas sur le disque

Tout ce qui avait été vérifié jusqu'ici l'était sur les fichiers locaux. Or
Google lit ce que GitHub Pages **sert**. Les 180 URL ont donc été interrogées
en production :

| Contrôle | Résultat |
|---|---|
| Statuts HTTP | 180/180 en 200, **0 redirection** |
| Temps de réponse | médiane 167 ms, p90 189 ms |
| Écart disque ↔ production | **0** (titre, description, canonical) |
| Indexabilité servie | 0 noindex, 0 canonical manquant ou divergent |
| Doublons servis | 0 titre, 0 description |
| Profondeur depuis l'accueil | max 2, 0 page inatteignable, 6 151 liens |
| JSON-LD servi | 0 bloc illisible |
| Images | 0 sans alt, 0 sans width+height |

### Dimensions jamais mesurées, toutes saines

- **Similarité de corps** (shingles de 5 mots, Jaccard) : maximum 17 % entre deux
  pages villes, loin du seuil problématique. Les 5 nouveaux guides sont à **1 %**
  de leur plus proche voisin — contenu réellement distinct.
- **Ancres internes** : 12 610 liens pour 1 348 ancres distinctes. Les ancres très
  répétées (596× « Démolition ») sont la **navigation**, pas de la
  sur-optimisation. Rien à corriger — il aurait été facile de fabriquer un
  problème ici.
- **Images orphelines** : 7 sur 602, dont 6 qui ont servi au correctif ci-dessous.

### Corrigé : les 6 hubs annonçaient de fausses dimensions Open Graph

```html
<meta property="og:image" content=".../hub-enrobe-1600.webp">   <!-- 1600×900 -->
<meta property="og:image:width"  content="1200">                <!-- faux -->
<meta property="og:image:height" content="630">                 <!-- faux -->
```

Deux problèmes cumulés : les **dimensions déclarées ne correspondaient pas** au
fichier, et le format **WebP** n'est pas lu par tous les robots d'aperçu —
LinkedIn notamment l'ignore. Résultat : un partage de page hub risquait de
s'afficher sans image.

Les JPEG 1200×630 au bon format **existaient déjà** dans `images/og/blog/` mais
n'étaient câblés nulle part : ils figuraient parmi les images orphelines. Les
6 hubs pointent désormais dessus, et les dimensions déclarées sont exactes.

### Search Console par API : bloqué sur une action qui vous revient

Voir `../seo-tools/gsc.py` — **volontairement hors du dépôt**. Le compte gcloud
porte les scopes cloud mais pas `webmasters` : un token gcloud ne peut donc pas
appeler l'API Search Console. L'usurpation d'un compte de service a été refusée
(élévation de privilège), et la voie du compte de service imposerait de toute
façon de l'ajouter manuellement dans l'interface Search Console.

La voie retenue est plus simple et sans secret nouveau : votre propre compte est
déjà propriétaire vérifié de la propriété. Une seule commande, dans votre
terminal, suffit à ajouter le scope manquant.

## 20e passe — Search Console connectée, et une erreur de ma part corrigée (2026-10-07)

### La connexion

Par l'API, authentifiée par gcloud (`gcloud auth application-default login` avec
le scope `webmasters.readonly`). Il n'existe pas de commande `gcloud
search-console` : Search Console n'est pas un service Google Cloud. Les outils
vivent dans `../seo-tools/`, **hors du dépôt**.

Un piège : les appels sont imputés au projet de quota des identifiants
(`vestiae`), où l'API n'est pas activée. Elle l'est sur `jishie-prod` — les
outils forcent donc ce projet par `with_quota_project()`, sans toucher à la
configuration gcloud globale.

### Je me suis trompé, et c'est important

J'avais écrit, à partir de l'export CSV : *« sur les requêtes réellement
cliquées, le site fait 1,61 % de CTR en position moyenne 8,3. Ce CTR est normal
pour cette position — il n'est pas cassé. Le problème est la position. »*

**C'était faux.** Les données complètes, par page, le montrent :

| Position | Impressions | Clics | CTR réel | CTR attendu | Clics perdus |
|---|---|---|---|---|---|
| 4 – 6 | 26 617 | 468 | **1,76 %** | ~5,4 % | 965 |
| 7 – 10 | 52 382 | 607 | **1,16 %** | ~2,7 % | 800 |
| 11 – 20 | 7 050 | 78 | 1,11 % | 0,8 % | 0 |

En position 11-20, le CTR est **conforme**. En position 4-10, il est **deux à
trois fois sous l'attendu**. Le manque à gagner est de l'ordre de **1 790 clics
par 28 jours — le double du trafic actuel**, sans gagner une seule place.

Deux erreurs dans mon raisonnement initial. D'abord j'ai jugé le CTR sur une
moyenne globale au lieu de le ventiler par position. Ensuite j'ai travaillé sur
l'export par requête, qui ne contient que 46 856 impressions : Google y masque
les requêtes rares. Le vrai volume, mesuré par page, est de **144 831** — mon
analyse portait sur un tiers des données.

### Ce que j'ai pu démontrer, et ce que je n'ai pas pu

Testé puis **écarté** : l'hypothèse des aperçus IA absorbant les clics sur les
requêtes « prix ». À position comparable (4-10), les requêtes prix/devis font
0,84 % et les autres 0,63 % — les requêtes prix font donc *mieux*. L'échantillon
« question » (201 impressions) est trop faible pour trancher. **La cause générale
du CTR bas reste non élucidée** ; je ne la maquille pas en diagnostic.

Ce qui est **démontrable** : 4 pages reçoivent 1 593 impressions, en position
3 à 9, avec un CTR nul, sur des requêtes dont le mot central n'apparaît **ni dans
le titre ni dans la description**.

| Page | Mots absents | Impressions |
|---|---|---|
| amenagement-allee-carrossable | voie, voiture | 716 |
| raccordement-tout-egout-prix | assainissement, maison ancienne | 350 |
| epaisseur-enrobe-allee | parking | 302 |
| prix-goudronnage-allee | goudronner, bitume | 225 |

Le cas le plus net : `epaisseur-enrobe-allee` sort **4e sur « enrobé parking »**
avec 194 impressions et **0 clic**, pendant que son titre annonce « Allée de
Garage ». Les 4 titres et descriptions sont réécrits pour reprendre le mot
cherché sans perdre celui qui fonctionne déjà.

### L'indexation : un tiers du site échappe à Google

- **162 pages sur 180 (90 %)** ont reçu au moins une impression en 28 jours.
- Mais sur 45 URL inspectées : 64 % indexées, **24 % inconnues de Google**,
  7 % détectées non indexées, 4 % explorées non indexées. **14 sur 45 n'ont
  jamais été explorées.**
- **Les 5 guides du 23 septembre ne sont pas indexés et n'ont jamais été
  explorés**, deux semaines après publication.
- Les 6 hubs non plus. `plan-du-site.html`, `blog/enrobe-colore-prix.html` et
  `blog/revetement-allee-carrossable.html` n'ont **jamais eu une impression en
  16 mois**, malgré 179 liens internes pour les hubs et le plan du site.

### Concentration extrême

Les **10 premières pages portent 68 %** des impressions, les 20 premières 91 %.
Les 142 autres se partagent 9 %.

### Tendance

38 impressions en novembre 2025 → **149 708 en septembre 2026**. 1 779 clics en
septembre. La croissance est forte et régulière ; le CTR, lui, stagne autour de
1,2 %.

## 21e passe — sitemaps, résultats enrichis, et le référencement local (2026-10-07)

### Aucun résultat enrichi, nulle part

La dimension `searchAppearance` de l'API ne renvoie **aucune ligne**, ni sur 28 jours
ni sur 16 mois. Google n'attribue au site **aucune apparence enrichie** : les
173 blocs `FAQPage` ne produisent **aucun affichage FAQ dans les résultats**.

Ce n'est pas un défaut du balisage : depuis août 2023, Google réserve les résultats
enrichis FAQ aux sites gouvernementaux et de santé reconnus. Le balisage reste utile
aux systèmes de réponse automatique, mais il ne faut **attendre aucun gain
d'affichage** — et donc ne pas investir davantage dans cette direction.

### Types de recherche

| Type | Impressions | Clics |
|---|---|---|
| web | 140 843 | 1 744 |
| image | 3 594 | 3 |
| vidéo, actualités, Discover | 0 | 0 |

Discover à zéro est attendu pour un site de services local.

### Sitemap, tel que Google le voit

```
lastSubmitted : 2026-04-11   lastDownloaded : 2026-10-06
web   : 180 soumises     image : 90 soumises
erreurs : 0   avertissements : 0
```

Le champ `indexed: 0` n'est pas un signal : Google ne le renseigne plus. La lecture
quotidienne du sitemap est en revanche confirmée.

### Le constat central : le local ne marche pas

Le site compte **102 pages villes**. Elles produisent **6,1 % des impressions** et
119 clics en 28 jours.

| Position | Requêtes locales | Requêtes nationales |
|---|---|---|
| 1 – 3 | 4 % | 8 % |
| 4 – 10 | 14 % | **57 %** |
| 11 – 20 | 29 % | 23 % |
| 21 – 50 | **43 %** | 11 % |

Autrement dit : le site se place en page 1 sur **65 %** des impressions nationales
informatives (« prix terrassement au m² »), et seulement **18 %** des impressions
locales commerciales (« terrassement marseille »). La position moyenne locale est
**22,2** contre 10,6 en national.

C'est exactement l'inverse de ce dont vit l'entreprise : la requête nationale amène
un lecteur, la requête locale amène un client.

### Corrigé : la page ville manquante la plus évidente

18 villes ont une page `terrassement-<ville>`. **Aix-en-Provence n'en avait pas**,
alors qu'elle dispose de 16 pages pour tous les autres services (enrobé, enrochement,
goudronnage, fondations, drainage, nivellement…).

Conséquence mesurée : « terrassement aix en provence » (pos 8,9), « aix terrassement »
(pos 9,0) et « terrassier aix en provence » (pos 7,7) étaient servies par **l'accueil**.

`terrassement-aix-en-provence.html` créée : 1 561 mots, contenu propre au bassin aixois
(marnes et argiles, calcaire des hauteurs, alluvions de l'Arc, remblais des lotissements
1970-80), 6 questions fréquentes, 25 liens entrants. Similarité maximale avec les autres
pages villes : **14 %**, conforme au reste du site. W3C : 0 erreur.

### Piège rencontré

Le gabarit des pages villes place le **formulaire de devis à l'intérieur du hero**, et
son `<h2>` est le premier de la page. Remplacer le corps « à partir du premier `<h2>` »
supprime donc le formulaire — ce que `seo-qa` a immédiatement signalé (4 erreurs
d'invariants de formulaire). Les frontières correctes sont `</header>` d'un côté et la
première section de grilles de liens de l'autre.

Second piège : le remplacement global « Marseille → Aix-en-Provence » fabrique des liens
vers des pages qui n'existent pas, les deux villes n'ayant pas les mêmes slugs de
services. Quatre liens cassés, remappés vers les pages réelles après vérification.

## 22e passe — sitemap en index, llms.txt généré (2026-10-07)

### Soumission par API : impossible en lecture seule

`PUT /sites/{site}/sitemaps/{feedpath}` renvoie **403 — insufficient authentication
scopes** : la soumission exige `webmasters` (écriture), pas `webmasters.readonly`.
Cela dit, le sitemap est déjà soumis et **relu chaque jour** (dernière lecture
2026-10-06) — le resoumettre à l'identique n'aurait rien changé. Ce qui manquait
n'était pas la soumission, c'était la **lisibilité**.

### Le sitemap devient un index groupé

Un fichier unique de 181 URL ne dit pas *lesquelles* sont indexées. Search Console
rapporte la couverture **par sitemap** : en séparant les groupes, le rapport « Pages »
se filtre par groupe. C'est exactement la question ouverte — 24 % des URL inspectées
sont inconnues de Google, encore faut-il savoir lesquelles.

```
sitemap.xml              index
  ├─ sitemap-guides.xml     56 URL
  ├─ sitemap-villes.xml    103 URL
  └─ sitemap-services.xml   22 URL
```

`priority`, `changefreq` et les entrées `<image:image>` sont conservés à l'identique ;
seul `lastmod` est régénéré, toujours sur le dernier changement de contenu hors bloc
critique. `seo-qa` suit désormais l'index jusqu'aux enfants et signale un enfant
déclaré mais absent, ou un fichier sitemap orphelin — testé en retirant un enfant.

### llms.txt : généré, plus écrit à la main

Le fichier avait dérivé&nbsp;: **18 guides cités sur 56**, aucun des 11 hubs, ni le plan
du site, ni la page Aix. Un fichier censé dire « voici tout le site » qui en décrit un
tiers dessert plus qu'il n'aide — un moteur de réponse qui s'y fie conclut que le reste
n'existe pas.

`scripts/build-llms-txt.py` le dérive des pages : 56/56 guides, 11/11 hubs, les pages de
référence, les communes, l'identité légale complète et une mention de citation.

**Un piège évité de justesse.** La première version extrayait les trois premiers prix
rencontrés dans le corps. Résultat sur le guide du chemin d'accès&nbsp;: « repères&nbsp;:
2 à 4 €/m² » — le prix du **géotextile**, pas celui de l'ouvrage (25 à 40 €/m²). Un
modèle citant ce repère propage une erreur. Seuls sont retenus désormais les prix
figurant dans le **titre ou la description**, ceux que l'auteur a choisi d'afficher :
11 guides en portent, 45 n'en portent aucun plutôt qu'un chiffre faux. Vérification
croisée : 11 repères, 0 incohérence.

### Ce que ça change pour les moteurs de réponse

`robots.txt` accueille déjà explicitement GPTBot, ClaudeBot, PerplexityBot,
OAI-SearchBot, Google-Extended et Applebot-Extended. Le `llms.txt` complet leur donne
désormais la carte réelle du site, avec les chiffres exacts et les URL à citer.

À noter&nbsp;: les 173 blocs `FAQPage` **ne produisent aucun résultat enrichi**
(mesuré&nbsp;: `searchAppearance` vide sur 16 mois). Ils gardent leur utilité pour les
systèmes de réponse, pas pour l'affichage Google.

## 23e passe — soumission par API, et deux régressions corrigées (2026-10-07)

### Sitemaps soumis

Le scope écriture ayant été accordé, les quatre sitemaps sont soumis par l'API
(`PUT /sites/{site}/sitemaps/{feedpath}` → 204) :

```
sitemap.xml            index, déjà lu le 2026-10-06
sitemap-guides.xml     56 URL   soumis, en attente de première lecture
sitemap-villes.xml    103 URL   soumis, en attente
sitemap-services.xml   22 URL   soumis, en attente
```

### Les 5 guides ne sont toujours pas explorés

Deux semaines après publication et malgré 3 à 7 liens entrants chacun depuis des pages
que Google explore (certaines lues le 3 octobre), les 5 guides et les 6 hubs restent
**« jamais explorés »**. Le sitemap les contient depuis le 23 septembre et a été relu
depuis.

Le diagnostic honnête n'est donc ni le contenu, ni le maillage, ni le sitemap : c'est le
**budget d'exploration**. Google ne juge pas le site assez important pour aller chercher
ses nouvelles URL. Aucune optimisation de page ne corrige cela — seuls comptent la
demande d'indexation manuelle et l'autorité externe.

**Conséquence sur la méthode** : l'effort d'optimisation se porte désormais sur les pages
que Google explore **déjà**. Optimiser une page non indexée ne produit rien.

### Deux régressions de ma passe précédente

En alignant les titres sur les requêtes, j'avais ajouté un mot **en en retirant un autre
qui pesait plus lourd** :

| Page | Mot ajouté | Mot perdu | Volume perdu |
|---|---|---|---|
| prix-goudronnage-allee | goudronner (117 imp) | **goudronnage** | **425 imp**, pos 8-12, CTR 0 % |
| amenagement-allee-carrossable | voie (424 imp) | **aménagement** | **1 171 imp**, pos 9,6, CTR 0 % |

Les deux titres reprennent désormais les deux formes. « voie » est volontairement laissé
au guide `chemin-acces-carrossable`, qui le cible : le reprendre ici cannibaliserait la
page dédiée dès qu'elle sera indexée.

**Leçon** : un titre modifié doit être vérifié contre *toutes* les requêtes de la page,
pas seulement celle qu'on cherche à gagner.

### Autres titres alignés sur 90 jours de données

- `enrochement-paysager-guide` : « pierre » valait **1 355 impressions** sur 2 requêtes
  et « jardin » 232, aucun des deux dans le titre. Le repère de prix passe en description.
- `prix-raccordement-eau-potable` : « assainissement », 200 impressions en position 9,9
  avec 0 clic.
- Trois pages gardent leur titre (le chiffre y est un atout) et reçoivent le mot manquant
  en description : `cout-demolition-maison` (destruction, combien coûte),
  `prix-fondations-maison` (semi-profondes, 100 m²), `normes-assainissement-2026`
  (mise aux normes, fosse septique).

### Filtres appliqués à l'analyse

Sur 8 232 couples requête/page en 90 jours, deux familles sont écartées avant tout
classement :

- **Marques concurrentes** (`travaux-terrassement.ch`, `meusetravaux.be`) : elles
  dominent les « manques » apparents avec des milliers d'impressions à 0 clic, mais un
  internaute cherchant un concurrent nommé ne cliquera jamais sur ce site.
- **Requêtes déjà visées par une page créée mais non indexée** : les reprendre dans un
  titre existant reviendrait à saboter la page dédiée.

Sans ces deux filtres, les dix premières « opportunités » auraient toutes été fausses.

## 24e passe — audit « prêt pour les moteurs de réponse » (2026-10-07)

Audit mené **en production**, chaque point testé plutôt qu'affirmé.

### Conforme, vérifié

- **GPTBot reçoit exactement la même page qu'un navigateur** — octet pour octet sur
  3 pages testées (accueil, guide, page ville). Pas de cloaking, pas de variante dégradée.
- **Contenu lisible sans JavaScript** : 2 834 mots et 7 tableaux présents dans le HTML
  brut, 0 script dans le corps. Les robots qui n'exécutent pas JS lisent tout.
- **`llms.txt`** : 74 liens, **0 lien mort**, 56/56 guides cités.
- **`robots.txt`** : aucun `Disallow` bloquant.

### Corrigé : 53 `dateModified` périmés

Un guide retouché le 7 octobre déclarait le **31 août**. Le signal de fraîcheur compte
deux fois : Google s'en sert pour décider de réexplorer, et les moteurs de réponse pour
arbitrer entre deux sources qui se contredisent sur un prix.

`scripts/build-dates.py` dérive la date du **dernier commit ayant modifié la page hors
bloc critique** — même définition que le `<lastmod>` du sitemap, qu'il importe plutôt que
de la réécrire. Gonfler la date à chaque reconstruction de CSS détruirait la confiance
dans le signal aussi sûrement que de la laisser périmée. La ligne visible « Mis à jour
le … » est alignée sur la même date : 53 pages corrigées, 0 en retard.

### Corrigé : 7 robots IA nommés

`CCBot` (Common Crawl, qui alimente une large part des corpus), `Amazonbot`,
`meta-externalagent`, `Diffbot`, `cohere-ai`, `YouBot`, `Timpibot` étaient couverts par
`User-agent: *` mais pas nommés. Les nommer rend l'intention explicite et survivra à
l'ajout d'un futur `Disallow` dans le groupe générique — exactement le piège corrigé sur
Googlebot à la 15e passe.

### L'ordre des générateurs, encore affiné

`build-dates` modifie `dateModified`, dont dépendent le flux Atom et le bloc « mises à
jour récentes ». Il doit donc passer **avant** eux. Ordre complet :

```
1. build-faq-schema    2. build-breadcrumbs   3. build-dates
4. build-fresh-links   5. build-feed          6. build-llms-txt
7. build-critical-css  8. build-dates (à nouveau)  9. build-sitemap
10. seo-qa --strict
```

`build-dates` repasse après le CSS critique : la reconstruction touche les fichiers, et la
datation doit refléter l'état final. `build-sitemap` reste strictement en dernier.

### Ce qui n'est pas parfait, et que je ne peux pas corriger

**11 pages créées ne sont toujours pas explorées par Google.** Ni les moteurs de réponse
ne les liront : un contenu jamais exploré n'existe pour personne. Tant que le budget
d'exploration ne monte pas — demandes d'indexation manuelles, autorité externe, avis —
ces pages restent invisibles quelle que soit leur qualité.

## 25e passe — attestation d'assurance publiée (2026-10-07)

Le propriétaire a fourni l'attestation SMA du 03/03/2026. Elle comble la lacune la plus
gênante du site.

### Une affirmation sans preuve sur 181 pages

Le site annonçait « garantie décennale » sur **181 pages**, et les mentions légales n'en
disaient **rien**. En France, un professionnel du bâtiment doit indiquer l'assureur, ses
coordonnées et la couverture géographique du contrat. C'était donc à la fois une lacune
réglementaire et une affirmation invérifiable — ce qui, pour Google comme pour un
visiteur, ne vaut rien.

Section « Assurances professionnelles » ajoutée aux mentions légales, avec les seuls
éléments issus de l'attestation : assureur (SMA SA, groupe SMABTP), son adresse, le nom
du contrat (ATOUTP Global), la période de validité, la couverture géographique et les
cinq activités garanties. Les sections suivantes sont renumérotées.

**Les numéros d'assuré et de contrat ne sont pas publiés** : ils ne sont pas exigés et ce
sont des identifiants. La page indique que l'attestation complète est remise avec chaque
devis et disponible sur demande.

`llms.txt` reprend l'assureur et les activités garanties : un fait vérifiable qu'un
moteur de réponse peut citer, là où « garantie décennale » seul n'est qu'une allégation.

### Deux écarts relevés dans le document, non corrigés d'office

1. **Code postal.** L'attestation porte `13107 SIMIANE COLLONGUE`, le site utilise
   `13109` (987 occurrences, cohérent avec la fiche Google). L'un des deux est faux. Je
   n'ai rien changé : corriger le site sur la foi d'un document qui peut lui-même
   comporter une coquille serait pire que de signaler l'écart.

2. **Limites contractuelles vs ce que le site vend.** L'activité G81B couvre les parois
   soutenant les terres et l'enrochement non lié **jusqu'à 1,50 m de hauteur**, au titre
   de l'aménagement paysager. Or le site vend de l'enrochement de soutènement de 2 à 3 m
   et des blocs cyclopéens. L'activité principale G232 mentionne « la protection et la
   fixation des sols contre l'érosion », ce qui peut couvrir une partie de ces ouvrages —
   mais c'est une question d'interprétation du contrat, pas une question de rédaction web.
   **À faire confirmer par l'assureur.**

   Les limites connues sont mentionnées honnêtement sur la page plutôt que passées sous
   silence : plages et margelles jusqu'à 50 m², réalisation de piscine exclue (le site
   réalise le terrassement, pas le bassin), étanchéité de toitures-terrasses exclue.

## 26e passe — approfondir plutôt que publier (2026-10-07)

Question du propriétaire&nbsp;: «&nbsp;rien à faire, pas même de nouveaux articles&nbsp;?&nbsp;»
Ma réponse précédente était trop catégorique. **Ne pas créer de page** et **ne rien faire**
sont deux choses différentes.

Créer une page de plus est effectivement inutile tant que les onze de septembre ne sont pas
explorées. Mais **approfondir une page que Google explore déjà** fonctionne&nbsp;: elle est
réexplorée, et le contenu ajouté est pris en compte.

### Trois gisements mesurés sur 90 jours

| Sujet | Impressions | Position | Couverture avant |
|---|---|---|---|
| **«&nbsp;bitume&nbsp;»** | 2 131 sur 104 requêtes | 12,4 | 2 occurrences dans 2 834 mots, 0 titre |
| **plage de piscine** | ~634 (hors concurrent) | 22 à 40 | «&nbsp;margelle&nbsp;» absent du site |
| **fosse septique / étanche, réglementation** | 192 | 21 à 28 | effleuré |

**Le cas «&nbsp;bitume&nbsp;» est le plus net.** C'est le mot que le grand public emploie pour
l'enrobé. Le site se classe 10ᵉ à 14ᵉ sur «&nbsp;prix bitume&nbsp;», «&nbsp;prix bitume m²&nbsp;»
et «&nbsp;allée de garage en bitume&nbsp;» **par accident**&nbsp;: le mot apparaissait deux fois
dans une page de 2 834 mots et dans aucun titre de section. Section ajoutée distinguant
bitume (le liant), enrobé (le mélange posé) et goudron (produit de houille, interdit depuis
des décennies), avec un tableau de prix qui répond littéralement à la requête.

**La plage de piscine est une occasion manquée doublement.** Position 22 à 40, zéro clic — et
surtout&nbsp;: l'attestation SMA couvre explicitement «&nbsp;terrasses maçonnées, plages et
margelles y compris autour de piscines privatives&nbsp;». C'est une prestation assurée que le
site ne décrivait nulle part. Section ajoutée au guide piscine, centrée sur ce qui fait
réellement vieillir une plage (remblai non compacté, absence de pente, joint de dilatation
oublié, racines), avec les prix des revêtements et la ligne qu'on oublie dans les
comparaisons&nbsp;: la préparation du support.

### Ce que cette passe n'a pas fait

Aucune page créée. Trois sections ajoutées à des pages explorées, +971 mots au total. Si ces
pages remontent de la 12ᵉ à la 6ᵉ place sur «&nbsp;bitume&nbsp;», le gain dépasse celui de
cinq articles neufs qui resteraient invisibles.

## 27e passe — cohérence des chiffres, le risque propre aux moteurs de réponse (2026-10-07)

Un humain qui lit deux fourchettes différentes sur deux pages hausse les épaules. **Un
modèle en cite une** — parfois la mauvaise — et la propage sans la nuance. S'il détecte la
contradiction, il cesse de traiter la source comme fiable. C'est la dimension «&nbsp;prêt
pour les LLM&nbsp;» que je n'avais jamais testée.

### Deux vrais défauts, un faux positif à moi

| Page | Le tableau dit | Le titre disait | Verdict |
|---|---|---|---|
| `cout-demolition-maison` | maison&nbsp;: **80 à 250&nbsp;€/m²** | 80 à 200 | titre **faux** |
| `prix-fondations-maison` | radier **120 à 200&nbsp;€/m²** | 100 à 250 | titre **non étayé** |
| `prix-terrassement-m2` | plat 25-40 → rocheux 50-90 | 25 à 90 | titre **juste** |

`cout-demolition-maison` se contredisait **à l'intérieur d'une même page**&nbsp;: le titre
annonçait 200, l'introduction 250, et le tableau donnait raison à l'introduction (parpaings
80-150, pierre 120-220, étage 100-200, sous-sol 130-250). Titre et description corrigés sur
la valeur que le tableau soutient.

`prix-fondations-maison` annonçait 100 à 250&nbsp;€/m² sans qu'aucune ligne ne l'étaye&nbsp;:
le radier est à 120-200&nbsp;€/m² et le corps calculait lui-même «&nbsp;12 000 à
20 000&nbsp;€ pour 100&nbsp;m², soit 120 à 200&nbsp;€/m²&nbsp;». Aligné.

### Un enseignement pour la citabilité

`prix-terrassement-m2` annonçait 25 à 90&nbsp;€/m², parfaitement soutenu par son tableau —
mais **la phrase n'existait nulle part**. Le chiffre n'était lisible qu'en recoupant sept
lignes de tableau.

Un modèle cite une phrase bien plus facilement qu'une ligne de tableau&nbsp;: il faut qu'il
puisse l'extraire telle quelle, avec son unité et sa condition. La phrase manquante a été
écrite avant le tableau, qui la détaille ensuite.

**Règle à retenir&nbsp;: tout chiffre annoncé dans un titre doit exister en toutes lettres
dans une phrase du corps.** Vérifié sur les six pages dont le titre porte une fourchette —
0 titre non étayé.

### Méthode

Mon premier détecteur regroupait les prix par simple proximité d'un mot-clé&nbsp;: il a
produit presque exclusivement des faux positifs, mélangeant le prix d'une couche
d'accrochage et celui d'un enrobé posé. Le test qui marche est plus étroit et prouvable&nbsp;:
**le chiffre du titre est-il soutenu par le corps ou par un tableau de la même page&nbsp;?**

## 28e passe — analyse finale : « indexée » ne veut pas dire « à jour » (2026-10-08)

### Le chiffre que je donnais était faux, et dans le mauvais sens

Je parlais de **11 pages non indexées**. Sur un échantillon de 40 pages inspectées une par
une&nbsp;:

```
12 à jour          18 version périmée chez Google          10 jamais explorées
```

Extrapolé aux 184 pages, **environ un quart du site n'a jamais été exploré** — pas onze
pages. Et une catégorie m'avait échappé&nbsp;: «&nbsp;indexée mais périmée&nbsp;», qui est
pire que non indexée, parce que la page compte pour Google — dans sa mauvaise version.

### Le cas qui résume tout

`devis-gratuit.html`, la page la plus commerciale du site&nbsp;:

| | |
|---|---|
| Dernière exploration par Google | **1ᵉʳ septembre** |
| Contenu à cette date | **169 mots** |
| Contenu depuis le 15 septembre | **2 111 mots**, 7 devis chiffrés |
| Impressions en 90 jours | **2** |

Google classe donc la page de devis sur un brouillon de 169 mots. Pendant ce temps,
«&nbsp;devis terrassement&nbsp;» (600 impressions, intention commerciale maximale) est servie
par un guide de prix en position 19,7, pour **zéro clic**.

La page n'a aucun défaut&nbsp;: titre exact, H1 exact, l'expression neuf fois dans le corps,
960 liens entrants. Elle n'a simplement pas été relue.

Deux autres pages commerciales sont dans le même cas&nbsp;: `tarifs-terrassement-2026.html`
et `lexique-terrassement.html`, **jamais explorées**.

### Mon hypothèse de travail, réfutée par les données

J'ai supposé que des liens contextuels depuis les pages fortement explorées aideraient à la
découverte. **Les données disent non**&nbsp;:

| Page jamais explorée | Liens en plein texte |
|---|---|
| `blog/drainage-terrain-guide.html` | **10** — dernière exploration : 22 mai |
| `blog/prix-evacuation-gravats.html` | 7 |
| `lexique-terrassement.html` | 5 |
| `tarifs-terrassement-2026.html` | 4 |

Une page avec dix liens en plein texte, non explorée depuis quatre mois et demi, ne sera pas
sauvée par un onzième. J'ai donc arrêté après avoir traité les **deux seules** pages qui
n'avaient aucun lien en plein texte (`prix-raccordement-enedis`,
`debroussaillement-obligatoire-paca`) — les seuls cas où l'hypothèse n'était pas déjà
démentie.

### Ce que l'analyse a écarté

- **Cannibalisation&nbsp;: inexistante.** 191 requêtes sont servies par deux pages ou plus,
  mais les pages secondaires captent **1 297 impressions sur ~100 000**. C'est du bruit.
- **Requêtes émergentes&nbsp;: aucune** au-dessus de 60 impressions. Le marché est stable.
- **Pages en forte hausse**&nbsp;: goudronnage +152&nbsp;%, démolition maison +113&nbsp;%,
  démolition dalle +68&nbsp;%, épaisseur enrobé +42&nbsp;%. Toutes ont reçu un travail de
  titre récemment — je me garde d'y voir une preuve, la demande saisonnière bouge aussi.
- **Pages en forte baisse**&nbsp;: `prix-fondations-maison` −3 342 impressions (−37&nbsp;%)
  alors que sa position s'améliore (6,6 → 6,0). C'est la demande qui recule, pas le
  classement.

### Conclusion de la passe

Il n'y a plus de travail d'optimisation à rendement sérieux sur ce site. Le facteur limitant
n'est ni le contenu, ni la technique, ni le maillage&nbsp;: c'est que Google n'explore pas,
et cela se joue sur l'autorité du domaine.

### Corrigé : un contrôle CI qui échouait deux heures par jour

`build-llms-txt.py --check` a cassé le build sur un fichier pourtant correct. La cause&nbsp;:
`llms.txt` porte une ligne «&nbsp;Dernière mise à jour&nbsp;», calculée avec
`date.today()`. Le poste est en Europe/Paris, le runner GitHub en UTC&nbsp;: **entre minuit
et 2 h, les deux ne sont pas le même jour.** Le fichier généré localement le 8 était
recalculé par le CI comme devant porter le 7.

Le défaut n'était pas aléatoire&nbsp;: il se serait reproduit **chaque nuit, deux heures
durant**. La date vient désormais du dernier commit (`git log -1 --format=%cs`), identique
sur toutes les machines.

**Règle&nbsp;: un fichier vérifié par égalité octet pour octet ne doit contenir aucune valeur
dépendant de l'horloge de la machine qui le génère.**

`build-sitemap.py` a été vérifié pour le même motif&nbsp;: sa variable `today` ne sert qu'aux
fichiers modifiés dans l'arbre de travail, qui n'existent pas sur un runner CI — le contrôle
y lit toujours l'historique. Pas de défaut.

## 29e passe — pourquoi le lastmod n'était pas écouté (2026-10-08)

Question du propriétaire&nbsp;: «&nbsp;il n'y a pas une date de mise à jour pour indiquer de
faire un recrawl&nbsp;?&nbsp;» Si, et elle est correcte sur les 181 URL. Mesuré sur
30 d'entre elles&nbsp;:

```
 7  à jour            Google est passé après la modification
15  signal ignoré     lastmod postérieur au dernier passage, de 8 à 320 jours
 8  jamais explorées
```

`mentions-legales.html` annonce une modification du 7 octobre&nbsp;; Google n'y est pas passé
depuis le **21 novembre 2025**, soit 320 jours. L'attestation d'assurance ajoutée hier n'a
jamais été vue. `devis-gratuit.html`&nbsp;: lastmod du 22 septembre, dernière lecture le
1ᵉʳ septembre.

### L'explication, et c'est nous qui l'avons causée

Google ne respecte le `lastmod` **que s'il le juge fiable** — c'est sa documentation qui le
dit. Or le 7 octobre, la 22ᵉ passe a constaté que **les 175 `lastmod` du sitemap étaient
faux**&nbsp;: tous figés au 15 septembre alors que les pages avaient été réécrites depuis.
Et la 24ᵉ passe a trouvé **53 `dateModified` périmés**, dont un guide retouché en octobre
qui déclarait août.

Pendant des mois, ce site a donc annoncé des dates fausses. Google a appris à ne pas les
croire. Ce n'est pas une anomalie&nbsp;: c'est le mécanisme qui fonctionne comme prévu.

Depuis le 7 octobre les dates sont exactes, dérivées de l'historique git, avec deux
garde-fous CI (`build-dates --check`, `build-sitemap --check`) qui cassent la publication si
elles dérivent. **Il faudra plusieurs semaines de dates honnêtes pour que le signal regagne
du crédit.** C'est la seule bonne nouvelle de ce diagnostic&nbsp;: la cause est corrigée, mais
l'effet se mérite.

### Fausses pistes écartées

`<changefreq>` et `<priority>` figurent dans le sitemap mais **Google les ignore totalement**,
il l'a confirmé publiquement. Les ajuster ne produirait rien.

### État du sitemap

Audité sur les fichiers servis&nbsp;: **32 contrôles, 0 écart**. Index valide, 3 enfants,
181 URL toutes en 200, 0 redirection, 0 noindex, canonical auto-référent partout, 90 entrées
image toutes valides, robots.txt déclarant l'index. Google lui-même&nbsp;: 0 erreur,
0 avertissement.

Il n'y a plus rien à corriger dans le sitemap. Le signal de recrawl y est, correct et complet.

## 30e passe — l'index annonçait une date fausse pour deux enfants (2026-10-08)

### Du nouveau depuis hier

Quatre pages sont sorties de l'invisibilité, explorées le 7 octobre&nbsp;:
`chemin-acces-carrossable`, `prix-enrochement-tonne`, `enrobe-drainant-prix` et
`terrassement-aix-en-provence`. Elles étaient toutes «&nbsp;inconnues de Google&nbsp;» la
veille.

Et une corrélation&nbsp;:

```
sitemap-guides.xml     lu le 7 octobre   ->  ses pages explorées le 7 octobre
sitemap-services.xml   JAMAIS lu         ->  ses pages jamais explorées
sitemap-villes.xml     JAMAIS lu         ->  ses pages jamais explorées
```

Le seul enfant lu est celui dont les pages ont bougé, le même jour. Ce n'est pas une preuve
de causalité, mais le découpage en sitemaps groupés fait apparemment ce pour quoi il a été
mis en place. Les deux enfants jamais lus ont été resoumis.

### Le défaut trouvé en relisant mon propre générateur

L'index annonçait **la même date pour les trois enfants** — le maximum global —, alors que
`sitemap-villes.xml` n'avait en réalité rien de plus récent que le 7 octobre&nbsp;:

```
                      annoncé       réel
sitemap-guides.xml    2026-10-08    2026-10-08    juste
sitemap-services.xml  2026-10-08    2026-10-08    juste
sitemap-villes.xml    2026-10-08    2026-10-07    FAUX
```

Un jour d'écart, sur un seul fichier&nbsp;: dérisoire en apparence. Mais c'est exactement le
mécanisme qui a coûté la confiance de Google dans les dates de ce site — 175 `lastmod` figés
au 15 septembre pendant des mois. Le `<lastmod>` d'un enfant dans l'index doit être celui de
**cet** enfant&nbsp;; revendiquer la date du jour sur un sitemap dont rien n'a bougé est un
mensonge de plus, au moment précis où l'on cherche à regagner du crédit.

Corrigé&nbsp;: chaque enfant porte désormais le maximum de ses propres URL. Concordance
vérifiée sur les trois.

### Ce qui n'a pas bougé, et c'est normal

CTR global&nbsp;: 1,19&nbsp;% contre 1,20&nbsp;% la veille — les titres ont moins de 24 h.
`lastmod` écouté&nbsp;: 7 à jour, 15 signal ignoré, 8 jamais explorées — identique.

Mon diagnostic de la veille («&nbsp;Google n'explore plus, c'est l'autorité&nbsp;») était
**trop pessimiste**&nbsp;: quelque chose a bougé en 24 heures, et le levier semble être le
sitemap groupé autant que l'autorité.

## 31e passe — intégration de la chaîne YouTube (2026-10-09)

Chaîne vérifiée avant tout&nbsp;: `https://www.youtube.com/@STPTerrassement` répond 200,
identifiant `UCF-hEd6Xj9SAEu9e6iJ6c4g`, 2 vidéos publiées.

### Le point bloquant : le glyphe n'existait pas

Le site auto-héberge une police Font Awesome réduite à **13 glyphes (1 984 octets)** — la CSP
n'autorise que `font-src 'self'`, et charger la police complète coûterait 60 fois plus lourd.
Le glyphe YouTube (`U+F167`) n'y était pas&nbsp;: poser `<i class="fa-brands fa-youtube">`
aurait affiché un carré vide, et **aucun contrôle automatique ne l'aurait vu**.

Sous-ensemble régénéré avec `fontTools` à partir de la police complète&nbsp;: les 13 glyphes
d'origine **plus** YouTube, soit 14 glyphes et 2 204 octets (+220). Vérifié avant remplacement
qu'aucun glyphe n'était perdu, puis **contrôlé au rendu** — l'icône s'affiche bien entre
LinkedIn et Google.

### Ce qui a été intégré

- **Lien visible** dans le pied de page des **181 pages**, après LinkedIn, avec `aria-label`
  et libellé pour lecteurs d'écran, comme les autres réseaux.
- **`sameAs`** des **190 nœuds d'entreprise** — avec l'URL de la chaîne *et* l'URL canonique
  que YouTube déclare, les deux formes servant au rattachement de l'entité. Les nœuds `City`
  gardent leurs liens Wikipédia&nbsp;: YouTube n'y a rien à faire.
- **`llms.txt`** : YouTube rejoint la liste des réseaux.
- **Section «&nbsp;Nos chantiers en vidéo&nbsp;»** sur `realisations.html` (567 → 632 mots),
  avec les deux miniatures.

**Un piège de CSP évité.** `img-src 'self' data:` interdit les images de `i.ytimg.com`&nbsp;:
une miniature servie par YouTube ne s'afficherait pas. Les deux miniatures ont donc été
rapatriées, recadrées en 16:9 et converties en WebP (15 et 27 Ko), servies depuis le domaine —
plutôt que d'élargir la CSP pour un détail d'affichage.

### Ce que je n'ai PAS fait, et pourquoi

**Aucun lecteur intégré, aucun balisage `VideoObject`.** Un `<iframe>` YouTube imposerait
d'ouvrir `frame-src` et `script-src` à un tiers, et Google n'accepte `VideoObject` que si la
vidéo est réellement lisible sur la page. Baliser une vidéo qui ne l'est pas expose à une
action manuelle. **C'est un arbitrage qui appartient au propriétaire**, pas une évidence
technique&nbsp;: la section renvoie donc vers la chaîne.

### Une erreur de ma part, corrigée

J'avais écrit pour la seconde vidéo&nbsp;: «&nbsp;Quelques minutes sur un chantier&nbsp;:
décapage, décaissement et réglage de plateforme.&nbsp;» **C'était inventé.** Le contrôle
visuel a montré une miniature de couple près d'une piscine portant la mention «&nbsp;GARANTIE
DÉCENNALE&nbsp;». Titre et description refaits sur ce qui est vérifiable depuis la miniature
et le titre YouTube.

**Je ne peux pas regarder ces vidéos&nbsp;: les deux descriptions sont à relire par le
propriétaire.**

### Corrigé : mon correctif de la veille était faux lui aussi

`build-llms-txt --check` a de nouveau cassé le build. La cause était **le correctif que
j'avais posé la veille**.

Historique des trois versions de cette seule ligne de date&nbsp;:

| Version | Source | Pourquoi elle échoue |
|---|---|---|
| `date.today()` | horloge de la machine | runner en UTC, poste en Europe/Paris&nbsp;: échec deux heures par nuit |
| `git log -1 --format=%cs` | **dernier commit** | le fichier est généré **avant** d'être commité&nbsp;: il porte la date du commit *précédent* et ne peut **jamais** concorder avec le recalcul du CI |
| `max(content_dates())` | date du contenu | identique avant et après le commit |

J'avais remplacé un bug de fuseau par un bug de causalité — plus grave, parce qu'il échouait
*systématiquement* au lieu de deux heures par jour.

La date vient désormais de `content_dates()`, importée de `build-sitemap.py` : **une seule
définition** de «&nbsp;quand ce site a-t-il changé&nbsp;» pour le sitemap, les `dateModified`
et `llms.txt`.

**Règle affinée&nbsp;: dans un fichier vérifié par égalité octet pour octet, une valeur ne
doit dépendre ni de l'horloge de la machine, ni de l'état du dépôt après génération.**

## 32e passe — URL Facebook et rappel de contact à la sortie (2026-10-09)

### Facebook : une redirection supprimée

L'ancienne adresse `facebook.com/profile.php?id=61579528244326` renvoyait un **302** vers
`facebook.com/STPTerrassement`, qui répond 200 directement et que Facebook déclare
lui-même en `og:url`. **373 occurrences remplacées dans 182 fichiers**, aucune trace
restante. Liens externes revérifiés après coup&nbsp;: 49 testés, 0 non-200.

### Rappel de contact à la sortie

Demandé par le propriétaire. Implémenté avec une contrainte que je n'ai pas prise seul mais
qui n'était pas négociable&nbsp;:

**Ordinateur uniquement.** Google sanctionne les interstitiels intrusifs **sur mobile** : une
fenêtre qui recouvre le contenu à l'arrivée depuis la recherche coûte des positions. Sur
ordinateur, déclenchée quand le curseur quitte la page par le haut, elle sort du champ de
cette règle. Et sur écran tactile l'intention de sortie n'existe pas : il n'y a pas de
curseur à suivre. Un modal mobile aurait donc été à la fois inefficace et risqué.

Garde-fous retenus&nbsp;:

| Règle | Raison |
|---|---|
| Largeur ≥ 1024 px et `pointer: fine` | exclut tactile et fenêtres étroites |
| 8 secondes avant armement | ne rien proposer à qui repart aussitôt |
| Une seule fois par session | `sessionStorage`, tolérant au mode privé |
| Jamais sur devis, contact, pages légales | elles convertissent déjà ; le script n'y est même pas chargé |
| `role="dialog"`, `aria-modal`, piège à focus, Échap, focus rendu | accessible au clavier |
| `prefers-reduced-motion` respecté | pas d'animation imposée |

**Testé, pas supposé** — six comportements vérifiés au navigateur : ouverture après délai
avec focus à l'intérieur, fermeture par Échap, pas de réouverture, rien avant 8 s, **rien à
390 px**, rien sur `devis-gratuit.html`.

Fichier séparé (4,9 Ko) plutôt qu'un ajout à `script.js`&nbsp;: ce dernier a un jumeau
minifié maintenu à la main, et les désynchroniser serait un piège durable. Chargé sur
177 pages, absent des 4 pages de conversion.

Deux fautes rattrapées au contrôle visuel&nbsp;: un mot parasite qui cassait le script, et
«&nbsp;telephone&nbsp;» sans accent.

## 33e passe — audit complet (2026-10-09)

### Conforme, mesuré

| Contrôle | Résultat |
|---|---|
| Dépôt et CI | arbre propre, 0 commit en attente, 3 workflows `success` |
| `seo-qa --strict` | 184 pages, **0 erreur, 0 avertissement** |
| 6 générateurs `--check` | tous à 0 |
| Sitemap (32 contrôles) | **0 écart** |
| Production, 181 URL | **181/181 en 200**, 0 redirection, médiane 156 ms |
| Écart disque ↔ serveur | **0** |
| Indexabilité servie | 0 noindex, 0 canonical manquant ou divergent |
| Doublons servis | 0 titre, 0 description |
| Maillage | profondeur max 2, 0 page inatteignable, 6 233 liens |
| JSON-LD servi | 0 bloc illisible |
| Liens externes | 49 testés, **0 non-200** |
| W3C | 5 pages, **0 erreur** |
| Moteurs de réponse | GPTBot reçoit la même page, contenu lisible sans JS, `llms.txt` 56/56 guides, 0 lien mort |

### Une erreur de mesure que je corrige

J'ai d'abord relevé «&nbsp;28 pages périmées sur 40&nbsp;». **Le chiffre était gonflé par mes
propres modifications du jour** — l'injection du script de sortie et le changement d'URL
Facebook ont touché 182 fichiers quelques heures plus tôt. Une page retouchée ce matin et
explorée la semaine dernière n'est pas un problème.

Le signal honnête est l'**ancienneté de l'exploration**, qui ne dépend pas de ce qu'on vient
de faire&nbsp;:

```
moins de 7 jours    25 %    #########
7 à 14 jours        25 %    #########
15 à 30 jours        8 %    ###
1 à 3 mois          15 %    ######
plus de 3 mois       5 %    ##
jamais explorée     22 %    ########
                            indexées : 72 %
```

**La moitié du site est revisitée sous quinze jours.** C'est sain. Le problème n'est pas
général&nbsp;: il est concentré sur 22&nbsp;% de pages jamais explorées et une traîne de
8 pages non revues depuis plus d'un mois — dont `devis-gratuit.html`, 38 jours.

### Deux pages que Google croit mortes

`enrobe.html` et `terrassement-piscine.html` sont rapportées **«&nbsp;Introuvable (404)&nbsp;»**,
explorées les 7 et 8 juin — avant leur création en septembre. Elles répondent aujourd'hui 200
(51,8 et 50,8 Ko) et figurent dans `sitemap-services.xml`.

C'est pire qu'«&nbsp;inconnue&nbsp;»&nbsp;: Google détient un constat de page morte et n'a
aucune raison d'y revenir spontanément. **Ces deux-là passent en tête de la liste des
demandes d'indexation.**

### Inchangé

CTR global 1,19&nbsp;%, manque à gagner estimé à **1 794 clics sur 28 jours**. Les titres
corrigés ont moins de 48 heures et la plupart des pages concernées n'ont pas été relues.

## 34e passe — le modal ne se fermait pas (2026-10-09)

Signalé par le propriétaire&nbsp;: ni la croix, ni le clic à l'extérieur, ni rien ne fermait
la fenêtre. Sur **177 pages**.

### La cause

```css
.exit-modal { display: flex; }   /* selecteur de classe */
```

L'attribut `[hidden]` doit son `display: none` à la **feuille de style du navigateur**.
N'importe quelle déclaration `display` d'un auteur la bat. `modal.hidden = true` posait donc
l'attribut sans rien masquer&nbsp;: la fenêtre restait à l'écran, inchangée.

Corrigé par une règle explicite&nbsp;:

```css
.exit-modal[hidden] { display: none !important; }
```

### Pourquoi mon test ne l'avait pas vu — et c'est le vrai enseignement

Mon test vérifiait `m.hidden`, c'est-à-dire **l'attribut**. L'attribut était bien passé à
`true`. Le test affichait «&nbsp;Escape ferme : true&nbsp;» sur une fenêtre qui restait
ouverte à l'écran.

**Tester l'état interne au lieu de l'effet visible produit un vert sur un défaut.** Le test
mesure désormais le `display` calculé et la boîte englobante, et il couvre les trois moyens
de fermeture&nbsp;: croix, clic extérieur, Échap. Les trois passent de `flex` à `none`.

C'est la deuxième fois dans ce chantier qu'un contrôle automatique passe au vert sur un
défaut visible&nbsp;: la première, c'était le glyphe YouTube manquant, qui aurait affiché un
carré vide. Les deux ont été rattrapés par un contrôle au rendu, jamais par le code.

## 35e passe — trois guides renforcés, un H1 oublié, une ville fausse (2026-10-10)

Demande&nbsp;: «&nbsp;do articles blog&nbsp;», puis «&nbsp;act as a senior developer, verify
twice, don't add issues&nbsp;». Zéro page nouvelle&nbsp;: chaque manque mesuré est voisin d'une
page qui se positionne déjà, et une page de plus recréerait la cannibalisation ramenée de
61&nbsp;% à 13&nbsp;%. Trois guides renforcés à la place (`normes-assainissement-2026`,
`amenagement-allee-carrossable`, `enrochement-paysager-guide`), commits `c7af34d` et `5e8c213`.

### Le H1 oublié — rattrapé par la sentinelle, pas par la relecture

Le premier commit retitrait le guide assainissement pour y mettre «&nbsp;mise&nbsp;», mot de sa
première requête (436 impressions, 0 clic). En ligne, le `<title>` était le nouveau… et le
contrôle «&nbsp;l'ancienne valeur a-t-elle disparu&nbsp;?&nbsp;» répondait **non**&nbsp;: l'ancien
libellé vivait encore dans le H1, `og:image:alt`, l'objet du formulaire, le fil d'Ariane et
cinq textes de lien sur d'autres pages. Le signal le plus fort de la page ne portait toujours
pas le mot pour lequel on l'avait retitrée.

Avant de toucher au H1, les 491 requêtes de la page&nbsp;: «&nbsp;mise&nbsp;» 986 impressions,
«&nbsp;réglementation&nbsp;» 451, et «&nbsp;individuel&nbsp;» 371 — **absent de tous les titres de
section** alors que le corps l'emploie six fois (la page dit «&nbsp;non collectif&nbsp;», le
terme administratif&nbsp;; les gens cherchent «&nbsp;individuel&nbsp;»). Nouveau H1&nbsp;:
*Mise aux normes assainissement individuel : réglementation 2026*, complémentaire du titre.
`build-fresh-links` lit le H1, donc le bloc généré de `blog.html` a suivi seul&nbsp;; les cinq
liens écrits à la main ont été repris.

### La ville fausse

`terrassement-aix-en-provence.html`, clonée depuis la page Marseille en 17e passe, gardait
trois résidus&nbsp;: `og:image:alt`, l'objet du courriel de devis — le propriétaire recevait
«&nbsp;TERRASSEMENT À MARSEILLE&nbsp;» pour un contact venu d'Aix — et, **visible à l'écran**,
«&nbsp;NOS SERVICES À MARSEILLE&nbsp;». Un `grep 'Marseille'` disait zéro&nbsp;: l'occurrence
était en capitales. Un scan des 103 pages de villes, ville déduite de l'`areaServed` de chaque
page, a montré l'erreur isolée à celle-ci. Invariant ajouté à `seo-qa.py`&nbsp;: une page de
ville ne nomme qu'elle-même dans ces trois champs. Prouvé en réintroduisant le défaut&nbsp;:
les deux variantes sont détectées, le site restauré repasse à zéro.

### Deux de mes détecteurs ont menti avant de servir

- Le comparatif `og:image:alt` / H1 annonçait **130** dérives&nbsp;: en retirant les balises
  sans insérer d'espace, «&nbsp;AUBAGNE<br>ENROBÉ&nbsp;» devenait «&nbsp;AUBAGNEENROBÉ&nbsp;».
  Mesure corrigée&nbsp;: 15 dérives, dont 14 de ponctuation et de casse, et **une** vraie — Aix.
- Le compteur d'entités du flux annonçait 61 titres «&nbsp;échappés&nbsp;». `&amp;` dans une
  source XML est l'échappement correct à un niveau. Le flux parsé par ElementTree&nbsp;: zéro
  valeur encore échappée.

Règle&nbsp;: **un compteur n'est pas un résultat tant qu'il n'a pas été vu échouer sur un cas
connu et réussir sur un autre.** Sans cela, j'aurais modifié 130 pages pour rien.

### Le débordement de 10 px, pour la dernière fois

`scrollWidth` 400 pour une fenêtre de 390, mesuré **à l'identique** sur trois pages modifiées
et trois pages témoins jamais touchées, accueil comprise&nbsp;; origine `.footer-col`&nbsp;;
défilement réel 0 px. Ce n'est pas une régression et ce n'est pas visible. La règle
`.price-table caption` qui prétendait le corriger, et qui cassait la légende en bureau, est
retirée. Je n'y retoucherai pas sans une mesure de défilement réel non nulle.

## 36e passe — le site débordait de l'écran sur téléphone (2026-10-10)

Signalé par le propriétaire&nbsp;: burger coupé, barre d'appel tronquée, «&nbsp;effet de
défilement horizontal bizarre&nbsp;». Corrigé par `5755d38`, une seule règle CSS.

### Ce que j'avais raté en 35e passe — et pourquoi

J'avais classé un «&nbsp;débordement de 10 px&nbsp;» comme artefact sous-pixel sans défilement
réel, mesuré dans un **Chrome bureau** réduit à 390 px. Un navigateur mobile ne se comporte
pas ainsi&nbsp;: Chrome Android **élargit le viewport de mise en page** pour contenir tout
débordement. En émulation mobile réelle (Playwright, `isMobile` + tactile), `innerWidth`
valait **400** sur un iPhone 13 (390 px), un Pixel 5 (393) et **401 sur un Galaxy S8 (360)**,
alors que `visualViewport.width` valait la largeur de l'écran. Les barres fixes (`.navbar`,
`.callbar`) se dimensionnent sur ce viewport élargi&nbsp;: le burger se retrouvait à
356-380 px — hors d'un écran de 360 — et le bouton WhatsApp sortait à droite. Un viewport
bureau à 390 px ne prouve rien sur un téléphone.

### La cause, mesurée et non devinée

Trois sondes successives, chacune corrigeant l'angle mort de la précédente&nbsp;:

1. Mesurer contre `innerWidth` ne trouvait **rien**&nbsp;: le viewport avait déjà grandi pour
   tout contenir. Il faut mesurer contre la largeur **visuelle**.
2. Les éléments à 380 px du pied de page étaient des **victimes**&nbsp;: en forçant la colonne à
   200 px, tout y rentrait. Ma sonde regardait la *première* colonne, pas la bonne.
3. Forcer `html, body` à 300 px et lister ce qui refuse de rétrécir a désigné le coupable&nbsp;:
   `.footer-social`, rangée flex **sans retour à la ligne** de 7 icônes à `min-width: 44px`
   (la règle de cible tactile de la 11e passe)&nbsp;: 7 × 44 + 6 × 12 = **380 px incompressibles**.
   La colonne `1fr` du pied de page, c'est-à-dire `minmax(auto, 1fr)`, ne peut pas descendre
   sous la largeur minimale de son contenu&nbsp;: elle débordait de son conteneur de 320-350 px.

La 7e icône est **celle de YouTube, que j'ai ajoutée en 30e passe**. À six icônes (324 px), le
Galaxy S8 était déjà cassé&nbsp;; à sept, tous les téléphones l'étaient. En bureau, la même
rangée «&nbsp;tenait&nbsp;» dans ses 253 px en écrasant les cercles en ovales.

### Le correctif et sa mesure

`flex-wrap: wrap` sur `.footer-social`, centrée sur mobile comme le reste du pied de page.
Après, en ligne&nbsp;: 3 appareils × 4 pages, `innerWidth` = `scrollWidth` = largeur visuelle
partout, burger à R340 sur 360 px (381 avant)&nbsp;; 9 largeurs de 360 à 1366 px sans
débordement, icônes rondes sur deux lignes quand la colonne est étroite, une ligne de 480 à
768 px. Aucune page HTML modifiée&nbsp;: la règle n'est pas dans le bloc critique.

### Règles

- **Le mobile se teste en émulation mobile**, jamais dans une fenêtre bureau réduite. La
  mesure qui compte&nbsp;: `innerWidth === visualViewport.width`.
- Pour trouver un élément incompressible, **forcer le document à 300 px** et lister ce qui
  dépasse, le plus profond d'abord.
- Toute rangée `nowrap` ou tout `min-width` sur N éléments se vérifie contre **la colonne la
  plus étroite** où elle vit (253 px en bureau, 320 px sur téléphone).
- Quand le propriétaire voit un défaut que mes mesures nient, **ce sont mes mesures qui ont
  un angle mort**.

Deux détails cosmétiques préexistants vus au passage, non traités&nbsp;: un point orphelin sous
le lien «&nbsp;région PACA&nbsp;» (le lien est `display: block`, la ponctuation passe à la
ligne), et le bouton WhatsApp flottant qui mord la fin de la ligne de copyright à 1200 px.

## 37e passe — export d'audit tiers : verdicts mesurés, 15 titres, règle en pixels (2026-10-11)

Le propriétaire a collé un export d'audit (98 pages explorées sur 181). Chaque ligne a été
**mesurée sur le site servi** avant verdict.

| Ligne de l'outil | Mesure | Verdict |
|---|---|---|
| CSP, HSTS, Referrer-Policy, Permissions-Policy, X-Content-Type-Options manquants | GitHub Pages n'envoie **aucun** en-tête de sécurité (`curl -D -`) ; CSP et Referrer-Policy existent en `<meta>` sur 181 pages ; les deux autres n'ont pas d'équivalent `<meta>` reconnu | Impossible sans CDN — décision propriétaire (voir 540) |
| `Access-Control-Allow-Origin: *` | Absent sans `Origin`, présent dès qu'une requête en porte un : c'est GitHub Pages | Impossible, et sans conséquence sur un site statique sans données privées |
| CSS inline 11,7 Ko > 10 Ko | Médiane **19,7 Ko** par page, guides 11,6 Ko ; c'est le bloc critique, validé par Lighthouse | Pas d'action sur le seuil de l'outil. Piste réelle&nbsp;: le bloc contient toutes les règles des classes présentes, pas seulement l'au-dessus-de-la-ligne-de-flottaison — chaque octet est aussi dans `styles.css` |
| Téléphone en clair | Délibéré&nbsp;: le NAP visible est la base du référencement local | Aucune action |
| Démarrage à froid (1 597 ms puis 7 ms) | CDN de GitHub Pages | Impossible |
| **Titres trop longs (30 pages > 60 caractères)** | Mesure en **Arial 20 px**, ce que Google tronque (~600 px)&nbsp;: **6 titres > 600 px, 15 > 580 px**, 54 > 60 caractères | **Corrigé**, `a2e18dc` |

### Les titres — pourquoi la mesure en caractères était fausse dans les deux sens

La règle de l'outil (60 caractères) flaguait 54 titres dont 39 s'affichent entièrement&nbsp;; ma
règle `seo-qa` (< 65) laissait passer 6 titres réellement tronqués. Seule la largeur en pixels
dans la police de Google départage. Les 15 titres > 580 px sont raccourcis selon trois gardes
automatiques&nbsp;: ≤ 580 px, < 65 caractères, et **chaque mot présent dans le corps de la page**
— ce dernier garde a retiré «&nbsp;Talus Retenu&nbsp;» de `mur-soutenement-marseille`, où
«&nbsp;talus&nbsp;» n'apparaissait pas une fois, au profit d'«&nbsp;Enrochement&nbsp;» (7 occurrences,
15 impressions sur «&nbsp;mur enrochement marseille&nbsp;»). Les requêtes Search Console de chaque
page ont été lues avant&nbsp;: aucun mot qui rapporte n'est retiré, seuls «&nbsp;Pro&nbsp;»,
«&nbsp;Expert&nbsp;», «&nbsp;Intervention Rapide&nbsp;» et un «&nbsp;Talus&nbsp;» en double disparaissent.

`seo-qa` porte désormais `TITLE_MAX_PX = 580`, avec les chasses Arial 20 px embarquées (202
caractères, écart maximal 0,09 px avec PIL sur 184 titres) pour que la CI n'ait pas besoin de la
police. Prouvé en réintroduisant l'ancien titre du hub&nbsp;: 584 px détectés.

### Ouvert — décision à prendre, pas prise en catimini

`terrassement.html`, le hub de service, s'intitule et se titre en H1 «&nbsp;Terrassement à
Aix-en-Provence&nbsp;» (30 mentions d'Aix dans le corps, zone déclarée&nbsp;: cercle régional).
`terrassement-aix-en-provence.html`, créée en 21e passe, vise exactement le même terme. Les deux
pages se font concurrence sur le plus gros mot-clé local. Le hub devrait devenir régional
(Bouches-du-Rhône, 5 mentions seulement aujourd'hui) et laisser Aix à la page dédiée — mais c'est
un chantier de contenu sur la page la plus liée du site, à décider une fois la page d'Aix
explorée par Google et dotée de données.

### Pièges du jour

- **Le `\r` de Windows, encore**&nbsp;: une liste d'URL écrite par Python et lue par `while read`
  a renvoyé «&nbsp;0 requête&nbsp;» sur 15 pages, dont une à 491 requêtes la veille. `tr -d '\r'`.
- **cp1252 contre UTF-8**&nbsp;: `print()` redirigé vers un fichier sous Windows écrit en cp1252&nbsp;;
  comparé en bash à une réponse UTF-8, tout titre accentué «&nbsp;diffère&nbsp;» — 14 faux écarts
  sur 15, le seul «&nbsp;égal&nbsp;» étant le titre sans accent. Comparer en Python, en UTF-8.
- **Un `&` brut dans `<title>`**&nbsp;: le fichier l'écrit sans échappement&nbsp;; un remplacement
  construit sur `html.escape(ancien)` ne trouve rien. Apparier le texte brut du fichier.

## 38e passe — prix recontrôlés, trois guides neufs, Search Console relue (2026-10-19)

Demande du propriétaire&nbsp;: recontrôler les prix sur toutes les pages, ajouter des articles,
audit profond, relecture de Search Console. Commits `adfceae` (prix) et `5409915` (guides).

### Search Console, 28 jours au 17 octobre

151 289 impressions, 1 688 clics, position moyenne 8,9. Manque à gagner par position&nbsp;: ~1 300
clics. 83&nbsp;% des pages ont reçu au moins une impression&nbsp;; sur un échantillon de 45 URL,
69&nbsp;% indexées, 22&nbsp;% inconnues de Google. `enrobe.html` et `terrassement-piscine.html` sont
**toujours** enregistrées en 404 (explorées en juin, avant leur création)&nbsp;: la demande
d'indexation manuelle n'a pas été faite. Trois des cinq guides du 23 septembre sont désormais
indexés. Les sitemaps ont été resoumis par l'API (204).

**Fausse alerte vérifiée avant d'agir**&nbsp;: `normes-assainissement-2026` affichait −54&nbsp;%
d'impressions «&nbsp;28 jours contre 28&nbsp;». La série quotidienne montre que la chute date du
**19 septembre**, trois semaines avant mon changement de titre du 10 octobre&nbsp;; après le
changement, la page fait +23&nbsp;% par rapport au site et passe de 5 à 11 clics par semaine.
Toujours lire la série quotidienne avant d'attribuer une baisse à une modification.

### Les prix&nbsp;: une seule grille

915 fourchettes unitaires extraites, comparées ligne à ligne à `tarifs-terrassement-2026` et aux
hubs. Contradictions réelles corrigées (43 remplacements sur 17 pages, chacun à nombre
d'occurrences exact)&nbsp;: enrobé à chaud noir 25-45&nbsp;€/m² à 5&nbsp;cm partout (le hub
goudronnage et deux guides disaient 35-55 sans épaisseur), bicouche 15-30 (deux tableaux de la
même page disaient 8-15 et 20-40), fondations (trois fourchettes sur une page), enrochement en
FAQ (200-600 contre 100-200), assainissement non collectif (six valeurs de micro-station selon
la page, et deux tableaux contradictoires sur `normes-assainissement-2026` — dont celui que
j'avais ajouté le 10 octobre), hub démolition aligné sur le guide, guide allée recalculé
(gravier stabilisé 35-70, tableau sur dix ans refait), étude G2 800-1 500 / 1 500-3 500 partout.

Trois pièges&nbsp;: une réponse de FAQ existe en clair **et** dans le JSON-LD, donc «&nbsp;2
occurrences&nbsp;» est normal&nbsp;; une phrase visible peut contenir `<strong>` que la copie
JSON-LD n'a pas — un motif qui ne touche que le JSON-LD est **annulé** à la régénération
(`demolition.html`)&nbsp;; les cellules de tableau sont séparées par des retours à la ligne et
des attributs, jamais `</td><td>` collés.

### Trois guides neufs, choisis par la page qui répond déjà

`new_gaps.py` teste un sujet contre les titres&nbsp;; c'est insuffisant. `family_pages.py` ajoute
la dimension *page*&nbsp;: «&nbsp;permis de démolir&nbsp;» (1 165 imp) et «&nbsp;tout-à-l'égout&nbsp;»
(2 951) avaient déjà leur guide&nbsp;; «&nbsp;allée en pente&nbsp;» (676) est servie par le guide allée
à la position 9 avec 11 clics — une page neuve l'aurait cannibalisée. Retenus&nbsp;:
`enrobe-a-chaud-prix-tonne` (famille 3 513 imp, terme générique en position 25),
`fondations-sol-argileux-micropieux` (~800 imp servies par un guide de prix hors intention),
`plage-piscine-prix-revetement` (553 imp, 0 clic, servies par des pages villes à la position 26).
Les autres sujets sont devenus des sections&nbsp;: allée en pente, démolition intérieure, prix au
mètre linéaire du soutènement (+ ligne bois), Cerfa dans le titre du guide permis.

Illustrations Vertex AI (identifiants du propriétaire)&nbsp;: le modèle écrit des **marques**
sur les engins malgré «&nbsp;no logos&nbsp;»&nbsp;; deux images régénérées avec «&nbsp;unbranded, no
lettering&nbsp;». Toujours regarder l'image avant d'écrire son alt.

### Le formulaire de devis mentait sur son origine

En clonant le gabarit, j'ai trouvé un champ caché `page=blog/prix-goudronnage-allee.html` sur
`chemin-acces-carrossable`. Mesure sur tout le site&nbsp;: **8 guides** clonés et **les 6 hubs de
service** (plus le plan du site) envoyaient au propriétaire un contact attribué à une autre
page, et 46 guides portaient un objet formé sur un titre périmé. Corrigés&nbsp;; invariant
`seo-qa` «&nbsp;form origin&nbsp;» ajouté et prouvé par réintroduction. Le plan du site ignorait
les 5 guides de septembre.

### Pièges d'outillage du jour

`python -I` ignore les paquets utilisateur (PIL absent)&nbsp;: réservé aux fichiers non fiables.
Un `Get-CimInstance … CommandLine LIKE '%http.server%'` tue aussi **le shell qui le lance**,
dont la ligne de commande contient le motif&nbsp;: filtrer sur `Name -eq 'python.exe'`. Une
capture `fullPage` sur un appareil à DPR 3 fait 3× la hauteur du document et *semble*
répéter la page&nbsp;: vérifier `scrollHeight` et compter les H1 avant de crier au doublon.

## 39e passe — en product owner : tout ce que le site pouvait faire seul (2026-10-19)

Demande&nbsp;: «&nbsp;act as the product owner and fix all remaining&nbsp;». Commits `a2c63ce` et
le suivant. Ce qui reste au propriétaire est sur une page d'actions (huit points, URL à
soumettre, courriels prêts, décisions prises).

### Décisions prises et exécutées

- **Les hubs n'étaient liés que depuis le pied de page.** La page d'accueil, la plus explorée
  du site, ne liait aucun des six hubs de service créés en 10e passe, ni la grille de tarifs,
  ni le lexique, ni la page d'Aix. Ajoutés dans le corps (tête des colonnes par service, sixième
  colonne, phrase d'intro). `enrobe.html` et `terrassement-piscine.html`, que Google tient pour
  404 depuis juin, reçoivent enfin un lien de contenu depuis l'accueil. 211 → 223 liens.
- **Hub terrassement régional.** Titre, H1, descriptions, `og:image:alt`, objet du formulaire&nbsp;:
  «&nbsp;Aix-en-Provence&nbsp;» → «&nbsp;Bouches-du-Rhône&nbsp;». La page d'Aix possède seule le terme
  local. Son corps avait déjà une intro régionale&nbsp;; ses 29 mentions d'Aix restent des exemples.
- **Vidéos YouTube.** Titres et descriptions réels lus sur la page de chaque vidéo
  (`ytInitialPlayerResponse`)&nbsp;: la deuxième s'intitule «&nbsp;stp terrassement&nbsp;» et sa
  description est la présentation de l'entreprise. Les cartes du site reprennent cela
  fidèlement&nbsp;; le renommage côté YouTube est au propriétaire.
- **Le site se contredisait sur lui-même**&nbsp;: 63 pages et la chaîne YouTube disent «&nbsp;200
  chantiers&nbsp;», cinq hubs disaient 500. Alignés sur 200.
- Pied de page&nbsp;: le lien «&nbsp;région PACA&nbsp;» redevient en ligne (`.footer-col a` est en bloc
  pour les listes et renvoyait le point à la ligne)&nbsp;; le copyright réserve la place du bouton
  WhatsApp flottant en bureau. Vérifié en rendu aux trois largeurs.
- Politique de confidentialité datée de son dernier changement de fond (septembre 2026).
- Liens sur les requêtes servies par la mauvaise page&nbsp;: «&nbsp;enrobé beige&nbsp;» (503 imp) vers
  `enrobe-colore-prix` depuis `prix-enrobe-m2`, «&nbsp;revêtement carrossable&nbsp;» (306 imp) vers
  `revetement-allee-carrossable` depuis le guide allée.

### La CI avait raison contre ma chaîne

`build-sitemap --check` a échoué en CI sur `a2c63ce` alors que tout passait en local&nbsp;: les
nouvelles règles du pied de page sont inlinées dans le bloc critique, le rebuild a réécrit
95 pages, et `content_dates()` datait d'aujourd'hui **tout fichier listé par `git diff`**, sans
le filtre `meaningful()` que la passe historique applique. Sur un dépôt propre, la CI calculait
la vraie date (9 octobre). Corrigé&nbsp;: l'arbre de travail est comparé à HEAD hors bloc critique,
comme l'historique. Une page dont seul le CSS inliné change ne change pas de date.

### Ce que le site ne peut pas faire seul (page d'actions)

Demander l'indexation (18 URL, dans l'ordre)&nbsp;; obtenir des avis Google (lien direct et SMS
prêts)&nbsp;; révoquer les clés collées en chat&nbsp;; écrire à SMA (courriel prêt&nbsp;: code postal
13107 → 13109, enrochements > 1,50 m)&nbsp;; choisir la mesure d'audience (décision&nbsp;: Plausible,
exempt CNIL, sans bandeau)&nbsp;; renommer une vidéo&nbsp;; confirmer la durée de conservation des
courriels&nbsp;; acter que GitHub Pages seul laisse six lignes d'en-têtes HTTP rouges.

### Pièges

Un filtre PowerShell sur la ligne de commande tue le shell qui le lance&nbsp;; `python -I` ignore
les paquets utilisateur&nbsp;; une capture pleine page à DPR 3 semble répéter le contenu&nbsp;; les
descriptions `seo-qa` sont limitées à 160 caractères échappés, pas 165&nbsp;; une classe d'icône
définie en CSS ne garantit pas le glyphe dans la police sous-ensemble (vérifié dans la `cmap`
de `fa-solid-subset.woff2` avant d'utiliser `fa-mountain`).

## 40e passe — audit complet à froid, maillage hub → villes, dates des hubs (2026-11-26)

Demande&nbsp;: «&nbsp;full audit to improve SEO&nbsp;». Tout est mesuré sur le site servi et sur
le dépôt. Rien n'est commité.

### Sain, mesuré

| Contrôle | Résultat |
|---|---|
| `seo-qa --strict`, 6 générateurs `--check` | 187 pages, 0 erreur, 0 avertissement ; tous à 0 |
| Production ↔ HEAD | 184/184 en 200, **0 écart** une fois les fins de ligne normalisées ; http→https et www→apex en 301 |
| Lighthouse local, accueil mobile ×3 | perf 0,98-0,99 ; a11y, bonnes pratiques, SEO 1,00 ; TBT 76-120 ms ; LCP 1,9-2,1 s ; CLS 0 |
| Pages villes (shingles de 6 mots, nom de ville neutralisé) | médiane 60-75 % de texte propre à la page ; au plus 20 % de recouvrement entre deux pages d'une même famille. Pas de profil « doorway » |

### Corrigé

1. **Les hubs ne liaient pas leurs pages villes.** Les 4 hubs de l'ancien gabarit&nbsp;: terrassement
   1/19, démolition 2/9, VRD 0/8, aménagement extérieur 0/7 ; trois hubs récents en oubliaient 5.
   45 pages villes n'étaient atteintes que par `zones-intervention.html`. Section «&nbsp;… par
   commune&nbsp;» ajoutée, même balisage que «&nbsp;Où nous intervenons&nbsp;» d'`enrobe.html` ; le nom
   de chaque ville vient de l'`areaServed` de la page cible. Vérifié au rendu en Pixel 5 et 1366 px,
   sans débordement.
2. **Le hub terrassement n'était régional qu'à moitié.** La 39e passe a changé titre et H1, mais
   2 H2, 2 H3, l'`aria-label` de la section et deux `<mark>` visaient encore «&nbsp;à
   Aix-en-Provence&nbsp;». Repris ; le JSON-LD FAQ est régénéré par `build-faq-schema`.
3. **«&nbsp;Dernière mise à jour : Mars 2026&nbsp;»** était affiché sur 5 hubs dont le `lastmod`
   disait octobre. `build-dates.py` synchronise désormais ce bandeau. La regex est ancrée sur
   `fa-calendar-check` : la date de la politique de confidentialité, choisie à la main, reste
   hors champ.
4. **Le Lighthouse hebdomadaire criait au loup** : 3 échecs sur 5 lundis sans aucun changement
   du site (TBT 428 puis 1 092 ms). La trace donne 1,3 s de Style & Layout simulé contre 31 ms de
   script : c'est le CPU partagé du runner. Le contrôle porte maintenant sur la médiane de
   3 mesures, et tous les gabarits sont mesurés même si l'un échoue. Prouvé : 2 mesures lentes
   sur 3 → FAIL, 1 sur 3 → OK.

### Ouvert — décisions du propriétaire

- **Accueil contre page d'Aix.** L'accueil est titré «&nbsp;Terrassement Aix-en-Provence (13)&nbsp;»
  et porte 4 H2 sur Aix ; `terrassement-aix-en-provence.html` vise le même terme. Avant de
  trancher, ouvrir dans GSC la requête «&nbsp;terrassement aix en provence&nbsp;» → onglet Pages.
  Même question pour `demolition.html` («&nbsp;Démolition Aix-en-Provence&nbsp;») face à
  `demolition-maison-aix-en-provence.html`.
- **Passage à 2027.** 47 titres, 45 descriptions et 46 H1 contiennent 2026, ainsi que deux URL.
  GitHub Pages ne fait pas de 301 : garder les URL et changer titres et H1, mi-décembre. Le corps
  compte 802 mentions, dont 385 «&nbsp;en 2026&nbsp;» ; les dates réglementaires ne bougent pas.
  Revalider la grille de prix avant.
- **E-E-A-T.** Il n'y a pas de page «&nbsp;Qui sommes-nous&nbsp;», et les 59 articles sont signés
  par l'Organization. Aucune photo n'est réelle (toutes générées, légendées honnêtement), et
  l'`image` du LocalBusiness est l'image générée d'une équipe. Les 3 témoignages de l'accueil
  (Jean-Marc D., Sophie L., Michel R.) n'ont jamais été comparés aux 3 avis Google. «&nbsp;15
  ans&nbsp;» figure sur 124 pages et «&nbsp;200 chantiers&nbsp;» sur 44 : à formuler comme
  l'expérience de l'équipe si la société est plus récente.
- `tarifs-terrassement-2026.html`, la référence de prix, ne reçoit que 6 liens éditoriaux.
- Style de l'ancien gabarit : jusqu'à 10,7 `<strong>` pour 100 mots (médiane des guides 2,4),
  `<mark>` encore sur 4 hubs, 122 H1 écrits en capitales dans le source.

### Pièges

- `git diff --quiet --ignore-cr-at-eol` compare les empreintes et ignore l'option : utiliser
  `--exit-code >/dev/null`. `git status` marque M des fichiers qui ne diffèrent que par les fins
  de ligne ; `git diff --name-only` donne la vraie liste.
- `[^<]*` avale le saut de ligne qui précède `</div>` : écrire `[^<\r\n]*`.

## 41e passe — 2027, trois guides, page « Qui sommes-nous », faux avis retirés, Search Console relue (2026-11-26)

Demande : « improve all SEO, add some blog pages, do update for search console, create MCP,
use browser extension ». Décisions du propriétaire, prises en début de passe : pousser en
production, « 15 ans » = expérience de l'équipe (la société date du 4 décembre 2025), passer
à 2027 tout de suite, créer les fiches d'annuaires dans le navigateur.

### Search Console, 3 mois au 24 novembre (navigateur, compte stp13109 en accès total)

6,1 k clics, 480 k impressions, CTR 1,3 %, position 8,6 — contre ~151 k impressions / 28 j en
octobre. Ce que les données ont décidé :

- **L'accueil possède « Aix ».** Requêtes contenant « aix » : accueil 415 impressions, position
  7,6 ; `terrassement-aix-en-provence.html` 43 impressions, position 24 ; hub 87, position 34,7.
  Le titre de l'accueil n'est donc pas touché.
- **Le plus gros gisement est une page de deuxième page** : `blog/mur-soutenement-guide.html`,
  6 213 impressions, position 13,7. Le hub `mur-soutenement.html` n'apparaît pas sur ces requêtes.
- Grappes en position 10-25 : goudronnage/goudron/bitume (~2 500 imp), « devis + service »
  (~3 000), tout-à-l'égout (~1 300), location d'engins Marseille (1 837 imp, position 23 —
  face aux loueurs nationaux, non traité).
- Les requêtes datées pèsent : « cerfa permis de démolir 2026 » 420 impressions, position 6,8.

### Fait

1. **Passage à 2027** par `scripts/bump-year.py` (nouveau, réutilisable : `2027 2028` l'an
   prochain). 1 379 libellés de fraîcheur ; laissés : URL (`-2026.html`, pas de 301 possible sur
   GitHub Pages), dates ISO et écrites, copyright, prépositions réglementaires (« depuis »,
   « au 1er janvier »…), pages légales. 42 cartes Open Graph portaient « 2026 » dans l'image :
   bandeau redessiné (Chrome + polices du site, calibré au pixel sur une carte existante).
   Piège : sans garde de mot entier, « Tractopel**le** », « Liné**aire** », « Per**du** »
   passaient pour les prépositions « le », « RE », « du ».
2. **Faux témoignages retirés.** Jean-Marc D., Sophie L. et Michel R. (accueil) ne figuraient
   pas parmi les 8 avis Google réels. Remplacés par des cartes factuelles (initiale, type de
   chantier, mois, lien vers la fiche), sans copier le texte des avis. Compteur 3 → 8 avis.
3. **« Depuis 15 ans »** (188 occurrences sur 65 pages) présentait l'âge de la société. Retiré
   des phrases ; les badges disent « plus de 15 ans d'expérience ».
4. **Horaires** : `contact.html` (JSON-LD et deux blocs) et un bloc de l'accueil disaient 7h–19h ;
   alignés sur la fiche (8h–19h30, samedi 11h–19h30).
5. **Trois guides neufs**, sujets sans page ni impression (pas de cannibalisation) :
   `dessouchage-prix-souche`, `terrassement-extension-maison`, `poste-relevage-prix`. Prix
   repris de la grille ; les fourchettes hors grille sont marquées « indicatives » — **à valider
   par le propriétaire**. Illustrations en coupe dessinées en SVG (pas d'API d'image dans cette
   session), cartes OG, liens entrants depuis 3 guides voisins chacun + hub.
6. **`qui-sommes-nous.html`** (AboutPage) : identité légale, création, assurance SMA et
   activités garanties, avis, zone, méthode — uniquement des faits publiés ailleurs. Lien dans
   le pied de page des 188 pages. `FIXED` de `build-sitemap` et `build-llms-txt` mis à jour.
7. 58 guides reçoivent un lien éditorial vers la grille de tarifs ; `<mark>` retiré partout ;
   double échappement `&amp;amp;` corrigé dans le plan du site.
8. **Serveur MCP Search Console** : `d:\Projets\seo-tools\gsc-mcp\` (hors dépôt), déclaré dans
   `.mcp.json` (ignoré par git). Outils : opportunities, query_pages, page_queries,
   compare_periods, search_analytics, inspect_url, list/submit_sitemap. Authentification par
   les identifiants ADC du propriétaire (voir son README) ; aucune API ne permet de
   « Demander une indexation ».

### Piège : une page neuve non suivie par git prend la date du dernier commit

`content_dates()` ne voit que `git diff HEAD` : un fichier non suivi tombe dans `pending` et
reçoit la date du dernier commit (19 octobre). En CI, après commit, la date devient celle du
jour : `--check` aurait échoué. Remède : `git add -N` sur les nouvelles pages avant la chaîne.

### Ouvert — au propriétaire

- **Attestation d'assurance 2027** à publier en janvier (l'actuelle couvre 2026).
- Étude G2 : 1 500-3 500 € sur la plupart des pages, mais 1 200-2 500, 1 800-4 500 et
  2 500-3 500 € ailleurs — vérifier s'il s'agit de périmètres différents.
- « Exemple de chantier réel » (soutènement à Cabriès, raccordement à Simiane) : à confirmer
  ou retirer, comme les témoignages.
- Les 8 avis Google sont réels et récents : continuer à en demander, c'est le premier levier
  du pack local.

## 42e passe — prix revérifiés sur le marché régional, GEO, trois guides, faux chantiers retirés (2026-11-26)

Demande : « check all price on our region, update all pages, other guides perfect for SEO and LLM,
improve AI geo optimisation, fix all », plus une PR de specs dans le dépôt ERP.

### Prix : la grille corrigée (sources datées 2025-2026 + tarifs officiels)

| Poste | Avant | Après | Pourquoi |
|---|---|---|---|
| Évacuation déblais inertes < 10 km | 8-12 €/m³ | **25-35 €/m³** (30-45 / 40-60 au-delà) | l'ancien prix était la seule redevance de décharge ; le prix est désormais tout compris |
| Raccordement Enedis < 30 m | 1 200-2 500 € | **2 200-3 500 €** | barème V8 du 28/10/2026 : 1 903,68 € TTC après réfaction, hors travaux privés |
| Eau potable, nouveau branchement | 800-3 000 € | **2 000-4 500 €** | tarif Eau de Marseille Métropole du 1/7/2026 : 2 490,83 € TTC |
| Tout-à-l'égout, budget complet | 3 000-10 000 € | **6 000-16 000 €** | partie privée 3 000-9 000 + branchement public + PFAC 30 €/m² |
| Viabilisation complète | 2 000-8 000 € | **7 000-18 000 € hors PFAC** | somme des postes ci-dessus |
| Enrobé noir / coloré | 25-45 / 35-65 | **30-55 / 45-75 €/m²** | bitume en hausse (INSEE) |
| Pavés béton | 15-25 / 30-50 | **50-90 / 60-110 €/m² posés** | l'ancien prix était la fourniture seule |
| Dalle béton, vide sanitaire | 40-90, 70-130 | **55-110, 90-150 €/m²** | |
| Mur de soutènement | 100-400 | **150-450 €/m²** | |
| Débroussaillement OLD | 2-6 €/m² | **0,80-2,50 €/m²** | très au-dessus de toutes les sources |
| Étude G2 | quatre fourchettes | **AVP 1 200-2 500 ; AVP+PRO 1 800-3 500 €** | une seule série partout |
| Poste de relevage, micropieux, souches | — | 3 500-7 000 € ; 1 000-2 000 €/u ; par diamètre | |

La grille (`tarifs-terrassement-2026.html`) passe à 81 lignes, base TTC, datée « novembre 2026 ».
~80 guides et pages villes repris, **exemples chiffrés recalculés** (pas seulement les fourchettes).
Décisions prises et relevés de sources : feuille `prices/new_prices.md` de la session.

### GEO (moteurs de réponse)

- `scripts/build-price-data.py` (nouveau, en CI) : **`tarifs.json`** + un `OfferCatalog` JSON-LD de
  81 offres (min, max, unité, TVA) sur la page tarifs, dérivés de la grille HTML — une seule source.
- `llms.txt` : faits clés (création, avis, assurance lus sur les pages) et les 81 prix de référence ;
  l'année vient du site, plus « 2026 » en dur. **`llms-full.txt`** (nouveau) : la réponse de tête et
  la FAQ de chaque guide.
- `foundingDate` dans le LocalBusiness ; `robots.txt` accueille Claude-SearchBot, Perplexity-User,
  MistralAI-User, DuckAssistBot.
- Les guides neufs suivent le format « réponse d'abord » : fourchette et facteurs dans le premier
  paragraphe, tableau « l'essentiel », H2 en questions, exemple à l'arithmétique visible.

### Autres

- **45 sections « Exemple de chantier réel » retirées** (~8 000 mots) : chantiers inventés, dont un mur
  de 2,40 m « sous décennale » alors que le contrat limite le soutènement à 1,50 m.
- Trois guides : `devis-terrassement-guide`, `prix-demolition-mur`, `cour-enrobe-prix`.
- `scripts/check-attestation.py` + workflow hebdomadaire : échec 30 jours avant la fin de
  l'attestation publiée (31/12/2026).
- Prix des `Offer` JSON-LD alignés (18), bicouche et pavés des pages villes.
- Specs ERP : https://github.com/Bros-AI/ERP-chantier/pull/1 (connecteur Search Console + MCP, file
  d'indexation, grille de prix unique, avis, portfolio réel, conformité, annuaires, attribution).

### Search Console (26/11) : 141 pages indexées, 48 non indexées

33 « détectées, non indexées » (surtout des guides de prix, 4 hubs, la grille), 7 « explorées, non
indexées » (pages de niche d'Aix). Une URL fantôme, `blog/fosse-egout.html` (404), reçoit 30
impressions en position 2 : jamais existé dans le dépôt, à surveiller.

### À confirmer par le propriétaire

- Tarifs officiels (Enedis V8, Eau de Marseille Métropole, PFAC) repris des relevés de la session :
  à vérifier sur les documents sources avant de les citer à un client.
- Opérateur d'eau et SPANC à Simiane/Pays d'Aix : tarifs non publiés, pages rédigées « à vérifier ».
- Aide Agence de l'eau : « 3 000 » et « 3 600 € » coexistent dans `normes-assainissement-2026`.
- Micropieux : le prix à l'unité divise par trois les anciens totaux publiés.

### Pièges

- Un heredoc bash avale les `\` : `\b` est devenu un caractère de contrôle dans une regex (détecté
  en comptant les caractères < 32). Écrire les scripts avec l'outil de fichier.
- Remplacer une fourchette par son nombre seul est faux une fois sur deux (25-45 € vaut pour
  l'enrobé, le sable, une tranchée, une bordure) : le moteur de remplacement exige que le dernier mot-clé
  avant le prix soit celui du poste.

## 43e passe — date de création alignée sur le registre, annuaires via le navigateur (2026-11-26)

Demande : « use the browser extension to full fill SEO ». Bing et Google déjà faits par le propriétaire.

### Date de création : le registre fait foi

L'Annuaire des Entreprises (data.gouv, SIREN 994 240 588) donne une **création le 18/11/2025** et une
immatriculation au RNE le 04/12/2025. Le site publiait le 4 décembre comme date de création.

- `foundingDate` : `2025-12-04` → `2025-11-18` dans le LocalBusiness des 191 pages.
- `qui-sommes-nous.html`, `mentions-legales.html`, `build-llms-txt.py` : « créée le 18 novembre 2025,
  immatriculée au RNE le 4 décembre 2025 ». `llms.txt` et `llms-full.txt` régénérés.
- Aucune page redatée : elles l'étaient déjà au 26/11 par les passes 41-42.

### Annuaires (NAP du kit `seo-tools/annuaires-kit.md`)

| Annuaire | État |
|---|---|
| Google Business Profile, Bing Places | faits par le propriétaire (GBP géré depuis un autre compte) |
| Cylex, Justacoté, 118712 | fiches existantes |
| Yelp | aucune fiche ; création commencée, bloquée sur biz.yelp.fr (autorisation du domaine) |
| Houzz, Apple Business Connect | à faire ; Apple exige la connexion du propriétaire avec son identifiant Apple |

### À corriger par le propriétaire (hors site)

- **Numéro de TVA** : le registre affiche « pas de n° de TVA valide » alors que le site publie
  FR03994240588. Vérifier auprès du SIE ; tant que ce n'est pas réglé, la mention peut être contestée.
- **Justacoté** : catégorie « Constructeur » ; demander « Terrassement » ou « Travaux publics ».
- L'aperçu IA de Google reprend encore « depuis 15 ans » (cache ancien) : se résorbera au recrawl.

## 44e passe — revue complète : dates sur toutes les pages, trois hubs, deux guides (2026-11-26)

Demande : « full check website, SEO, LLM optimisation, add guides, new pages, find issues and fix,
be sure all pages are well date optimised for crawler ».

### Dates : 124 pages n'en portaient aucune

Les guides avaient `dateModified` et une ligne « Mis à jour le » ; les pages de service et de ville
(124 sur 191) n'avaient ni l'un ni l'autre : seul le sitemap disait quand leurs prix avaient été revus.

- `scripts/build-dates.py` pose désormais, sur toute page qui n'en a pas, un nœud JSON-LD `WebPage`
  (`datePublished` = commit d'ajout, `dateModified` = dernier changement de contenu, `about` → le
  `Service`) ou complète le nœud `#webpage` existant, et une ligne visible
  `<p class="page-updated">Page mise à jour le <time datetime>…</time></p>` avant `</main>`.
  Idempotent ; la date suit ensuite la même règle git que le sitemap.
- `seo-qa.py` : deux règles nouvelles (date machine, date visible) — une page neuve ne peut plus
  partir sans.

### Affirmations non étayées

- « Pro Certifié » dans 27 titres et « Certifié & Assuré » au pied des 191 pages : aucune
  certification n'est documentée. Titres → « Décennale » ; badge → « Devis gratuit sous 24 h ».
  **Si l'entreprise détient une qualification (Qualibat, etc.), la remettre avec son numéro.**

### Prix

- Bicouche (10-20, 15-25 → **15-30 €/m²**) et enrobé à froid (15-25 → **25-40 €/m²**) alignés sur la
  grille dans 7 pages enrobé/goudronnage.
- Grille : deux lignes drainage (drain périphérique neuf 40-80 €/ml, existant 150-300 €/ml), déjà
  publiées dans le guide et les pages villes → 83 lignes, `tarifs.json` et `llms.txt` suivent.
- `hasOfferCatalog` des hubs enrobé, goudronnage, enrochement, fondations, mur de soutènement et
  terrassement piscine : ils déclaraient tous « terrassement maison / piscine / nivellement ».
  Remplacé par les lignes de la grille qui les concernent (min, max, unité, TVA).

### Pages nouvelles

- Trois hubs pour des familles de pages villes qui n'avaient pas de parent :
  `viabilisation-terrain.html`, `raccordement-tout-egout.html`, `drainage-terrain.html`. Orientés
  service (ce que nous faisons, ce que font les concessionnaires, devis), ils renvoient aux guides
  pour le détail des prix. Liés depuis le pied de toutes les pages, le hub VRD, l'accueil, le plan
  du site et les neuf pages villes concernées.
- Deux guides : `blog/bateau-trottoir-prix.html` (permission de voirie, cerfa 14023*01) et
  `blog/etude-filiere-assainissement-prix.html` (étude de sol ANC, SPANC).
- Sources officielles vérifiées le 26/11 (service-public.**gouv**.fr : F447, R17000).

### À confirmer par le propriétaire

- Prix du bateau de trottoir et de l'étude de filière : ordres de grandeur de sources publiques,
  présentés comme tels ; à ajuster sur vos devis réels.
- FAQ du hub VRD : « raccordement obligatoire si réseau à moins de 10 m » — formulation douteuse,
  non touchée.

### Pièges

- Encore un heredoc bash qui avale les `\` (regex de `build-dates.py`) : script restauré puis édité
  avec l'outil de fichier.
- `integrate.py` échappe le `&nbsp;` du H1 en `&amp;nbsp;` dans `blog.html` et le plan du site : à
  corriger après chaque intégration.

## 45e passe (27/11/2026) : plan d'action Search Console

Point de départ (Search Console, 25/08-24/11) : 6 100 clics, 480 000 impressions, CTR 1,3 %, position 8,6.
Le trafic vient des guides de prix ; les pages qui vendent sont au-delà de la 14e place.

### Fait

- Titres avec prix et année sur les guides à forte impression qui n'en avaient pas : enrochement
  paysager, goudronnage d'allée, raccordement tout-à-l'égout ; « + simulateur » sur prix enrobé.
- `blog/prix-enrobe-m2.html` : simulateur (surface, revêtement, préparation), calculé sur les
  fourchettes du guide (revêtement + 25-45 €/m² de préparation, -10 % au-delà de 150 m²).
- Bandeau de contact en tête des 67 guides (`.cta-local-top` : devis, téléphone, WhatsApp, lien vers
  la page service) et encadré de bas d'article sur les 46 guides qui n'en avaient pas.
- Cinq pages service : `allee-carrossable.html`, `assainissement-non-collectif.html`,
  `raccordement-tout-egout-copropriete.html`, `vrd-lotissement.html`,
  `genie-civil-borne-recharge-irve.html`. Prix tirés de la grille uniquement.
- Menu : entrée « Services » (enrochement, mur de soutènement, enrobé, allée carrossable,
  tout-à-l'égout, location avec chauffeur), en survol sur ordinateur, à plat sur mobile.
- Fondations : STP réalise le terrassement et les fouilles, pas le béton. Hub, six pages villes,
  guide de prix et page Terrassement Marseille reformulés ; catalogue d'offres du hub remplacé par
  les lignes de terrassement. Le guide garde son titre (il est 6e sur « prix fondations maison »).
- « 15 ans d'expérience » : attribué partout à l'équipe (la société date de novembre 2025).
  « Parc machines complet » → « parc matériel adapté ».
- `location-materiel.html` : H1 aligné sur le titre (location d'engins avec chauffeur).

### Non fait, et pourquoi

- Regrouper les pages villes : GitHub Pages ne sait pas faire de redirection 301. Supprimer des
  pages perdrait leurs positions sans report. Les pages restent, les guides pointent désormais vers
  Marseille, Aix et Aubagne en priorité.
- URL en double : les variantes sans `.html` répondent 200 avec une balise canonique vers la bonne
  URL ; `www` redirige en 301 ; les URL mal écrites (« alllee », « prix-prix- ») répondent 404 et
  sortiront de l'index seules. Rien à corriger côté site.
- Photos de chantiers et avis Google sur les pages : il faut les fichiers du propriétaire.

### À confirmer par le propriétaire

- « Plus de 200 chantiers réussis » (une trentaine de pages) : même risque que « 15 ans » pour une
  société créée en novembre 2025. Non touché.
- VRD de lotissement : la page annonce « de la division en deux lots au petit lotissement ».
- Liens entrants : plan et messages dans `d:\Projets\seo-tools\liens-plan.md` (68 liens, 16 sites,
  presque tous des annuaires).

### Pièges

- Troisième heredoc bash qui avale les `\` : des renvois de groupe sont devenus des caractères
  de contrôle dans 28 pages. Réparé (`check.py` compare l'équilibre des balises avec HEAD).
  Les scripts à regex s'écrivent avec l'outil de fichier, jamais en heredoc.

## 46e passe (27/11/2026) : points laissés en suspens, tranchés

- « Plus de 200 chantiers » retiré de 44 pages (société créée en novembre 2025) : remplacé par un
  renvoi aux réalisations.
- Pages fondations : les étapes de béton (béton de propreté, ferraillage, coulage) portent la mention
  « par votre maçon » ; cartes de prestations de Marseille, Gardanne et Vitrolles ramenées au
  terrassement.
- VRD de lotissement : périmètre « de la division en deux lots au petit lotissement » conservé.
- Points de droit vérifiés le 27/11 : majorité de l'article 24 pour les travaux obligatoires
  (service-public.gouv.fr F2137, justice.fr), câbles enterrés à 0,50 m et 0,85 m sous voies
  (NF C 15-100 § 529.5, fiche Prysmian), qualification IRVE au-delà de 3,7 kW, rubrique 2.1.5.0
  (déclaration au-delà de 1 ha), délais ANC d'un an après vente et de quatre ans. Rien à corriger.

## 47e passe (27/11/2026) : spécification et audit IA / SEO

Référence : `SPECS-SEO-IA.md` (ce que disent Google et les études de citations, l'état du site, les
règles par type de page, ce qui dépend du propriétaire).

### Audit (205 pages)

- Pages villes : similarité maximale 0,22 entre deux pages d'une même famille, 17 % de phrases
  communes en médiane. Ce ne sont pas des pages satellites : aucune fusion nécessaire.
- 0 guide sur 67 n'avait de bloc de réponse en tête ; 61 ne citaient aucune source officielle.
- 108 titres au format « Ville (13) | Pro | … », sans prix.
- « Qui sommes-nous » : 1 lien entrant ; hubs mur de soutènement, enrochement, tout-à-l'égout : 6 à 10.
- 5 photos réutilisées sur 50 à 69 pages chacune : le point faible restant, à la main du propriétaire.

### Fait

- Bloc « En bref » en tête des 71 guides : les trois premières questions de la FAQ de la page et
  leur réponse courte (généré, donc toujours conforme au texte visible).
- Sources officielles sur 66 guides, par famille (Service-Public, Géorisques, portail ANC, guichet
  DT-DICT) ; toutes les URL vérifiées en 200 le 27/11.
- Signature des guides liée à « Qui sommes-nous ».
- 81 titres de pages villes réécrits (42 avec un prix, vérifié présent sur la page) et 9 titres de
  pages service ; « 200+ Chantiers » retiré du titre des réalisations.
- Lien de chaque page ville vers sa page service et vers la grille de prix.
- Quatre guides tirés des requêtes Search Console sans page dédiée : décaissement de terrain
  (324 impressions, position 17), mise aux normes d'assainissement (437, 18), enrobé beige (449, 14),
  location de dumper (383, 19).

### Pièges

- `seo-qa` mesure la largeur du titre en pixels : 64 caractères peuvent dépasser 580 px.
- Une apostrophe écrite `&#39;` dans `<title>` compte pour cinq caractères.

## 48e passe (27/11/2026) : signature, anciennes pages, annuaires IA

- Guides signés Sophie Perrimond (auteur `Person` dans le JSON-LD, signature visible, section
  « Qui signe ces pages ») ; mentions légales : représentante légale et directrice de la publication.
- Bloc « En bref » sous l'en-tête de 125 pages villes et service, tiré de leur FAQ.
- « Désamiantage certifié SS4 » et « entreprise certifiée » reformulés (8 pages) ; enrobé drainant
  aligné sur la grille (50-75 €/m²).
- Search Console : 141 pages indexées, 48 non indexées (33 détectées, 7 explorées) ; quota de
  demandes d'indexation épuisé le 27/11.
- Aucun assistant IA ne propose de formulaire de soumission : voir `SPECS-SEO-IA.md`, section 8.
- Bloqué : Gemini (site non autorisé dans l'extension Chrome) ; Bing Webmaster Tools et Apple
  Business demandent une connexion.

## 49e passe (27/11/2026) : illustrations par service

- Huit illustrations générées avec Gemini, une par service, en remplacement des photos génériques
  réutilisées sur 46 pages villes (enrobé, goudronnage, piscine, enrochement, mur de soutènement,
  drainage, viabilisation, location, décaissement). Fichiers nommés par leur sujet
  (`pose-enrobe-allee-maison-provence.webp`, …), en 1280, 800 et 400 px.
- Mentions légales : ces images sont des illustrations, en partie générées par IA, et ne montrent
  pas des chantiers de l'entreprise. Elles ne sont pas utilisées sur la page Réalisations.

## 50e passe (27/11/2026) : lecture et contact

- Les 14 pages service bâties sur le gabarit « hub » n'avaient aucun style d'article ni de tableau
  (les règles vivaient dans un bloc `<style>` propre à chaque guide). Règles déplacées dans
  `styles.css`, améliorées (colonne de 780 px, titres aérés, tableaux lisibles, listes numérotées),
  et retirées des 62 guides qui les dupliquaient.
- Sommaire statique en tête de 78 pages longues, avec ancres sur les titres.
- `js/engage.js` : bouton « Contact » qui ouvre un menu (devis, WhatsApp, téléphone, prix) sur
  ordinateur ; troisième bouton « Devis » dans la barre mobile ; carte discrète « Gardez cette page »
  sur mobile (jamais un plein écran) ; barre de progression de lecture.
- Fenêtre de sortie sur ordinateur : rappel du raccourci des favoris.
- Accueil : cartes problème / solution plus lisibles, un bouton d'action dessous.
- Hub enrobé : prix alignés sur la grille (30-55 et 35-60 €/m²).

## 51e passe (27/11/2026) : revue complète

Audit de 206 pages (script `audit51.py`) : liens internes et ancres, identifiants en double, images
et `srcset`, JSON-LD, balises d'en-tête, plan de site, fichiers machine, 60 liens externes.

- Rien de cassé : 0 lien interne mort, 0 image manquante, 0 JSON-LD invalide, plan de site et
  dates cohérents, `llms.txt` et flux valides.
- Corrigé : titres sociaux différents du titre (82 balises), 2 titres d'article, 10 tableaux
  d'anciens guides encore stylés en ligne, contraste du « Sommaire », liens du bandeau soulignés,
  libellé du lien e-mail.
- Lighthouse en production (mobile) : performance 92 à 99, SEO 100, bonnes pratiques 100,
  accessibilité 93 à 100 avant correctifs. LCP 2,0 à 2,3 s, CLS inférieur à 0,01.
- Faux positifs : « canonical » sur `/index.html` (l'URL testée n'est pas la canonique), Wikipédia
  en 429 (limite de débit du contrôle).
- Lighthouse 13 ne s'installe pas (dépendance npm introuvable) : utiliser `lighthouse@12.2.1`.

## 52e passe — revue d'experts du 28/11/2026 : ce qui était vrai, ce qui ne l'était pas

Une revue externe (SEO local et moteurs de réponse) a été vérifiée point par point contre le
dépôt et le site en ligne avant de toucher quoi que ce soit.

### Corrigé

- **Compteurs de la page d'accueil.** Le HTML porte bien « 100% » et « 15+ », mais le script
  recomptait depuis zéro dès que le bloc était visible : un robot qui exécute le JavaScript sans
  jamais défiler capturait l'animation en route (« 6% assuré », « 0+ années »). L'animation ne
  démarre plus qu'après un vrai geste (défilement, toucher, clavier) et jamais avec
  `prefers-reduced-motion`. Vérifié dans un navigateur : sans défilement, les quatre chiffres
  restent ceux du HTML.
- **Défaut trouvé par ce test, antérieur à la revue :** en fin d'animation, « 5,0 » devenait
  « 50 » et « 24h » devenait « 24 ». Seuls les entiers simples (« 100% », « 15+ ») s'animent, et
  l'animation finit toujours sur le texte d'origine.
- **« 15 ans d'expérience ».** La société date de 2025 ; les quinze ans sont ceux de l'équipe
  (règle § 3.1 de `SPECS-SEO-IA.md`). Le bandeau de confiance de 10 pages et l'étiquette du
  compteur disent maintenant « de l'équipe ».
- **Calculateur de cubage et de foisonnement**, dans le guide qui explique la formule
  (`blog/comment-calculer-volume-terrassement.html`) plutôt que sur une page à part : volume en
  place, volume foisonné, voyages de camion, budget indicatif. Les coefficients sont ceux du
  tableau de la page ; les prix sont lus dans `tarifs.json` (`js/cubage.js`), donc jamais
  recopiés. Sans JavaScript, la formule reste lisible.

### Déjà en place, rien à faire

`llms.txt` et `llms-full.txt` ; `robots.txt` ouvert nommément aux robots des moteurs de
réponse ; JSON-LD `HomeAndConstructionBusiness` avec `legalName`, `taxID`, adresse,
`areaServed`, `sameAs`, `hasOfferCatalog` ; date de création (18/11/2025) et « équipe de plus de
15 ans d'expérience » sur « Qui sommes-nous » ; adresse de Simiane-Collongue dans le pied de
page de toutes les pages.

### Constats de la revue qui ne se vérifient pas

- « 8 avis sur une page, 3 sur une autre » : les 15 occurrences du dépôt et les pages en ligne
  disent 8 (`data-review-count`, lu aussi par `build-llms-txt.py`).
- « Création : 4 décembre 2025 » : la page dit création le 18 novembre 2025, immatriculation au
  RNE le 4 décembre.

### Non fait, et pourquoi

- **URL `tarifs-terrassement-2026.html`.** Pas de redirection 301 sur GitHub Pages (noté au
  passage à 2027) : renommer ferait perdre les liens des sites qui citent la grille. À refaire le jour où
  l'hébergement sait rediriger.
- **Titre de l'accueil sur Aix-en-Provence.** La cohérence nom-adresse-téléphone porte sur
  l'adresse, qui est partout celle de Simiane-Collongue ; le titre vise la requête principale.
- **Adresse e-mail sur le domaine.** Décision du propriétaire : il faut d'abord créer la boîte.
- **`aggregateRating`.** Règle conservée : pas de note agrégée dans le balisage.
- **Pages d'affiliation, annuaire de partenaires, réseau de confrères par région.** Contenu
  propriétaire et décision commerciale ; le réseau par département produirait des pages hors
  zone, que la règle § 1.3 écarte.

## 53e passe (29/11/2026) : suite de la revue d'experts — guides de démarches et de chantier

La même revue proposait un « hub » de guides (trois guides piliers, trois tutoriels), une page
« notre matériel », le format « question en H2, chiffre dans la première phrase, tableau » sur
les pages service, et un JSON-LD complété (`areaServed`, `sameAs`, catalogue d'offres sur la
page des prix). Chaque proposition a d'abord été comparée aux 71 guides existants.

### Ce qui existait déjà

| Proposition de la revue | Page existante | Suite donnée |
|---|---|---|
| Hub de guides | `blog.html` (groupes Prix, Techniques, Réglementation) | Cartes ajoutées, pas de nouveau répertoire |
| Les étapes d'un chantier | `blog/terrassement-maison-individuelle-guide.html` (sept étapes) | Enrichi : section « Avant de commencer : autorisations et déclarations » |
| Géotextile et drainage derrière un mur | `blog/mur-soutenement-guide.html` (coupe type), `blog/drainage-terrain-guide.html` | Enrichi : ordre de pose en huit étapes et tableau « élément, rôle, erreur » |
| Débroussaillement | `blog/debroussaillement-obligatoire-paca.html` | Lié depuis le nouveau guide des autorisations |
| SPANC | `blog/normes-assainissement-2026.html` | Lié depuis le guide des pentes |
| Enrochement, mur de soutènement | `blog/enrochement-pierres-mise-en-oeuvre.html`, `blog/mur-soutenement-guide.html` | Rien à créer |
| `sameAs`, catalogue d'offres de la page des prix | Présents (`#grille`, 83 offres, rattaché à l'entreprise par `provider`) | Rien à faire |

### Quatre guides neufs (sujets sans page)

- `blog/autorisation-terrassement-declaration-prealable.html` : déclaration préalable ou permis
  d'aménager (2 m, 100 m², 2 ha), plan local d'urbanisme, PPRI, secteur protégé, formulaires et
  délais, DT-DICT.
- `blog/securite-tranchee-blindage-talus.html` : blindage au-delà de 1,30 m, berme de 40 cm,
  talus, eau et gel, avec une coupe dessinée en SVG dans la page.
- `blog/pente-canalisation-evacuation-calcul.html` : pentes par tronçon, formule, tableau de
  dénivelés, exemple, profil en long en SVG.
- `blog/preparer-acces-chantier-mini-pelle.html` : largeur de passage, sol, réseaux privés,
  camion, dépôt de la terre, liste de la veille.

Gabarit : celui de `prix-decaissement-terrain.html` (bandeau de contact, « En bref », sommaire,
un seul formulaire). Les prix cités sont lus dans `tarifs.json` au moment de la génération. Liens
entrants : `blog.html` (cartes et listes par service), plan du site, et deux à quatre guides
voisins chacun. Illustrations d'en-tête et cartes sociales : celles de guides proches, faute
d'outil d'image dans cette session — **à remplacer** (voir « Au propriétaire »).

### Pages service : question, chiffre, tableau

Les 19 pages service ont toutes une réponse chiffrée dans leur FAQ ; trois hubs n'avaient aucun
tableau (`terrassement.html`, `vrd-assainissement.html`, `demolition.html`). Nouveau générateur
`scripts/build-service-prices.py` : il pose avant la FAQ un H2 en forme de question, une phrase
qui donne le chiffre et un tableau, tous lus dans `tarifs.json` (le script ne contient aucun prix,
seulement le libellé des lignes ; un libellé introuvable l'arrête). `--check` ajouté à la CI.
Ordre : après `build-price-data`, avant `build-dates`.

### JSON-LD

- `areaServed` de l'entreprise sur `index.html` et `qui-sommes-nous.html` : le cercle de 50 km est
  conservé, complété par le département et par les communes qui ont leur page et sont nommées
  dans le texte visible de la page (19 sur l'accueil, 9 sur « Qui sommes-nous »).
- **Défaut trouvé en passant** : le sommaire `<details class="toc">` était lu comme une question
  « Sommaire » dans le `FAQPage` de 78 pages. `build-faq-schema.py` l'exclut ; les 78 blocs sont
  régénérés, et le `FAQPage` de « Qui sommes-nous », qui ne contenait que cette fausse question,
  est supprimé.
- `aggregateRating` : toujours absent.

### Non fait, et pourquoi

- **Page « notre matériel »** : le parc n'est pas connu du dépôt ; l'inventer serait une
  affirmation non prouvée (§ 3.1).
- **Répertoires `/guides/` et `/tutoriels/`** : tous les générateurs supposent `blog/`.
- **« DTU 12 »** : seule une version de 1964, annulée, a été retrouvée chez l'AFNOR ; le guide de
  sécurité s'appuie donc sur le Code du travail, pas sur ce document.
- **Angles de talus, pente des eaux pluviales, montant des amendes d'urbanisme** : aucun chiffre
  vérifiable sur une source officielle ; les pages donnent la règle et renvoient à l'étude de
  sol, au règlement local ou à Service-Public.
- Affiliation, annuaire de partenaires, pages hors zone, renommage de la page des prix, adresse
  e-mail : décisions du propriétaire, inchangées.

### Sources vérifiées le 29/11/2026

- Code de l'urbanisme, R. 421-18, R. 421-19 k, R. 421-20, R. 421-23 f :
  legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074075/LEGISCTA000006176112/
- Permis d'aménager, seuils et délais (3 mois, 4 mois en secteur protégé) :
  service-public.gouv.fr/particuliers/vosdroits/F17665 ; déclaration préalable (1 mois, 2 mois) :
  F17578 ; cerfa 16703 (R1995) et 16297 (R21378).
- DT-DICT, déclarants, délais 9/15 et 7/9 jours, renouvellement à 3 mois :
  entreprendre.service-public.gouv.fr/vosdroits/F23491.
- Loi sur l'eau, rubrique 3.2.2.0 (400 m², 10 000 m²) : article R. 214-1 du code de
  l'environnement, legifrance.gouv.fr/codes/article_lc/LEGIARTI000048136763.
- Code du travail, R. 4534-22 à R. 4534-39 (1,30 m, deux tiers, 15 cm, 40 cm) :
  legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000018492077/.
- Pente de 3 cm par mètre et diamètre de 125 mm du branchement : règlement du service de
  l'assainissement des vingt communes du nord-ouest de la Métropole (10/10/2024), article 10,
  eauxdemarseille.fr.
- Pente de 1 cm par mètre et diamètre de 100 mm (NF DTU 60.11) : fiche pathologie A.08 de
  l'Agence Qualité Construction, lue par extrait de recherche seulement (le PDF répond 404).
- Pente de 2 à 4 % avant une fosse (NF DTU 64.1) : guides d'usager des filières agréées publiés
  sur assainissement-non-collectif.developpement-durable.gouv.fr, lus par extraits.
- Largeurs de mini-pelles : fiches d'un constructeur (0,68 à 0,99 m pour 1 t, 1,50 m pour 2,7 t).

### Au propriétaire

- **Liste du parc** (machines, tonnages, équipements) pour une page « notre matériel ».
- **Photos ou illustrations** pour les quatre guides neufs, qui réutilisent celles de guides
  voisins (l'en-tête et la carte sociale).
- **Règlements d'assainissement** de Marseille, d'Aix-en-Provence et d'Aubagne : le guide des
  pentes ne cite que celui des vingt communes du nord-ouest ; ajouter les autres s'ils diffèrent.
- **Pratique de l'entreprise** : le guide des autorisations écrit que STP dépose la DICT de ses
  chantiers et fournit les cotes et volumes du dossier de mairie ; à confirmer.
- Largeur des machines réellement utilisées, pour remplacer les ordres de grandeur du guide d'accès.

### Pièges

- Encore un heredoc qui avale les `\` (`'\r\n'` devenu un saut de ligne dans un script) : réparé
  avec l'outil de fichier. La règle du § 4 vaut pour toute chaîne à barre oblique, pas seulement
  pour les expressions régulières.
- `build-faq-schema --write` réécrit toutes les pages en LF : `git status` en liste 200, `git diff`
  n'en montre que celles dont le contenu change.

## 54e passe (29/11/2026) : défauts d'affichage de l'accueil, llms.txt au format de la proposition

Relevés par le propriétaire sur captures d'écran.

- **Pictogramme des cartes de service en haut à gauche de son carré** : `.fa-solid`, déclaré plus
  bas dans la feuille, remettait `display:inline-block` par-dessus le `display:flex` de
  `.card-icon`. Règle `i.card-icon` (plus précise) ajoutée. Vaut pour toutes les pages à cartes.
- **Bande grise sous la photo des cartes** : l'image garde son rapport 20/11 (`.u-x65`) dans une
  case de 220 px, plus haute qu'elle ; le dégradé de la case se voyait dans le vide. La case prend
  le rapport de l'image (`.card-img:has(> img.u-x65)`).
- **Bouton « Décrire mon terrain » à cheval sur l'encadré sombre** : `.problems-cta` remonte de
  20 px ; après un `.cta-box`, il descend de 28 px.
- Vérifié au navigateur (1280 px et 390 px) : pictogramme en `flex`, 0 px sous la photo, bouton
  28 px sous l'encadré, aucun débordement.

### llms.txt

Le fichier existait et était complet ; il suit maintenant la proposition llmstxt.org jusqu'au bout :

- section **« Où trouver la réponse »** : huit questions fréquentes, chacune avec la page qui y
  répond (prix, volume, autorisations, devis, identité et assurance, communes, lexique, contact) ;
- chaque ligne de prix est un lien `[prestation](guide) : fourchette` au lieu d'une URL nue ;
- les réseaux sociaux et le flux passent sous **« Optional »**, le titre que la proposition réserve
  à ce qu'un lecteur pressé peut sauter ;
- renvoi explicite à `llms-full.txt` et à `tarifs.json` en tête.

Le nom du fichier reste `llms.txt` (avec un s) : c'est celui que les assistants cherchent.

## 55e passe (29/11/2026) : pages ville — question, chiffre et tableau ; audit des prix saisis à la main

Audit de ce que `seo-qa.py` ne regarde pas (structure « réponse d'abord », pages minces ou
quasi identiques, pages orphelines, cohérence). Le site est sain sur l'essentiel : aucun titre ni
description en double, aucune page indexable orpheline, JSON-LD valide partout, aucune paire de
pages ville ne partage plus de 21 % de son texte.

### Fait

- **81 pages ville sur 103 n'avaient ni tableau ni titre en forme de question.**
  `build-service-prices.py` pose maintenant, avant la FAQ de 80 d'entre elles, une question qui
  nomme la commune (« Combien coûte un enrobé à Gardanne en 2027 ? »), une première phrase qui
  donne le chiffre et un tableau de trois ou quatre lignes, tous lus dans `tarifs.json`, par
  famille de page (21 familles). La phrase dit que le prix est celui du département, pas un prix
  propre à la commune. Les pages qui avaient déjà leur tableau ne sont pas touchées.
- Après la passe : 1 page ville sans tableau (au lieu de 81), similarité maximale entre deux pages
  ville 20 % (inchangée).

### Trouvé, NON corrigé : les prix saisis à la main dans les pages ville

`scripts/audit-city-prices.py` (nouveau, hors CI) : **99 pages ville sur 103 portent au moins une
fourchette de prix qui n'est aucune ligne de la grille**, environ 800 occurrences. Deux cas :

- un poste que la grille n'a pas (pelle de 15 t à la journée, budget d'un projet type) : pas une
  contradiction, mais un prix sans source au sens du § 3.1 ;
- le même poste que la grille, avec d'autres bornes (terrassement « 25 à 55 €/m³ » quand la
  grille dit 25 à 40 ; piscine 8 × 4 m « 1 800 à 5 000 € » quand la grille dit 2 500 à 5 000) :
  une contradiction d'une page à l'autre, et désormais dans la page, à côté du bloc généré.

Non corrigé dans cette passe parce que réécrire des prix sur 99 pages demande une règle validée
par le propriétaire : aligner sur la grille quand le poste y figure ; pour les autres, ajouter la
ligne à la grille ou retirer le chiffre ; recalculer les exemples chiffrés qui en dépendent.
À faire famille par famille, en commençant par `location-engins`, `terrassement-piscine` et
`enrobe` (les plus chargées).

### Restent, mineurs

- 6 pages service dont le premier paragraphe ne donne aucun chiffre (elles ont leur FAQ chiffrée).
- 25 guides sans aucun titre en forme de question.

## 56e passe (29/11/2026) : un seul prix par poste — toutes les pages alignées sur la grille

Demande du propriétaire : vérifier les prix 2026/2027, audit complet, tout corriger.

### Vérification de la grille

Deux sources, croisées ligne par ligne.

- **Les devis 2026 de l'entreprise** (83 devis, lus dans l'ERP, prix unitaires HT ramenés en TTC) :
  terrassement au m³, enrobé au m², bordures, décapage, dalle béton, pavés, enrochement et
  location avec chauffeur tombent dans les fourchettes de la grille.
- **Le marché** (guides de prix français 2026, niveau national : aucune donnée propre aux
  Bouches-du-Rhône n'a été trouvée) : 69 lignes sur 85 recoupées, aucune hors d'ordre de grandeur.

Changements de la grille :
- deux lignes ajoutées, appuyées sur des devis réels : « Mini-pelle 5 t, avec chauffeur »
  600 – 750 €/jour et « Pelle 15 à 20 t, avec chauffeur (godet ou brise-roche) » 900 – 1 300 €/jour ;
- phrase de TVA précisée : 10 % pour les travaux rattachés à un logement de plus de deux ans
  (accès, clôture, assainissement, drainage), 20 % pour le neuf, un terrain nu, les espaces verts.

Points laissés au propriétaire (non modifiés) :
- **évacuation des déblais** : la grille dit 25 – 35 et 30 – 45 €/m³, le marché le confirme, mais
  les devis 2026 de l'entreprise sont le plus souvent à 40 – 55 € HT/m³ ;
- nivellement simple 3 – 8 €/m² : les guides donnent 6 – 14 ; les devis de l'entreprise 2,5 – 7,5 HT ;
- enrochement : la grille chiffre au ml sans dire la hauteur, le marché et les devis chiffrent au m² ;
- eau potable (bas de fourchette haut), tractopelle nue (au-dessus des guides), poste de relevage
  (périmètre à préciser) ;
- `blog/prix-demolition-mur.html` raisonne en HT sur une ligne que la grille donne TTC.
- Barème Enedis : 1 903,68 € TTC confirmé (version 8, en vigueur depuis le 28/10/2026), par une
  source secondaire ; indexation possible en 2027.

### Pages

Avant : 1 317 fourchettes hors grille sur 132 pages service et ville, et des contradictions dans
33 guides. Après : **0 sur 136 pages** ; dans les guides, chaque poste que la grille chiffre porte
la fourchette de la grille (les sous-postes de détail restent).

Règles appliquées (`scripts/check-prices.py`, en CI) :
- chaque fourchette est la ligne de la grille qui chiffre ce poste, dans son unité, en TTC ;
- pas de prix propre à une commune : l'angle local choisit la ligne (sol rocheux, terrain plat) ;
- un poste absent de la grille perd son chiffre (« sur devis après visite ») ; plus de tarifs
  semaine ou mois, plus de budgets calculés hors forfaits de la grille ;
- les coûts de tiers (PFAC, géomètre, étude de filière, désamiantage, CACES…) sont listés dans
  `scripts/prix-tiers.json`, seuls restes admis.

Le contrôle ne juge pas le sens : une fourchette de la grille posée sur le mauvais poste passe.
Une trentaine de cas de ce type ont été corrigés à la main pendant la passe ; d'autres peuvent rester.

`devis-gratuit.html` : les sept « devis types » portaient des montants HT inventés et des totaux
calculés ; ils donnent maintenant les prix unitaires de la grille et ses forfaits. À relire.

### Candidats à une ligne de grille (chiffres retirés faute de ligne)

Mini-pelle 8 t avec chauffeur ; compacteur, chargeuse ou dumper avec chauffeur ; supplément
brise-roche à la journée ; terrassement de piscine en sol rocheux (forfait) ; fond de forme au m² ;
caniveau à grille au ml (devis 2026 : 110 à 180 € HT/ml) ; mur de soutènement par technique ;
enrochement au m² ; démolition de garage, de hangar ; regard de branchement ; micro-station 8 EH ;
phyto-épuration ; télécom/fibre en partie privée ; évacuation au-delà de 25 km.

## 57e passe (29/11/2026) : la question en titre, le chiffre dès le premier paragraphe

Les deux points mineurs laissés par la 55e passe.

- **25 guides sans titre en forme de question** : dans chacun, le H2 qui portait la réponse
  principale est reformulé en question (« Prix du rabotage d'enrobé en 2027 » → « Combien coûte
  le rabotage d'un enrobé en 2027 ? »). L'identifiant du titre est conservé (ancres et liens
  entrants intacts) ; le sommaire reprend le nouveau libellé. Plus aucun guide sans question.
- **11 pages service sans chiffre dans le premier paragraphe** : une phrase de prix y est ajoutée,
  tirée de la grille et liée à elle (allée carrossable, ANC, drainage, enrochement, fondations,
  IRVE, goudronnage, mur de soutènement, tout-à-l'égout, piscine, viabilisation).
  Non traitées : copropriété et lotissement (aucune ligne de grille ne s'y applique), pages
  d'accueil, de contact et légales.

## 58e passe (29/11/2026) : trois lignes de grille tirées des devis 2026

Postes que les pages chiffraient et que la grille n'avait pas ; ajoutés seulement là où des
devis réels de l'entreprise donnent le prix (HT ramené en TTC) :
- « Caniveau à grille, fourni et posé » 120 – 200 €/ml (devis : 110 à 180 € HT/ml) ;
- « Couche de forme en grave 0/31,5 sur 20 cm, compactée » 18 – 25 €/m² (devis : 18 € HT/m²) ;
- « Enrochement fourni et posé, au m² de parement » 150 – 250 €/m² (devis : 150 à 200 € HT/m²),
  ce qui donne enfin l'unité que le marché utilise, à côté des deux lignes au ml.

La grille compte 88 lignes. Restent sans ligne, faute de devis : mini-pelle 8 t avec chauffeur,
piscine en sol rocheux au forfait, démolition de garage ou de hangar, micro-station 8 EH.
Pas de page « notre matériel » : le parc d'engins n'est renseigné nulle part (table vide dans l'ERP).

## Favoris Google (déc. 2026)

Depuis le 1er décembre 2026, « Sources préférées » (Recherche) et « Suivre » (Discover) ne font
plus qu'une fonction : les **favoris Google**. Un lecteur qui met le site en favori voit nos pages
remonter dans « À la une », Discover et les résumés IA / AI Mode (badge « Favori »). Documentation :
https://developers.google.com/search/docs/appearance/preferred-sources

### Ce qui est en ligne (3 décembre 2026)

| Emplacement | Pages | Forme | `data-placement` |
|---|---|---|---|
| Pied de page, ligne des liens légaux | 209 | lien simple « Ajouter STP Terrassement aux favoris Google » | `footer` |
| Fin de guide, après la conclusion | 75 (`blog/*.html`) | encadré : une phrase + bouton | `article_end` |
| Qui sommes-nous | 1 | encadré : une phrase + bouton | `about` |
| Après l'envoi d'un devis | toutes les pages à formulaire | le formulaire laisse place à une confirmation de même hauteur, avec le bouton et « Envoyer une autre demande » | `post_action` |

- Tous les liens pointent vers `https://www.google.com/preferences/favorites?q=stp-terrassement.com`
  (`rel="noopener"`, nouvel onglet) et fonctionnent sans JavaScript.
- **Aucun script Google au chargement.** `js/gfav.js` (module partagé, en cache) n'importe
  `https://news.google.com/swg/js/v1/publisher.mjs` qu'au clic, appelle
  `init({theme: 'light', lang: 'fr'})` puis `addPreferredSource()`, qui ouvre la fenêtre officielle
  de Google. Si le script ne répond pas en 4 s (bloqueur, réseau), le lien profond s'ouvre à la
  place. Ctrl/Cmd+clic et clic du milieu gardent le comportement d'un lien. C'est la seule
  exception à « aucun script tiers » (`SPECS-SEO-IA.md` § 4), et elle n'a lieu qu'à la demande du visiteur.
- **Mesure** : `js/track.js` émet `google_favorite_click` avec `placement` et `page`, comme les
  autres micro-conversions — rien ne part tant qu'aucun outil (Plausible ou GA4) n'est chargé.
- **CSP** : `https://news.google.com` ajouté à `script-src` (publisher.mjs) et `frame-src` (iframe
  de service de Google ; remplace `'none'`) dans la balise `<meta>` des 209 pages, `_headers` et
  `CLOUDFLARE.md`. `connect-src` inchangé : mesuré inutile (les échanges passent par l'iframe et
  la fenêtre de Google). Si une violation `connect-src` apparaît un jour dans la console, l'ajouter là.
- **Générateur** : `scripts/build-google-favorites.py --write` (idempotent, `--check` en CI). Chaque
  insertion est entre `<!-- gfav:start -->` et `<!-- gfav:end -->` ; un nouveau guide reçoit son
  encadré à la prochaine exécution. Ordre : après `build-critical-css`, avant `seo-qa`.
- **Dates honnêtes** : `meaningful()` de `build-sitemap.py` (que `build-dates.py` réutilise) ignore
  désormais ces blocs et la balise CSP, et normalise les fins de ligne. Ce passage ne change donc
  ni `lastmod` ni `dateModified` (vérifié : 0 page datée différemment).
- Contrôlé dans Edge à 390 et 1440 px : CLS 0 sur l'article (défilement complet) et à l'envoi du
  formulaire (Web3Forms simulé), aucune requête Google avant le clic, aucune violation CSP, la
  fenêtre Google s'ouvre (connexion au compte, puis ajout). La console affiche deux messages
  « Cross-Origin-Opener-Policy … window.closed » émis par le script de Google : sans effet.
  Le site n'a pas de thème sombre. Audit du skill favoris (accueil, contact, qui-sommes-nous,
  3 guides) : tout passe ; JSON-LD `Article` des 75 guides déjà complet (headline, image
  1600 × 900, dates, auteur Person avec url, publisher) : rien à ajouter.

### Vérifier

1. Ouvrir https://www.google.com/preferences/favorites?q=stp-terrassement.com (connecté à un
   compte Google) : le site doit apparaître et pouvoir être ajouté.
2. Sur un guide, cliquer le bouton en fin d'article : la fenêtre Google s'ouvre ; console propre.
3. Si un outil de mesure est installé : événement `google_favorite_click` par emplacement.

### Au propriétaire

- **Search Console → Paramètres** : vérifier que le site est inclus dans les **fonctionnalités
  d'IA générative de la recherche** ; sans cela, pas de badge « Favori » dans les résumés IA / AI Mode.
  `robots.txt` laisse déjà passer Googlebot et Google-Extended.
- Google envoie périodiquement par e-mail le nombre de favoris : l'archiver chaque mois (pas
  d'historique dans la Search Console).

## Passe « white-hat 2026 » (3 décembre 2026)

Passe de conformité aux règles anti-spam de Google, telles qu'elles s'appliquent fin 2026. Le détail
des pages ville est dans `AUDIT-PAGES-VILLES.md`.

### Pages ville : listes de villes retirées, pages faibles étayées

- Retirés : 11 grilles « villes voisines », les cartes vers d'autres villes, 29 lignes « Quartiers
  desservis : … », les énumérations « communes voisines : A, B, C, D » (texte et JSON-LD) et les
  72 liens « service + ville » de l'accueil. À la place : une phrase sobre et un lien vers
  `zones-intervention.html`. Aucune page orpheline ; la page la moins liée garde 3 liens entrants.
- Garde-fou dans `seo-qa.py` (CI) contre leur retour.
- `scripts/audit-city-pages.py` : note de substance locale de chaque page ville. Avant : 1 page
  faible, mais les listes gonflaient les noms de lieux. Après leur retrait : 7. Après les blocs
  Géorisques : 0 faible, 37 correctes, 66 solides.
- `scripts/build-georisques.py` (`--check` en CI) : sur les 7 pages faibles, bloc « Le sol de X
  d'après les données publiques » (argiles, arrêtés CatNat, risques recensés, sismicité). Données
  de l'API Géorisques figées dans `scripts/georisques-communes.json` (`--fetch` pour les recharger),
  lien et date de consultation cités.
- Fusions proposées au propriétaire (rien de supprimé) : voir `AUDIT-PAGES-VILLES.md`.

### Dates

- `build-dates --check`, `build-sitemap --check` : verts. Contrôle complémentaire sur les 212 pages :
  aucune date dans le futur, aucun `datePublished` postérieur à `dateModified`, date visible =
  `dateModified` partout.
- Les 48 pages dont le contenu a changé dans cette passe portent la date du 3 décembre. C'est le
  système qui le veut : toute modification hors bloc critique, favoris ou CSP compte. Le guide
  `plage-piscine-prix-revetement` n'a volontairement **pas** été retouché (sa liste de 6 lieux entre
  parenthèses est restée), pour ne pas le faire remonter dans le flux et les « mises à jour récentes »
  pour une retouche mineure.
- **À arbitrer par le propriétaire** : 101 titres affichent « 2027 » depuis le 29 novembre
  (`bump-year.py`), avec une grille « vérifiée en novembre 2026 ». C'est défendable si ce sont bien
  les prix pratiqués en 2027 ; sinon, c'est une fraîcheur annoncée trop tôt.

### E-E-A-T et avis

- Déjà en place et vérifié : identité légale complète (SAS, SIRET, TVA, NAF, RNE, adresse,
  représentante légale nommée) sur `qui-sommes-nous.html` et dans les mentions légales ; assureur
  décennale nommé (SMA SA, contrat, adresse) ; SIRET et adresse dans le pied de page ; auteur
  Person (Sophie Perrimond) avec page.
- Avis : la source (Google) et le mois des travaux étaient déjà affichés. Ajouté sur l'accueil et
  « Qui sommes-nous » : les avis sont déposés par les clients sur Google, qui les modère, et sont
  cités sans modification (art. L111-7-2 et D111-17 du Code de la consommation : dire si et comment
  les avis sont contrôlés). **Au propriétaire** : confirmer que les trois avis cités sont bien les
  plus récents, et ne jamais offrir de contrepartie contre un avis.

### Données structurées

- Nœud entreprise de l'accueil et de « Qui sommes-nous » : `areaServed` ramené au cercle de 50 km
  et au département. L'ancienne liste de 19 communes typait Les Milles et Luynes en `City` alors que
  ce sont des quartiers d'Aix. Ajout de `vatID` (FR03994240588), que Google cite comme signal de
  confiance, et de `iso6523Code` (0009 = SIRET).
- Les pages ville n'ont pas de nœud `LocalBusiness` propre. Le `audit.mjs` du skill le signale ;
  Google demande l'Organization sur l'accueil ou la page « à propos » seulement : laissé tel quel.
- Accueil : « Basés à Aix-en-Provence » → « Basés à Simiane-Collongue, dans le pays d'Aix », pour
  coller à l'adresse.

### Mesures (Lighthouse mobile, local, Edge)

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Accueil | 98 | 100 | 100 | 100 | 1,3 s | 0 | 160 ms |
| `terrassement-gardanne.html` | 94 | 100 | 100 | 100 | 2,2 s | 0,002 | 240 ms |
| `blog/prix-enrobe-m2.html` | 97 | 97 | 100 | 100 | 1,2 s | 0 | 190 ms |

Le 97 d'accessibilité vient d'un contraste jaune sur jaune pâle d'un `<summary>` stylé en ligne par
script ; ce défaut existait avant cette passe et n'a pas été corrigé ici.

### Divers

- IndexNow : déjà en place (fichier clé à la racine, `indexnow.yml` à chaque push sur `main`). Il ne
  signale pas les URL supprimées : à ajouter si des fusions ont lieu.
- **Au propriétaire** : GitHub Pages fait passer les `.md` de la racine par Jekyll.
  `https://stp-terrassement.com/SEO-NOTES.html` répond 200, comme bientôt `AUDIT-PAGES-VILLES.html`.
  Ce sont des notes internes indexables. Un fichier `.nojekyll` (qui sert alors les `.md` en texte
  brut) ou une sortie de ces notes du dépôt public règlerait le problème ; c'est un choix de
  déploiement, donc pas fait ici.
- Fiche Google : vérifier que le nom est exactement « STP Terrassement », sans ville ni mot-clé, et
  que la zone desservie ne dépasse pas environ 2 h de route.

## Décisions du propriétaire sur les pages ville (3 décembre 2026)

Prises sur 16 mois de Search Console. Le détail des pages est dans `AUDIT-PAGES-VILLES.md`.

### Fusionnées dans `location-materiel.html`

- `location-engins-gardanne`, `-bouc-bel-air` et `-salon-de-provence` (4, 3 et 0 clics en
  16 mois). Le contenu utile est repris dans la FAQ de `location-materiel.html`, sans liste de
  villes : quel engin selon le sol (argile, roche, terrain plat), précautions dans l'ancien bassin
  minier, chantiers agricoles.
- Chaque ancienne URL est une page de redirection : `meta refresh` à 0 s, que Google traite comme
  une redirection permanente, un `canonical` vers la cible et un lien visible. Les règles 301
  équivalentes sont dans `_redirects`, prêtes pour Netlify ou Cloudflare.
- La liste des redirections tient dans `scripts/redirects.json`. Elle est lue par tous les
  générateurs, qui sortent ces pages du sitemap, des dates, du fil d'Ariane et de `llms.txt`.
- `seo-qa.py` vérifie trois choses : chaque redirection est en place, la règle 301 existe, et
  plus aucune page n'y renvoie. 27 pages ont été relinkées : les cartes « Location d'engins
  <Ville> » s'appellent désormais « Location d'engins avec chauffeur ».
- IndexNow : le workflow soumet les pages modifiées au push sur `main`, donc à la fois les
  anciennes URL et la cible.
- Pas de cannibalisation : `location-materiel.html` vise maintenant les Bouches-du-Rhône. Son H1
  « Marseille, Aix & pays d'Aix » devient « Bouches-du-Rhône (13) » et « à Aix-en-Provence »
  disparaît de ses intertitres. Marseille (51 clics) et Aubagne (18) gardent leurs pages locales.

### Gardées, avec une intention distincte

- Les Milles, Luynes et `decaissement-terrain-marseille` restent en ligne.
- Goudronnage et enrobé, à Aix, Marseille, Vitrolles et Marignane : deux pages par ville, deux
  sens distincts.
  - `goudronnage-<ville>` traite du bicouche (enduit superficiel : émulsion de bitume et
    gravillons), dès 15 €/m².
  - `enrobe-<ville>` traite de l'enrobé à chaud (béton bitumineux posé au finisseur), 30 à
    55 €/m².
  - Les méta-descriptions sont réécrites dans ce sens. Le H1 d'`enrobe-marseille` ne parle plus
    de bicouche. Une phrase relie chaque page à sa jumelle.

### « 2027 » dans les titres

`scripts/build-price-basis.py` (`--check` en CI) pose la phrase « Grille vérifiée en novembre
2026, appliquée à nos devis pour les chantiers 2027. » sur les 96 pages concernées, juste après le
premier tableau de prix ou le premier paragraphe chiffré, avec un lien vers la grille. Quatre
guides le disaient déjà avec leurs mots et n'ont pas été touchés. Le mois et l'année viennent de
`tarifs.json`. Aucun titre n'a changé.

### À faire : photos de chantiers réels

**Photos de chantiers réels : à ajouter dès réception, priorité aux pages villes les plus vues.**

Ordre fondé sur les impressions à 16 mois transmises par le propriétaire. Cette liste ne couvre
que les pages chiffrées ; la compléter depuis la Search Console.

1. `location-engins-marseille.html` (6 541)
2. `terrassement-marseille.html` (2 730)
3. `goudronnage-marseille.html` (2 490)
4. `location-engins-aubagne.html` (1 368)
5. `enrobe-marseille.html` (1 257)
6. `enrobe-aix-en-provence.html` (1 217)
7. `enrobe-vitrolles.html` (861)
8. `terrassement-luynes.html` (808)
9. `terrassement-les-milles.html` (567)
10. `goudronnage-marignane.html` (557)

Pour chaque photo : commune, mois, ce qui a été fait. Les photos vont dans la page de la commune,
et dans `realisations.html` le moment venu.

## Sprint « vérifier un devis » (5 décembre 2026)

Huit pages qui visent « comprendre / lire / vérifier un devis X », jamais « devis X » ni « prix X »
comme requête principale.

| Page | Angle | Lien principal |
|---|---|---|
| `verifier-devis-terrassement.html` | 15 points, mentions obligatoires et textes, comparer 3 devis, alertes, checklist PDF | `devis-gratuit.html`, guides de prix |
| `blog/comprendre-devis-terrassement.html` | blocs d'un devis, anatomie d'une ligne, vocabulaire, forfait / prix unitaire / régie | `devis-gratuit.html` |
| `blog/devis-vrd-que-doit-il-contenir.html` | réseau par réseau, entreprise / concessionnaires, exemple commenté | `combien-coute-viabilisation-terrain.html` |
| `blog/devis-raccordement-tout-egout-pieges.html` | 8 pièges | `raccordement-tout-egout-prix.html` |
| `blog/verifier-devis-enrobe.html` | 7 points | `prix-enrobe-m2.html` |
| `blog/devis-demolition-que-verifier.html` | amiante, permis, déchets, réseaux, sol | `cout-demolition-maison.html` |
| `blog/pourquoi-devis-terrassement-differents.html` | 8 causes d'écart, mise à égalité chiffrée | `prix-terrassement-m2.html` |
| `blog/devis-mur-soutenement-contenu.html` | ouvrage, étude, fondation, drainage, assurance et hauteur | `mur-soutenement-guide.html` |

- Prix : uniquement des lignes de `tarifs.json` ou de `prix-tiers.json` (`check-prices.py` : 0 hors
  grille sur les huit pages). Les exemples de devis sont « construits pour l'explication », dit en clair.
- Encadré `aside.cta-devis` (nouveau composant, `css/styles.css`) et emplacement
  `<!-- exemple-devis:NOM -->` pour l'image d'un devis exemple (commentaire HTML, ignoré par la CI).
- Checklist : `exemples-devis/checklist-verifier-devis-terrassement.pdf` (A4, texte, métadonnées
  Title/Author) et son aperçu WebP 1200 px, générés par `tools/checklist-devis/` (Edge + playwright-core
  + sharp, puis pypdf). Pied de page : identité légale des mentions légales.
- `verifier-devis-terrassement.html` est une page fixe (sitemap « services », `FIXED` de
  `build-sitemap.py` et `build-llms-txt.py`), pas une page ville.
- Sources vérifiées le 5 décembre 2026 : Service-Public F31144 (arrêté du 24 janvier 2017, qui ne cite
  pas le terrassement), F33338 (médiateur, L111-1, L616-1, R616-1), F2034 (décennale), A18088 (mention
  TVA depuis 2025), F17669 (permis de démolir), F23224 (démarchage), F23491 (DT-DICT) ; FNTP (mention
  déchets, L541-21-2-3, décret 2020-1817). R1334-19 CSP (amiante avant 1997), L1331-1 et L1331-5 CSP,
  L216-1 Code conso, loi 71-584 (retenue de 5 %) : cités par leur numéro, texte non relu sur Légifrance.
- **Cannibalisation à surveiller** : `blog/devis-terrassement-guide.html` (« le lire ligne par ligne
  et le comparer ») recouvre en partie la page E et `comprendre-devis-terrassement`. Angles séparés
  (exemple chiffré de plateforme / checklist et textes / vocabulaire), liens croisés ; à arbitrer
  sur la Search Console après 8 semaines.

## 7 décembre 2026 : calculateurs, assistants de démarches, sites de dépôt

- **54 outils dans 44 pages.** Chaque outil est posé dans le guide qui explique sa méthode, pas sur une page à
  lui : 50 pages presque vides auraient concurrencé les guides. `outils.html` les liste, avec une recherche.
- Définitions : `js/outils-calculs.js`, `js/outils-calculs2.js`, `js/outils-demarches.js`. Moteur : `js/outils.js`.
  `node scripts/build-outils.mjs` écrit formulaire et résultat de départ entre `<!-- outil:ID -->` et
  `<!-- /outil:ID -->`. À relancer après tout changement de `tarifs.json`. Remplace `js/cubage.js`.
- Prix : lignes de `tarifs.json`, sinon `INDICATIFS`, qui nomme le guide où la fourchette est publiée. La CI
  (`tests/outils.test.mjs`) le vérifie, avec les valeurs vides ou extrêmes et les seuils d'urbanisme.
- `check-prices.py`, `build-faq-schema.py` et `seo-qa.py` ignorent les blocs d'outil là où ils fausseraient le contrôle.
- Devis : le récapitulatif passe après le `#` de l'adresse (`js/devis-outil.js`), donc jamais au serveur.
- Intégration : `outils/embed.html` (noindex). Le lien du code est en `nofollow` : les règles de Google sur les
  liens demandent de ne pas transmettre de signal depuis un widget distribué. Les liens utiles viendront des
  sites qui citent un guide ou la grille PDF d'eux-mêmes.
- Grille PDF : `tools/grille-partenaires/`. Si le test d'empreinte échoue, la grille a changé : régénérer le PDF.
- Textes d'urbanisme, DT-DICT, SPANC et cerfa vérifiés le 7 décembre 2026. Les numéros de cerfa changent :
  les liens mènent aux fiches Service-Public, pas aux PDF.
- **À revoir en janvier 2027** : `blog/ou-evacuer-terres-gravats-aix-marseille.html`, reprise gratuite des gravats
  triés (réforme annoncée) et tarifs MAT'ILD (relevés de juillet 2025, HT ou TTC non précisé). Aucun site n'a été appelé.

## Cartes sans trou et textes de liens (7 décembre 2026)

- **Cartes** : la dernière ligne d'une grille remplit toujours la largeur (règles en fin de `css/styles.css`). Ajouter ou retirer une carte ne demande rien. Contrôle : `tests/navigateurs.mjs`, toutes les pages, à 1280 et 900 px.
- **Liens** : 514 « En savoir plus » nomment ce que montre la page ; environ 200 titres Google recopiés et les puces des guides ont un libellé clair, celui de `plan-du-site.html`, repris par `build-fresh-links.py`. `seo-qa.py` refuse un texte vide de sens, un titre recopié ou une apostrophe perdue.
- **Pages peu liées** : devis de démolition, de VRD et de raccordement, copropriété, borne de recharge, Peynier. Six communes de `zones-intervention.html` menaient au devis alors qu'elles ont leur page.
- **Dates** : ces libellés ne datent pas les pages (`unify_labels` dans `build-sitemap.py`, `minor-edits.json`) ; un lien ajouté compte.

## Audit Search Console (11 décembre 2026)

**Constat.** Sur 28 jours, les clics montent (2 287 contre 2 028) mais la position moyenne recule de 8,7 à 11,3.
Les plus fortes pertes sont sur `blog/enrochement-paysager-guide.html` (−102 clics), `mur-soutenement-guide` (−34),
`prix-raccordement-eau-potable` (−31), `raccordement-tout-egout-prix` (−28), `cout-demolition-maison` (−21) et
`prix-fondations-maison` (−17). Toutes ces pages sont indexées, avec la bonne canonique. La Core Web Vitals est verte
(111 URL rapides) et il n'y a aucune action manuelle. La baisse se produit pendant la core update de novembre 2026
(10–24 novembre).

**Cause retenue : instabilité des pages, pas un défaut technique.**
- 146 titres ont été réécrits les 26 et 27 novembre, en pleine mise à jour. Les guides qui ont perdu des clics avaient
  changé de titre 4 à 6 fois depuis août.
- 213 pages sur 216 se disaient « mises à jour » le 5 ou le 7 décembre. Le calcul des dates se nourrissait de
  lui-même : le commit qui écrit une date devenait la dernière modification de la page. Les listes de guides datés
  (« — maj … ») redataient aussi toutes les pages qui les contiennent.

**Décisions (propriétaire produit).**
1. **Dates.** `meaningful()` (`build-sitemap.py`) ignore désormais les dates elles-mêmes : dateModified, « Mis à
   jour le », « Page mise à jour le », bandeau des hubs, `maj-date`, ainsi que les blocs `maj-recentes` et
   `base-prix`. Les reformulations faites sur tout le site sont listées sous `"*"` dans `minor-edits.json` : byline
   Perrimond, « assurance décennale », « Bouches-du-Rhône ». Elles sont repliées après le retrait du gras. 56 pages
   retrouvent leur vraie date. Les dates restantes correspondent à de vrais changements : calculateurs, règles
   d'urbanisme corrigées, listes de quartiers retirées.
2. **Titres gelés.** `scripts/frozen-titles.json` liste les 221 titres avec la date de leur dernier changement, et
   `seo-qa.py` échoue si un titre en diffère. Règle dans `SPECS-SEO-IA.md` §3.1 : au plus un changement de titre tous
   les 90 jours par page, jamais pendant une core update, jamais sur tout le site d'un coup. `bump-year.py` ne doit
   plus toucher les titres.
3. **Enrochement.** Le titre redevient « Enrochement paysager : pierre, jardin et prix au m² », celui du 7 octobre,
   en place quand la page gagnait. Ses requêtes sont « enrochement », « enrochement pierre » et « enrochement
   paysager », pas « prix 2027 ». Prix et H1 inchangés.
4. **« 2027 » gardé** dans les autres titres. Les retirer imposerait une deuxième réécriture de tout le site
   pendant la core update de décembre.
5. **Pas de fusion des quatre pages « devis de terrassement »** (guide, comprendre, pourquoi, vérifier). Trois
   datent du 5 décembre et elles n'ont presque aucune impression : elles ne causent pas la baisse. On
   réexaminera en janvier avec des données. Si leur recouvrement se confirme, `comprendre-devis-terrassement`
   rejoindra `devis-terrassement-guide`.
6. **H1 de `amenagement-allee-carrossable`** (Title Case) laissé tel quel : c'est la page qui gagne le plus
   (+201 clics).

**Indexation à demander dans Search Console** (environ 10 par jour) :
- `blog.html`, jamais explorée malgré environ 800 liens internes ;
- `plan-du-site.html`, `lexique-terrassement.html` ;
- `mur-soutenement-marseille.html`, dernière exploration le 16 juillet ;
- puis les guides « détectés, non indexés » : cour-gravier, enrobé coloré, location minipelle, location
  tractopelle, micro-station, puits perdu, Enedis, tranchée, rabotage, récupération d'eau de pluie.

**Ne plus faire :** des passes qui retouchent titres et méta de dizaines de pages à la fois. Une page qui perd se
corrige seule, avec ses requêtes Search Console sous les yeux.
