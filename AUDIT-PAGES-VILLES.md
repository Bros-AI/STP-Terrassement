# Audit des pages ville × service — décembre 2026

Audit du 3 décembre 2026, refait avec `python scripts/audit-city-pages.py` (méthode détaillée en tête du
script). Il porte sur les 103 pages du sitemap « villes ».

## Pourquoi

Les règles anti-spam de Google (https://developers.google.com/search/docs/essentials/spam-policies) citent
deux pratiques qui visent directement ce type de pages :

- **doorway** : « des pages qui ciblent des régions ou des villes précises et qui renvoient l'utilisateur vers
  une seule page » ;
- **bourrage de mots-clés** : « des blocs de texte qui listent les villes et les régions pour lesquelles
  une page cherche à se positionner ».

Une page ville n'a sa place que si son contenu change avec la ville : sol, pentes, règles d'urbanisme,
accès, chantiers réels.

## Ce qui a été corrigé

1. **Listes de villes retirées (30 pages au départ).**
   - 11 grilles « Terrassement dans les villes voisines de … » : des cartes de liens vers d'autres
     pages ville, toutes avec le même texte (« Travaux de terrassement … à X et alentours. Devis gratuit
     sous 24h. »).
   - Les cartes vers d'autres villes glissées dans les blocs « Autres prestations à … ». Les cartes
     vers les autres services de la même commune sont restées.
   - 29 lignes « Quartiers desservis : … », 10 à 16 noms de quartiers par ligne.
   - Les énumérations « communes voisines : A, B, C, D… » dans le texte et dans le JSON-LD
     (FAQ, descriptions de service) de 18 pages.
   - Sur l'accueil, le bloc « Terrassement par ville » : 72 liens « service + ville » en colonnes.

   À la place : une phrase sobre (« Nous intervenons dans toute la commune de X, depuis notre base de
   Simiane-Collongue ») et un lien unique vers `zones-intervention.html`. Cette page reste la seule à
   décrire la zone. Les hubs de service gardent leur courte liste « Où nous intervenons ».

   Les liens internes ont été vérifiés : aucune page ville n'est devenue orpheline. La page la moins
   liée, `terrassement-peynier.html`, garde 3 liens entrants (hub, zone d'intervention, plan du site).
   Médiane : 12 → 11 liens entrants.

   **Garde-fou CI** : `seo-qa.py` refuse désormais une grille « villes voisines », une ligne
   « … desservis : » ou une énumération de quatre communes ou plus après « communes voisines »,
   « ses environs » ou « pays de … ». La règle ne s'applique pas aux guides.
2. **Pages faibles étayées par des données officielles.** Le retrait des listes a fait passer 7 pages
   en « faible ». Les listes comptaient comme noms de lieux : c'était du remplissage.
   `scripts/build-georisques.py` y pose un bloc « Le sol de X d'après les données publiques ». Chaque
   chiffre vient de l'API publique de Géorisques, figé dans `scripts/georisques-communes.json` :
   - exposition au retrait-gonflement des argiles au point central de la commune ;
   - arrêtés de catastrophe naturelle (sécheresse, inondations), avec les années ;
   - risques liés au sol et à l'eau recensés par l'État ;
   - zone de sismicité.

   Chaque bloc donne le lien vers le rapport Géorisques de la commune et la date de consultation.
   Les 7 pages : `terrassement-{gardanne,bouc-bel-air,cabries,marignane,vitrolles,venelles}`,
   `amenagement-exterieur-gardanne`. Aucun texte n'a été inventé.

Résultat :

| État | Faibles | Correctes | Solides |
|---|---|---|---|
| Avant (listes comptées comme lieux) | 1 | 30 | 72 |
| Après retrait des listes | 7 | 30 | 66 |
| Après les blocs Géorisques | 0 | 37 | 66 |

## Limites de l'audit, et ce qui reste au propriétaire

- **Aucune page n'a de chantier réel** : ni photo datée ni fiche de chantier dans la commune. C'est le
  signal local le plus fort, et il ne peut venir que du propriétaire (`SPECS-SEO-IA.md` § 5).
- **Les noms de lieux ne sont pas vérifiés.** Plusieurs lieux-dits figuraient dans les listes de
  quartiers de communes différentes :
  - « Les Pinchinades » dans 4 communes ;
  - « Les Molx », « Château-l'Arc », « Les Figons », « La Mounine » et « Les Platanes » dans 3 chacun.

  Certains cas sont légitimes : noms courants, lieux à cheval sur deux communes. D'autres ne le sont
  sûrement pas. Ces listes sont retirées, mais **la prose des pages ville peut contenir des erreurs du
  même genre** : la faire relire commune par commune par quelqu'un qui connaît le terrain.
- **Aucune source officielle sur les 96 autres pages ville.** Le générateur Géorisques peut les
  équiper : il suffit d'ajouter la page dans `PAGES`. Ce n'est pas fait ici, pour ne pas poser le même
  bloc sur 100 pages d'un coup.

## Fusions proposées (décision du propriétaire, rien n'est supprimé dans cette PR)

GitHub Pages ne sait pas faire de 301. Pour fusionner, deux voies :

- une page de redirection par `meta refresh` à 0 seconde, que Google traite comme une redirection
  permanente ;
- passer sur Netlify ou Cloudflare (voir `NETLIFY.md` et `CLOUDFLARE.md` ; `_redirects` est prêt).

Dans tous les cas, regarder d'abord les clics et impressions de chaque page sur 16 mois dans la Search
Console.

| Pages | Vers | Raison |
|---|---|---|
| `terrassement-les-milles.html`, `terrassement-luynes.html` | `terrassement-aix-en-provence.html` | Les Milles et Luynes sont des quartiers d'Aix-en-Provence : même commune, même intention de recherche. Reprendre leurs paragraphes locaux en sections de la page d'Aix. |
| `location-engins-{aubagne,bouc-bel-air,gardanne,marseille,salon-de-provence}.html` | `location-materiel.html` | Louer un engin avec chauffeur ne change pas d'une ville à l'autre, à part le transport. Ce sont les pages ville × service qui ressemblent le plus à des portes d'entrée. Les blocs « livraison à X » peuvent devenir une section du hub. |
| `goudronnage-{aix-en-provence,marignane,marseille,vitrolles}.html` | `enrobe-<même ville>.html` | Même revêtement : le site dit lui-même « bitume, enrobé, goudron : le même revêtement, trois mots ». Deux pages par ville se disputent la même requête. Garder la page qui a les impressions. |
| `decaissement-terrain-marseille.html` | `terrassement-marseille.html` | Le décaissement est une étape du terrassement ; une seule commune hors d'Aix a cette page. |

Les autres pages ville gardent un contenu local mesurable (note de 3 ou plus) et restent en ligne.

## Tableau (état après corrections)

| Page | Note /6 | Verdict | Lieux locaux nommés | Sol localisé | Urbanisme localisé | Source officielle | Chantier réel | Listes de villes |
|---|---|---|---|---|---|---|---|---|
| `amenagement-exterieur-gardanne.html` | 3 | correcte | 5 | oui | — | oui | — | — |
| `enrobe-trets.html` | 3 | correcte | 5 | oui | oui | — | — | — |
| `terrassement-bouc-bel-air.html` | 3 | correcte | 5 | oui | — | oui | — | — |
| `enrobe-gardanne.html` | 3 | correcte | 7 | oui | oui | — | — | — |
| `terrassement-aix-en-provence.html` | 3 | correcte | 7 | oui | — | oui | — | — |
| `terrassement-gardanne.html` | 3 | correcte | 7 | oui | — | oui | — | — |
| `enrobe-salon-de-provence.html` | 3 | correcte | 8 | oui | oui | — | — | — |
| `terrassement-cabries.html` | 3 | correcte | 8 | oui | — | oui | — | — |
| `terrassement-luynes.html` | 3 | correcte | 8 | oui | oui | — | — | — |
| `terrassement-marignane.html` | 3 | correcte | 8 | oui | — | oui | — | — |
| `terrassement-peynier.html` | 3 | correcte | 8 | oui | oui | — | — | — |
| `terrassement-vitrolles.html` | 3 | correcte | 8 | oui | — | oui | — | — |
| `enrobe-aix-en-provence.html` | 3 | correcte | 9 | oui | oui | — | — | — |
| `enrobe-pertuis.html` | 3 | correcte | 9 | oui | oui | — | — | — |
| `enrobe-vitrolles.html` | 3 | correcte | 9 | oui | oui | — | — | — |
| `terrassement-meyreuil.html` | 3 | correcte | 9 | oui | oui | — | — | — |
| `terrassement-venelles.html` | 3 | correcte | 9 | oui | — | oui | — | — |
| `amenagement-exterieur-bouc-bel-air.html` | 3 | correcte | 10 | oui | — | — | — | — |
| `amenagement-exterieur-marignane.html` | 3 | correcte | 10 | oui | — | — | — | — |
| `enrobe-aubagne.html` | 3 | correcte | 11 | oui | — | — | — | — |
| `terrassement-fuveau.html` | 3 | correcte | 11 | oui | — | — | — | — |
| `terrassement-salon-de-provence.html` | 3 | correcte | 11 | oui | — | — | — | — |
| `amenagement-exterieur-vitrolles.html` | 3 | correcte | 13 | oui | — | — | — | — |
| `terrassement-trets.html` | 3 | correcte | 15 | oui | — | — | — | — |
| `demolition-vitrolles.html` | 3 | correcte | 17 | oui | — | — | — | — |
| `terrassement-marseille.html` | 3 | correcte | 17 | oui | — | — | — | — |
| `goudronnage-marseille.html` | 3 | correcte | 18 | oui | — | — | — | — |
| `goudronnage-vitrolles.html` | 3 | correcte | 19 | oui | — | — | — | — |
| `amenagement-exterieur-aubagne.html` | 3 | correcte | 20 | oui | — | — | — | — |
| `demolition-maison-aix-en-provence.html` | 3 | correcte | 21 | — | oui | — | — | — |
| `nivellement-terrain-aix-en-provence.html` | 3 | correcte | 21 | oui | — | — | — | — |
| `terrassement-piscine-marseille.html` | 3 | correcte | 21 | oui | — | — | — | — |
| `mur-soutenement-bouc-bel-air.html` | 3 | correcte | 25 | oui | — | — | — | — |
| `location-engins-bouc-bel-air.html` | 3 | correcte | 31 | oui | — | — | — | — |
| `location-engins-marseille.html` | 3 | correcte | 34 | oui | — | — | — | — |
| `location-engins-salon-de-provence.html` | 3 | correcte | 35 | oui | — | — | — | — |
| `location-engins-aubagne.html` | 3 | correcte | 42 | oui | — | — | — | — |
| `enrobe-bouc-bel-air.html` | 4 | solide | 10 | oui | oui | — | — | — |
| `goudronnage-marignane.html` | 4 | solide | 10 | oui | oui | — | — | — |
| `terrassement-piscine-gardanne.html` | 4 | solide | 10 | oui | oui | — | — | — |
| `vrd-assainissement-marignane.html` | 4 | solide | 10 | oui | oui | — | — | — |
| `amenagement-exterieur-salon-de-provence.html` | 4 | solide | 11 | oui | oui | — | — | — |
| `enrochement-fuveau.html` | 4 | solide | 11 | oui | oui | — | — | — |
| `terrassement-eguilles.html` | 4 | solide | 11 | oui | oui | — | — | — |
| `terrassement-les-milles.html` | 4 | solide | 11 | oui | oui | — | — | — |
| `terrassement-simiane-collongue.html` | 4 | solide | 11 | oui | oui | — | — | — |
| `enrobe-marignane.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `enrobe-marseille.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `terrassement-aubagne.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `terrassement-piscine-aix-en-provence.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `terrassement-piscine-salon-de-provence.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `terrassement-piscine-trets.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `vrd-assainissement-vitrolles.html` | 4 | solide | 12 | oui | oui | — | — | — |
| `bordures-caniveaux-aix-en-provence.html` | 4 | solide | 13 | oui | oui | — | — | — |
| `demolition-bouc-bel-air.html` | 4 | solide | 13 | oui | oui | — | — | — |
| `paves-autobloquants-aix-en-provence.html` | 4 | solide | 13 | oui | oui | — | — | — |
| `terrassement-pertuis.html` | 4 | solide | 13 | oui | oui | — | — | — |
| `terrassement-piscine-fuveau.html` | 4 | solide | 13 | oui | oui | — | — | — |
| `terrassement-piscine-marignane.html` | 4 | solide | 13 | oui | oui | — | — | — |
| `demolition-marignane.html` | 4 | solide | 14 | oui | oui | — | — | — |
| `enrobe-fuveau.html` | 4 | solide | 14 | oui | oui | — | — | — |
| `fondations-maison-aubagne.html` | 4 | solide | 14 | oui | oui | — | — | — |
| `terrassement-piscine-aubagne.html` | 4 | solide | 14 | oui | oui | — | — | — |
| `terrassement-piscine-bouc-bel-air.html` | 4 | solide | 14 | oui | oui | — | — | — |
| `viabilisation-terrain-aix-en-provence.html` | 4 | solide | 14 | oui | oui | — | — | — |
| `drainage-terrain-aix-en-provence.html` | 4 | solide | 15 | oui | oui | — | — | — |
| `fondations-maison-aix-en-provence.html` | 4 | solide | 15 | oui | oui | — | — | — |
| `terrassement-piscine-pertuis.html` | 4 | solide | 15 | oui | oui | — | — | — |
| `terrassement-terrain-constructible-aix-en-provence.html` | 4 | solide | 15 | oui | oui | — | — | — |
| `demolition-pertuis.html` | 4 | solide | 16 | oui | oui | — | — | — |
| `mur-soutenement-aix-en-provence.html` | 4 | solide | 16 | oui | oui | — | — | — |
| `terrassement-piscine-vitrolles.html` | 4 | solide | 16 | oui | oui | — | — | — |
| `viabilisation-terrain-gardanne.html` | 4 | solide | 16 | oui | oui | — | — | — |
| `viabilisation-terrain-salon-de-provence.html` | 4 | solide | 17 | oui | oui | — | — | — |
| `vrd-assainissement-aubagne.html` | 4 | solide | 17 | oui | oui | — | — | — |
| `vrd-assainissement-bouc-bel-air.html` | 4 | solide | 17 | oui | oui | — | — | — |
| `decaissement-terrain-aix-en-provence.html` | 4 | solide | 18 | oui | oui | — | — | — |
| `goudronnage-aix-en-provence.html` | 4 | solide | 18 | oui | oui | — | — | — |
| `vrd-assainissement-gardanne.html` | 4 | solide | 18 | oui | oui | — | — | — |
| `demolition-gardanne.html` | 4 | solide | 19 | oui | oui | — | — | — |
| `enrochement-aix-en-provence.html` | 4 | solide | 19 | oui | oui | — | — | — |
| `enrochement-marseille.html` | 4 | solide | 20 | oui | oui | — | — | — |
| `fondations-maison-vitrolles.html` | 4 | solide | 20 | oui | oui | — | — | — |
| `vrd-assainissement-marseille.html` | 4 | solide | 20 | oui | oui | — | — | — |
| `decaissement-terrain-marseille.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `demolition-aubagne.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `demolition-salon-de-provence.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `fondations-maison-salon-de-provence.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `mur-soutenement-marseille.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `vrd-assainissement-pertuis.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `vrd-assainissement-salon-de-provence.html` | 4 | solide | 21 | oui | oui | — | — | — |
| `drainage-terrain-marseille.html` | 4 | solide | 22 | oui | oui | — | — | — |
| `fondations-maison-gardanne.html` | 4 | solide | 22 | oui | oui | — | — | — |
| `enrochement-bouc-bel-air.html` | 4 | solide | 24 | oui | oui | — | — | — |
| `raccordement-tout-egout-marseille.html` | 4 | solide | 24 | oui | oui | — | — | — |
| `fondations-maison-marseille.html` | 4 | solide | 25 | oui | oui | — | — | — |
| `raccordement-tout-egout-aubagne.html` | 4 | solide | 25 | oui | oui | — | — | — |
| `assainissement-individuel-aix-en-provence.html` | 4 | solide | 26 | oui | oui | — | — | — |
| `location-engins-gardanne.html` | 4 | solide | 26 | oui | oui | — | — | — |
| `demolition-marseille.html` | 4 | solide | 27 | oui | oui | — | — | — |
| `raccordement-tout-egout-aix-en-provence.html` | 4 | solide | 27 | oui | oui | — | — | — |
| `amenagement-exterieur-marseille.html` | 4 | solide | 28 | oui | oui | — | — | — |
| `viabilisation-terrain-marseille.html` | 4 | solide | 32 | oui | oui | — | — | — |

103 pages : correcte 37, solide 66

## Vérification des noms de lieux (3 décembre 2026)

Chaque nom propre des pages ville a été cherché dans la commune de la page, dans deux bases
officielles : la Base adresse nationale (`api-adresse.data.gouv.fr`, voies et lieux-dits, filtre par
code INSEE) et l'index des toponymes de l'IGN (`data.geopf.fr/geocodage`, lieux-dits, quartiers,
zones d'activité). Les noms de communes ont été contrôlés avec `geo.api.gouv.fr`.

- **Ce qui a été contrôlé.** Environ 1 380 noms propres ont été extraits des 100 pages ville. 274
  sont retrouvés dans leur commune. La plupart des autres ne sont pas des lieux (intitulés,
  matériaux, organismes).
- **Ce qui a été tranché.** Une soixantaine de noms de lieux introuvables ont été examinés un par
  un, dans leur phrase, avec une recherche sans filtre de commune pour savoir où ils se trouvent
  vraiment.
- **Ce qui a été retiré.** Un nom de lieu absent de la commune de la page a été retiré, ou remplacé
  par une formule neutre. Les communes voisines citées comme telles sont restées, de même que les
  repères géographiques extérieurs à la commune mais présentés comme tels (plateau de l'Arbois,
  Cengle, Lavéra).

| Page(s) | Retiré ou corrigé | Constat dans les données officielles |
|---|---|---|
| `terrassement-aix-en-provence` | « Deuxième ville de France… tous les arrondissements… du quartier de la Joliette aux collines de la Treille… terrain marseillais » | Paragraphe recopié de la page de Marseille : la Joliette et la Treille sont des quartiers de Marseille |
| `goudronnage-aix-en-provence` | « secteur sauvegardé Mazarin-Villeneuve » → « secteur sauvegardé du centre ancien » | « Mazarin-Villeneuve » introuvable |
| 7 pages d'Aix | Saint-Marc-Jaumegarde présenté comme un quartier d'Aix ; « vallée du Jaumegarde » | C'est une commune distincte ; la « vallée du Jaumegarde » est introuvable |
| 7 pages de Bouc-Bel-Air | Cadet, Aiguilles, Violesi, Plan de Violesi, Val Saint-André, Diligence, La Millière, La Violette, Les Lauves, Cabot, Baraque, Cadeneau, La Gavotte | Absents de Bouc-Bel-Air. Ailleurs : Val Saint-André et Les Lauves (Aix), La Millière et le Cabot (Marseille), Cadet d'Arnaud (Cabriès), La Gavotte (Les Pennes-Mirabeau). La Salle et Le Plan sont confirmés |
| `terrassement-cabries` | « zone commerciale des Barnouins » → « de Plan-de-Campagne » | Les Barnouins sont aux Pennes-Mirabeau ; l'avenue du Plan de Campagne est à Cabriès |
| `terrassement-eguilles` | Granet, La Tour | Absents d'Éguilles (le chemin de Granet est à Aix) ; les Figons sont confirmés |
| 3 pages de Fuveau | Le Viaduc, Pontès, Les Barres, La Pomme | Absents de Fuveau (Pontès à Aix, la Pomme à Marseille et Belcodène) ; La Barque est confirmée |
| `fondations-maison-gardanne` | Nautal, Bugeade | Introuvables ; les Molx, Biver et Fontvenelle sont confirmés |
| `terrassement-luynes` | La Grande Bégude, Pierre Plantée | Absents d'Aix (la Grande Bégude est à Venelles) ; les Granettes sont confirmées |
| 7 pages de Marignane | Estroublans, Couperigne, Anjoly, « plaines d'Arbois », Pérussier, Tourettes, Les Fabrègues, Les Laurons, La Couronne, « vallée de l'Huveaune » | Estroublans, Couperigne et l'Anjoly sont à Vitrolles ; les Laurons et la Couronne à Martigues ; l'Huveaune coule à Marseille et Aubagne ; les autres sont introuvables |
| `terrassement-meyreuil` | Le Plan de Meyreuil | Introuvable ; Valbrillant et La Croix sont restés |
| 3 pages de Pertuis | Pérouré, Les Cabassols, Le Revol, La Roquette | Absents de Pertuis (les Cabassols sont à Venelles, le Revol à La Tour-d'Aigues) |
| `terrassement-peynier` | Les Molx, Grand Baou | Les Molx sont à Gardanne et Simiane ; le Grand Baou est introuvable à Peynier |
| `fondations-maison-salon-de-provence` | « massif des Costes » → « reliefs du nord de la commune » | Nom introuvable dans les données officielles |
| `terrassement-simiane-collongue` | La Gauthière, Les Floralies, La Salette, Les Fraisses | Absents de Simiane-Collongue (la Gauthière est à Aubagne) |
| 3 pages de Trets | Gaudes, Les Cauvets, Château Grand Boise | Introuvables à Trets ; Kirbon et Saint-Jean sont restés |
| 5 pages de Vitrolles | Font de Vère, Les Cadestaux, ZAC de la Gavotte, « Domaine de Fontblanche » → Fontblanche, « Le Village » → le vieux village | Les Cadestaux sont à Rognac et la Gavotte aux Pennes-Mirabeau ; Les Pinchinades, Liourat, La Frescoule, Anjoly et Estroublans sont bien à Vitrolles |

Les listes de quartiers déjà supprimées le matin même ne figurent pas ici. Après ce tri, les noms de lieux
restant sur les pages ville sont confirmés par la BAN ou l'IGN dans la bonne commune, ou ce sont des
repères présentés comme extérieurs à la commune. Limite : le tri automatique a écarté comme « non-lieux »
les noms contenant un mot générique (Zone, Mairie, Société…) ; une relecture humaine reste utile.
