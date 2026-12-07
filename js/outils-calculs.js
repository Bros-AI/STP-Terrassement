/*
 * Les calculateurs de quantités et de prix. Moteur : js/outils.js.
 *
 * Prix : P('libellé exact de tarifs.json'). Les rares prix qui ne sont pas dans la grille sont
 * dans INDICATIFS, avec le guide qui les publie ; tests/outils.test.mjs vérifie que le guide les
 * porte toujours. Un prix publié HT est converti en TTC (20 %).
 * Coefficients et densités : ceux des guides. Une hypothèse qui n'y est pas est écrite dans
 * « Comment c'est calculé ».
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./outils.js'));
    else root.StpOutilsCommun = factory(root.StpOutils);
})(typeof self !== 'undefined' ? self : globalThis, function (O) {
    'use strict';
    var nb = O.nb, pl = O.pluriel, ceil = Math.ceil;

    var T = {
        meuble: 'Terrassement terrain plat, sol meuble',
        pente: 'Terrassement terrain en pente',
        roche: 'Terrassement sol rocheux (BRH)',
        decaisse: 'Décaissement / mise à niveau',
        regle: 'Nivellement simple (réglage de surface)',
        decapage: 'Décapage de terre végétale (15 à 25 cm)',
        terre: 'Remblai en terre saine, fourni-livré',
        tv: 'Tout-venant 0/80, fourni-livré',
        semelle: 'Semelles filantes de fondation',
        ssMeuble: 'Excavation sous-sol, sol meuble',
        ssRoche: 'Excavation sous-sol, calcaire compact',
        evac10: 'Évacuation de déblais inertes, chargement + transport + ISDI, décharge à moins de 10 km',
        evac25: 'Évacuation de déblais inertes, décharge à 10 – 25 km',
        benne8: 'Benne 8 m³ posée et enlevée (Aix / Marseille)',
        trT: 'Tranchée 0,80 m en terre ordinaire',
        trR: 'Tranchée 0,80 m en sol calcaire / rocheux (BRH)',
        trC: 'Tranchée commune multi-réseaux',
        gnt: 'Couche de forme en grave 0/31,5 sur 20 cm, compactée',
        transport: 'Transport porte-engin aller-retour, engin jusqu\'à 5 t (moins de 30 km)',
        bordure: 'Bordures béton P1 / T2, posées',
        caniveau: 'Caniveau à grille, fourni et posé',
        enrobe: 'Enrobé à chaud noir, posé (hors préparation)',
        colore: 'Enrobé coloré, posé',
        drainant: 'Enrobé drainant, posé',
        bicouche: 'Goudronnage bicouche économique',
        paves: 'Pavés béton 8 cm carrossables, fournis et posés',
        desactive: 'Béton désactivé, fourni et posé',
        stabilise: 'Gravier stabilisé (dalle nid d\'abeille)',
        gravier: 'Gravier sur géotextile, fourni-posé',
        empierre: 'Empierrement concassé compacté',
        enroch: 'Enrochement fourni et posé, au m² de parement',
        mur: 'Mur de soutènement (enrochement, gabions, béton banché)',
        refection: 'Rabotage + réfection en enrobé'
    };

    var INDICATIFS = {
        terreVegetale: { min: 25, max: 45, ht: true, src: 'blog/prix-nivellement-terrain.html' },
        sable: { min: 25, max: 45, ht: true, src: 'blog/prix-remblai-terrain.html' },
        compactage: { min: 10, max: 25, ht: true, src: 'blog/prix-remblai-terrain.html' },
        geotextile: { min: 2, max: 5, src: 'blog/cour-gravier-empierrement-prix.html' },
        enrobeTonne: { min: 75, max: 110, ht: true, src: 'blog/enrobe-a-chaud-prix-tonne.html' },
        enrobeTonneCouleur: { min: 110, max: 170, ht: true, src: 'blog/enrobe-a-chaud-prix-tonne.html' },
        souche30: { min: 80, max: 150, src: 'blog/dessouchage-prix-souche.html' },
        souche80: { min: 250, max: 500, src: 'blog/dessouchage-prix-souche.html' },
        rogneur: { min: 50, max: 150, src: 'blog/dessouchage-prix-souche.html' },
        branchementEu: { min: 1500, max: 4000, src: 'blog/raccordement-tout-egout-prix.html' },
        etudeFiliere: { min: 400, max: 800, src: 'blog/prix-assainissement-non-collectif.html' },
        cuve3: { min: 3000, max: 5000, src: 'blog/recuperation-eau-pluie-prix.html' },
        cuve75: { min: 6000, max: 9000, src: 'blog/recuperation-eau-pluie-prix.html' },
        cuve10: { min: 7500, max: 11000, src: 'blog/recuperation-eau-pluie-prix.html' }
    };
    function I(k) { var p = INDICATIFS[k], c = p.ht ? 1.2 : 1; return { min: p.min * c, max: p.max * c }; }
    function fois(p, k) { return p && { min: p.min * k, max: p.max * k }; }

    var SOLS = [['sable', 'Sable'], ['grave', 'Tout-venant, grave'], ['vegetale', 'Terre végétale'], ['argile', 'Argile'], ['roche', 'Calcaire, roche']];
    var COEF = { sable: 1.10, grave: 1.15, vegetale: 1.25, argile: 1.30, roche: 1.50 };
    // Tonnes par m³ chargé (tableau du guide du cubage ; sable : hypothèse)
    var DENS = { sable: [1.5, 1.7], grave: [1.8, 2.0], vegetale: [1.3, 1.5], argile: [1.5, 1.8], roche: [2.2, 2.5] };
    var SOL3 = [['meuble', 'Terre, sol meuble'], ['argile', 'Argile'], ['roche', 'Calcaire, rocher']];
    var COEF3 = { meuble: 1.25, argile: 1.30, roche: 1.50 };
    var DIST = [['10', 'Moins de 10 km'], ['25', '10 à 25 km'], ['plus', 'Plus de 25 km']];
    var CAMIONS = [['6x4', 'Camion 6x4 (10 m³, 13 t)'], ['8x4', 'Camion 8x4 (15 m³, 17 t)'], ['semi', 'Semi-remorque benne (22 m³, 26 t)']];
    var CAM = { '6x4': [10, 13], '8x4': [15, 17], semi: [22, 26], benne8: [8, 10] };

    function evac(P, v, dist) { return dist === 'plus' ? null : { l: 'Évacuation en décharge', q: v, u: 'm³', prix: P(dist === '25' ? T.evac25 : T.evac10) }; }
    function terrasser(P, v, sol) { return { l: sol === 'roche' ? 'Terrassement au brise-roche' : 'Terrassement', q: v, u: 'm³', prix: P(sol === 'roche' ? T.roche : T.meuble) }; }
    function vide(x) { return { erreur: 'Entrez ' + (x || 'les dimensions') + ' pour lancer le calcul.' }; }
    function m3(x) { return nb(x) + ' m³'; }
    function t2(a, b) { return nb(a, a < 10 ? 1 : 0) + ' à ' + nb(b, b < 10 ? 1 : 0) + ' t'; }
    function sup(x) { return ceil(x - 1e-9); }
    function densite(sol) { return (DENS[sol][0] + DENS[sol][1]) / 2; }
    // Le volume ou le poids : le premier atteint. Compter le volume seul ferait rouler en surcharge.
    function voyages(vol, dens, cam) { return Math.max(sup(vol / CAM[cam][0]), sup(vol * dens / CAM[cam][1])); }
    var ASSURANCE = 'Notre contrat d’assurance couvre les murs de soutènement et les enrochements non liés jusqu’à 1,50 m de hauteur. Au-delà, l’ouvrage demande une étude et une couverture à vérifier avant signature ([mentions légales](mentions-legales.html)).';
    var DEMARCHES = '[assistant des démarches](assistant-demarches-travaux.html)';

    O.add([
        {
            id: 'cubage', famille: 'terrassement', page: 'blog/comment-calculer-volume-terrassement.html',
            titre: 'Calculateur de cubage et de foisonnement', court: 'Volume à creuser, volume à évacuer, voyages et budget',
            intro: 'Entrez la fouille et la nature du sol. Pour un terrain en pente, mettez la profondeur moyenne.',
            champs: [
                { id: 'L', l: 'Longueur (m)', v: 10 }, { id: 'l', l: 'Largeur (m)', v: 8 }, { id: 'p', l: 'Profondeur (m)', v: 0.4 },
                { id: 'sol', l: 'Nature du sol', o: SOLS, v: 'vegetale' }, { id: 'd', l: 'Distance de la décharge', o: DIST, v: '10' }
            ],
            calc: function (v, P) {
                var place = v.L * v.l * v.p, f = place * COEF[v.sol];
                if (!place) return vide();
                return {
                    lignes: [['Volume en place', m3(place)], ['Volume foisonné à évacuer (× ' + nb(COEF[v.sol], 2) + ')', m3(f)],
                        ['Voyages de camion', pl(voyages(f, densite(v.sol), '8x4'), 'voyage') + ' en 8x4, ou ' + nb(voyages(f, densite(v.sol), 'benne8'), 0) + ' en benne de 8 m³']],
                    postes: [terrasser(P, place, v.sol), evac(P, f, v.d)],
                    notes: v.d === 'plus' ? ['Au-delà de 25 km, l’évacuation se chiffre sur devis : elle n’est pas dans le budget.'] : ['Terrain plat et accessible : une pente ou un accès étroit font monter le prix.']
                };
            },
            methode: 'Volume en place = longueur × largeur × profondeur. Volume à évacuer = volume en place × coefficient de foisonnement : sable 1,10 ; grave 1,15 ; terre végétale 1,25 ; argile 1,30 ; roche 1,50. On creuse le volume en place, on évacue le volume foisonné : les deux prix au m³ ne s’appliquent pas au même volume. Voyages : selon le volume et le poids (17 t par 8x4, 10 t par benne de 8 m³).'
        },
        {
            id: 'foisonnement', famille: 'terrassement', page: 'blog/comment-calculer-volume-terrassement.html',
            titre: 'Convertisseur de foisonnement', court: 'Passer du m³ en place au m³ chargé ou compacté',
            intro: 'Un m³ de déblai n’est pas un m³ de benne, ni un m³ de remblai compacté. Convertissez dans les trois sens.',
            champs: [
                { id: 'v', l: 'Volume connu (m³)', v: 30 },
                { id: 'sens', l: 'Ce volume est', o: [['place', 'En place, dans le sol'], ['charge', 'Chargé, en benne'], ['compacte', 'Compacté, en remblai fini']], v: 'place' },
                { id: 'sol', l: 'Nature du sol', o: SOLS, v: 'argile', si: ['sens', 'place|charge'] }
            ],
            calc: function (v) {
                if (!v.v) return vide('le volume');
                var k = COEF[v.sol];
                if (v.sens === 'compacte') {
                    return { lignes: [['Matériau à commander, livré en vrac', nb(v.v / 0.9) + ' à ' + m3(v.v / 0.85)], ['Tassement retenu', '0,85 à 0,90']],
                        notes: ['Le compactage par couches de 20 à 30 cm fait perdre 10 à 15 % au volume livré.'] };
                }
                var place = v.sens === 'place' ? v.v : v.v / k, ch = place * k;
                return { lignes: [['Volume en place', m3(place)], ['Volume chargé (× ' + nb(k, 2) + ')', m3(ch)], ['Poids approximatif', t2(ch * DENS[v.sol][0], ch * DENS[v.sol][1])]] };
            },
            methode: 'Volume chargé = volume en place × coefficient de foisonnement du sol. Remblai compacté = volume livré × 0,85 à 0,90. Poids = volume chargé × densité du matériau en vrac (1,3 à 1,5 t/m³ pour la terre végétale, 1,5 à 1,8 pour l’argile humide, 1,8 à 2,0 pour la grave, 2,2 à 2,5 pour la roche concassée).'
        },
        {
            id: 'camions', famille: 'terrassement', page: 'blog/prix-evacuation-gravats.html',
            titre: 'Combien de camions pour évacuer ?', court: 'Nombre de voyages en 6x4, 8x4 ou semi-remorque',
            intro: 'Un camion est souvent limité par le poids avant de l’être par le volume. Le calcul vérifie les deux.',
            champs: [{ id: 'v', l: 'Volume en place (m³)', v: 60 }, { id: 'sol', l: 'Matériau', o: SOLS, v: 'argile' }, { id: 'c', l: 'Camion', o: CAMIONS, v: '8x4' }],
            calc: function (v) {
                if (!v.v) return vide('le volume');
                var f = v.v * COEF[v.sol], d = densite(v.sol);
                var n = voyages(f, d, v.c), parPoids = f * d / CAM[v.c][1] > f / CAM[v.c][0];
                return {
                    lignes: [['Volume chargé', m3(f)], ['Poids à transporter', 'environ ' + nb(f * d, 0) + ' t'], ['Voyages avec ce camion', pl(n, 'voyage')], ['Ce qui limite', parPoids ? 'le poids' : 'le volume de la benne'],
                        ['Avec les autres camions', CAMIONS.filter(function (c) { return c[0] !== v.c; }).map(function (c) { return nb(voyages(f, d, c[0]), 0) + ' en ' + c[0].replace('semi', 'semi-remorque'); }).join(', ')]],
                    notes: ['Un 8x4 a besoin d’un accès d’environ 3 m de large et d’un sol qui porte 32 t. Sinon, c’est le petit camion qui impose le nombre de rotations.']
                };
            },
            methode: 'Voyages = le plus grand des deux résultats, arrondi au-dessus : volume chargé ÷ volume de la benne, et poids ÷ charge utile. Charges utiles retenues : 13 t pour un 6x4 (26 t en charge), 17 t pour un 8x4 (32 t), 26 t pour un semi-remorque (44 t). Elles varient de 1 à 2 t d’un véhicule à l’autre.'
        },
        {
            id: 'evacuation', famille: 'terrassement', page: 'blog/prix-evacuation-gravats.html',
            titre: 'Coût d’évacuation des terres et gravats', court: 'Camion ou benne de 8 m³, selon le volume et la distance',
            intro: 'Terres et gravats inertes, chargement, transport et entrée en décharge (ISDI) compris.',
            champs: [{ id: 'v', l: 'Volume en place (m³)', v: 20 }, { id: 'sol', l: 'Matériau', o: SOLS, v: 'vegetale' }, { id: 'd', l: 'Distance de la décharge', o: DIST, v: '10' }],
            calc: function (v, P) {
                if (!v.v) return vide('le volume');
                var f = v.v * COEF[v.sol], n = voyages(f, densite(v.sol), 'benne8'), b = P(T.benne8);
                var r = { lignes: [['Volume foisonné à évacuer', m3(f)]], postes: [evac(P, f, v.d)], notes: [] };
                if (b) r.lignes.push(['Le même volume en bennes de 8 m³ posées', pl(n, 'benne') + ', ' + O.euros(n * b.min) + ' à ' + O.euros(n * b.max) + ' TTC']);
                if (v.d === 'plus') r.notes.push('Au-delà de 25 km, le transport se chiffre sur devis.');
                r.notes.push('Plâtre, bois, plastique ou terre polluée mélangés aux gravats changent de filière et de prix : triez avant de charger. Adresses et conditions : [où évacuer ses terres et gravats dans le 13](blog/ou-evacuer-terres-gravats-aix-marseille.html).');
                return r;
            },
            methode: 'Volume à évacuer = volume en place × foisonnement. Prix = volume foisonné × prix au m³ de la grille selon la distance. La benne posée est comptée à l’unité, avec 10 t au plus par benne : elle convient aux petits volumes et aux chantiers sans engin de chargement.'
        },
        {
            id: 'maison', famille: 'terrassement', page: 'blog/terrassement-maison-individuelle-guide.html',
            titre: 'Terrassement d’une maison : volume et budget', court: 'Terre-plein, vide sanitaire ou sous-sol',
            intro: 'Décapage, fouilles, évacuation et plateforme pour une maison de plain-pied ou à étage, hors fondations.',
            champs: [
                { id: 's', l: 'Surface au sol (m²)', v: 100 },
                { id: 't', l: 'Type de plancher bas', o: [['plein', 'Dalle sur terre-plein'], ['vs', 'Vide sanitaire'], ['ss', 'Sous-sol complet']], v: 'plein' },
                { id: 'sol', l: 'Nature du sol', o: SOL3, v: 'meuble' },
                { id: 'g', l: 'Terres gardées sur le terrain', o: [['0', 'Aucune'], ['0.5', 'La moitié'], ['1', 'Toutes']], v: '0' }
            ],
            calc: function (v, P) {
                if (!v.s) return vide('la surface');
                var c = Math.sqrt(v.s), emprise = (c + 2) * (c + 2), perim = 4.2 * c;
                var fouille = v.t === 'ss' ? emprise * 2.7 + perim * 0.6 * 0.4 : perim * 0.6 * 0.8 + (v.t === 'vs' ? emprise * 0.6 : 0), dec = emprise * 0.2;
                var f = (fouille * COEF3[v.sol] + dec * 1.25) * (1 - v.g);
                return {
                    lignes: [['Emprise terrassée (1 m de marge autour)', nb(emprise, 0) + ' m²'], ['Terre végétale décapée sur 20 cm', m3(dec)], ['Fouilles', m3(fouille)], ['Volume foisonné à évacuer', m3(f)]],
                    postes: [{ l: 'Décapage de la terre végétale', q: emprise, u: 'm²', d: 0, prix: P(T.decapage) },
                        v.t === 'ss' ? { l: 'Excavation du sous-sol', q: fouille, u: 'm³', prix: P(v.sol === 'roche' ? T.ssRoche : T.ssMeuble) } : terrasser(P, fouille, v.sol), evac(P, f, '10'), { l: 'Réglage et compactage de la plateforme', q: emprise, u: 'm²', d: 0, prix: P(T.regle) },
                        v.t === 'plein' ? { l: 'Grave 0/31,5 sur 20 cm sous la dalle', q: emprise, u: 'm²', d: 0, prix: P(T.gnt) } : null, { l: 'Transport de l’engin', q: 1, u: 'forfait', prix: P(T.transport) }],
                    notes: ['Fondations, dalle, étude de sol et remblais d’apport ne sont pas compris.', 'Sur argile, l’étude de sol fixe la profondeur des fouilles : le volume peut doubler.']
                };
            },
            methode: 'Maison supposée carrée, avec 1 m de marge de travail autour. Décapage sur 20 cm. Fouilles en rigole de 0,60 m × 0,80 m sous les murs (périmètre + 5 % de refends). Vide sanitaire : 0,60 m en pleine masse. Sous-sol : 2,70 m en pleine masse. Plateforme réglée, avec 20 cm de grave sous une dalle sur terre-plein. Foisonnement de 1,25 à 1,50 selon le sol, décharge à moins de 10 km.'
        },
        {
            id: 'piscine', famille: 'terrassement', page: 'blog/prix-terrassement-piscine-dimensions.html',
            titre: 'Terrassement d’une piscine : volume et prix', court: 'Coque ou béton, marge de travail comprise',
            intro: 'Le trou est plus grand que le bassin : le calcul ajoute la marge de travail et le lit de pose.',
            champs: [
                { id: 'L', l: 'Longueur du bassin (m)', v: 8 }, { id: 'l', l: 'Largeur du bassin (m)', v: 4 }, { id: 'p', l: 'Profondeur moyenne (m)', v: 1.5 },
                { id: 't', l: 'Type de piscine', o: [['coque', 'Coque polyester'], ['beton', 'Béton, blocs ou panneaux']], v: 'coque' },
                { id: 'sol', l: 'Nature du sol', o: SOL3, v: 'meuble' }, { id: 'e', l: 'Évacuer les terres', c: true, v: true }
            ],
            calc: function (v, P) {
                if (!(v.L * v.l * v.p)) return vide();
                var m = v.t === 'coque' ? 0.5 : 0.7, h = v.t === 'coque' ? 0.2 : 0.25;
                var place = (v.L + 2 * m) * (v.l + 2 * m) * (v.p + h), f = place * COEF3[v.sol], bassin = v.L * v.l;
                return {
                    lignes: [['Dimensions de la fouille', nb(v.L + 2 * m) + ' × ' + nb(v.l + 2 * m) + ' × ' + nb(v.p + h, 2) + ' m'], ['Volume à creuser', m3(place)], ['Volume foisonné', m3(f)], ['Vide à remblayer autour du bassin', 'environ ' + m3(place - bassin * (v.p + h))]],
                    postes: [terrasser(P, place, v.sol), v.e ? evac(P, f, '10') : null],
                    notes: ['Démarche pour un bassin de ' + nb(bassin) + ' m² : ' + (bassin <= 10 ? 'aucune, sauf secteur protégé.' : bassin <= 100 ? 'déclaration préalable, ou permis si l’abri dépasse 1,80 m.' : 'permis de construire.') + ' Voir l’' + DEMARCHES + '.', 'Passage étroit, évacuation à la mini-pelle : comptez 20 à 40 % de plus.']
                };
            },
            methode: 'Coque : 0,50 m de marge de chaque côté et 0,20 m de lit de gravier. Béton : 0,70 m de marge pour coffrer et 0,25 m pour le radier. Volume = longueur × largeur × profondeur de la fouille, parois droites. En sol qui ne tient pas, les parois se talutent et le volume augmente.'
        },
        {
            id: 'pente', famille: 'terrassement', page: 'blog/terrassement-terrain-en-pente.html',
            titre: 'Plateforme en terrain pentu : déblai et remblai', court: 'Volume, hauteur des talus, solution équilibrée',
            intro: 'Comparez la plateforme entièrement creusée et la plateforme équilibrée, où la terre du haut remblaie le bas.',
            champs: [
                { id: 'L', l: 'Longueur, en travers de la pente (m)', v: 12 }, { id: 'l', l: 'Largeur, dans le sens de la pente (m)', v: 10 },
                { id: 's', l: 'Pente du terrain (%)', v: 15, max: 60, aide: '15 % = 1,50 m de dénivelé sur 10 m' },
                { id: 'm', l: 'Solution', o: [['eq', 'Équilibrée : déblai = remblai'], ['deb', 'Tout en déblai']], v: 'eq' }, { id: 'sol', l: 'Nature du sol', o: SOL3, v: 'meuble' }
            ],
            calc: function (v, P) {
                if (!(v.L * v.l * v.s)) return vide();
                var H = v.l * v.s / 100, tout = v.L * v.l * H / 2, eq = tout / 4, place = v.m === 'eq' ? eq : tout, h = v.m === 'eq' ? H / 2 : H;
                return {
                    lignes: [['Dénivelé sous la plateforme', nb(H, 2) + ' m'], ['Déblai, solution équilibrée', m3(eq)], ['Déblai, tout creusé', m3(tout)],
                        ['Talus ou mur en amont', nb(h, 2) + ' m'], ['Talus ou mur en aval', v.m === 'eq' ? nb(h, 2) + ' m' : 'aucun']],
                    postes: [{ l: v.sol === 'roche' ? 'Terrassement au brise-roche' : 'Terrassement', q: place, u: 'm³', prix: P(v.sol === 'roche' ? T.roche : v.s > 8 ? T.pente : T.meuble) }, v.m === 'deb' ? evac(P, place * COEF3[v.sol], '10') : null],
                    notes: ['Le soutènement n’est pas compris.', v.m === 'eq' ? 'Une maison ne se fonde pas sur la partie remblayée sans étude : les fondations descendent au sol en place.' : 'Quatre fois plus de terre à creuser que la solution équilibrée, et tout à évacuer.'].concat(h > 1.5 ? [ASSURANCE] : [])
                };
            },
            methode: 'Terrain de pente régulière, plateforme horizontale. Tout en déblai : longueur × largeur × dénivelé ÷ 2. Équilibrée : la moitié amont est creusée, la moitié aval remblayée, soit un quart de ce volume. Les talus débordent de la plateforme et ajoutent de 10 à 30 % selon leur inclinaison.'
        },
        {
            id: 'brh', famille: 'terrassement', page: 'blog/prix-terrassement-rocheux-brh.html',
            titre: 'Brise-roche (BRH) : durée et coût', court: 'Selon la dureté du rocher',
            intro: 'Plus la roche est dure, moins l’engin produit : c’est le rendement qui fait le prix.',
            champs: [{ id: 'v', l: 'Volume de rocher en place (m³)', v: 40 },
                { id: 'd', l: 'Rocher', o: [['alt', 'Calcaire altéré, qui se défait'], ['comp', 'Calcaire compact'], ['mass', 'Roche massive']], v: 'comp' }, { id: 'e', l: 'Évacuer les blocs', c: true, v: true }],
            calc: function (v, P) {
                if (!v.v) return vide('le volume');
                var r = { alt: [10, 15], comp: [5, 10], mass: [3, 6] }[v.d], f = v.v * 1.5;
                return {
                    lignes: [['Rendement de l’engin', r[0] + ' à ' + r[1] + ' m³ par heure'], ['Durée de brise-roche', nb(v.v / r[1] / 7) + ' à ' + nb(v.v / r[0] / 7) + ' jours de 7 h'], ['Volume foisonné', m3(f)]],
                    postes: [{ l: 'Terrassement au brise-roche', q: v.v, u: 'm³', prix: P(T.roche) }, v.e ? evac(P, f, '10') : null],
                    notes: [{ alt: 'Rocher altéré : visez le bas de la fourchette.', comp: 'Calcaire compact : milieu de la fourchette.', mass: 'Roche massive : haut de la fourchette.' }[v.d] + ' Seul un sondage à la pelle dit à quelle profondeur commence le rocher.']
                };
            },
            methode: 'Rendements indicatifs de notre guide : 10 à 15 m³/h en calcaire altéré, 5 à 10 en calcaire compact, 3 à 6 en roche massive. Foisonnement de 1,5. Prix de la grille pour un terrassement en sol rocheux, brise-roche compris.'
        },
        {
            id: 'terre-vegetale', famille: 'terrassement', page: 'blog/prix-decapage-terre-vegetale.html',
            titre: 'Terre végétale à rapporter', court: 'Volume et poids pour un jardin ou un gazon',
            intro: 'La terre livrée se tasse : il faut en commander un peu plus que le volume fini.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 200 }, { id: 'u', l: 'Usage', o: [['15', 'Gazon (15 cm)'], ['30', 'Massifs, potager (30 cm)'], ['60', 'Arbustes, haie (60 cm)'], ['x', 'Autre épaisseur']], v: '15' },
                { id: 'e', l: 'Épaisseur finie (cm)', v: 20, si: ['u', 'x'] }],
            calc: function (v) {
                var e = v.u === 'x' ? v.e : +v.u;
                if (!(v.s * e)) return vide('la surface');
                var fini = v.s * e / 100, cde = fini * 1.15;
                return { lignes: [['Volume fini', m3(fini)], ['Volume à commander (+ 15 %)', m3(cde)], ['Poids', t2(cde * 1.3, cde * 1.5)], ['Livraison', pl(voyages(cde, 1.4, '8x4'), 'voyage') + ' en 8x4']],
                    postes: [{ l: 'Terre végétale fournie, livrée et réglée', q: cde, u: 'm³', prix: I('terreVegetale') }],
                    notes: ['Si vous construisez, gardez la terre de votre décapage : c’est la moins chère.'] };
            },
            methode: 'Volume fini = surface × épaisseur. On ajoute 15 % pour le tassement. Densité en vrac : 1,3 à 1,5 t/m³. Prix publié HT dans notre guide du nivellement, converti en TTC.'
        },
        {
            id: 'dessouchage', famille: 'terrassement', page: 'blog/dessouchage-prix-souche.html',
            titre: 'Prix d’un dessouchage ou d’un arrachage de haie', court: 'Par souche et par diamètre',
            intro: 'Mesurez le diamètre de la souche au ras du sol, pas celui du tronc à hauteur d’homme.',
            champs: [{ id: 'm', l: 'Méthode', o: [['rogne', 'Rognage (la souche est broyée sur place)'], ['arr', 'Arrachage à la pelle (racines enlevées)']], v: 'rogne' },
                { id: 'a', l: 'Souches de moins de 30 cm', v: 0 }, { id: 'b', l: 'Souches de 30 à 50 cm', v: 3 }, { id: 'c', l: 'Souches de 50 à 80 cm', v: 0 },
                { id: 'h', l: 'Haie à arracher (m)', v: 0, si: ['m', 'arr'], aide: 'Comptée à un pied par mètre' },
                { id: 'ess', l: 'Essence', o: [['pin', 'Pin, cyprès'], ['chene', 'Chêne'], ['oliv', 'Olivier'], ['autre', 'Autre']], v: 'pin' }],
            calc: function (v, P) {
                var n = v.a + v.b + v.c, pieds = v.m === 'arr' ? Math.round(v.h) : 0;
                if (!(n + pieds)) return vide('le nombre de souches');
                var postes = v.m === 'rogne'
                    ? [{ l: 'Souches de moins de 30 cm', q: v.a, u: 'u', prix: I('souche30') }, { l: 'Souches de 30 à 50 cm', q: v.b, u: 'u', prix: P('Rognage de souche, Ø 30 à 50 cm') }, { l: 'Souches de 50 à 80 cm', q: v.c, u: 'u', prix: I('souche80') }, { l: 'Déplacement du rogneur', q: 1, u: 'forfait', prix: I('rogneur') }]
                    : [{ l: 'Souches arrachées à la pelle', q: n, u: 'u', prix: P('Arrachage de souche à la pelle (engin déjà sur place)') },
                        { l: 'Haie : mini-pelle 1,5 à 3 t avec chauffeur', q: ceil(pieds / 40), u: 'jour', prix: P('Mini-pelle 1,5 à 3 t, avec chauffeur') }, { l: 'Transport de l’engin', q: 1, u: 'forfait', prix: P(T.transport) }];
                return { lignes: [['Souches', nb(n, 0)]].concat(pieds ? [['Pieds de haie', nb(pieds, 0)]] : []), postes: postes,
                    notes: [{ pin: 'Pin et cyprès : racines étalées près de la surface, la galette sort bien à la pelle.', chene: 'Chêne : il peut repartir de souche. Arrachage conseillé avant une construction ou un gazon.', oliv: 'Olivier : il se transplante. Faites-le sortir en motte plutôt que de le broyer.', autre: 'L’essence change la profondeur des racines, donc le temps passé.' }[v.ess],
                        'Au-delà de 80 cm de diamètre : sur devis. Évacuation et rebouchage non compris.'] };
            },
            methode: 'Prix par souche selon le diamètre, plus le déplacement du matériel. Haie : un pied par mètre et environ 40 pieds arrachés par jour à la mini-pelle (hypothèse pour une haie courante de cyprès ou de laurier).'
        },
        {
            id: 'nivellement', famille: 'terrassement', page: 'blog/prix-nivellement-terrain.html',
            titre: 'Nivellement et création de plateforme', court: 'Réglage, décaissement, évacuation et grave',
            intro: 'Pour une terrasse, un garage, un abri ou un terrain à aplanir.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 100 }, { id: 'e', l: 'Épaisseur moyenne à enlever (cm)', v: 20, aide: '0 pour un simple réglage' }, { id: 'sol', l: 'Nature du sol', o: SOL3.slice(0, 2), v: 'meuble' },
                { id: 'ev', l: 'Évacuer les terres', c: true, v: true }, { id: 'g', l: 'Ajouter 20 cm de grave 0/31,5 compactée', c: true, v: true }, { id: 't', l: 'Compter le transport de la mini-pelle', c: true, v: true }],
            calc: function (v, P) {
                if (!v.s) return vide('la surface');
                var place = v.s * v.e / 100, f = place * COEF3[v.sol];
                return { lignes: [['Terre enlevée', m3(place)], ['Volume foisonné', m3(f)]],
                    postes: [{ l: 'Réglage de surface', q: v.s, u: 'm²', d: 0, prix: P(T.regle) }, { l: 'Décaissement', q: place, u: 'm³', prix: P(T.decaisse) }, v.ev ? evac(P, f, '10') : null, v.g ? { l: 'Grave 0/31,5 sur 20 cm', q: v.s, u: 'm²', d: 0, prix: P(T.gnt) } : null, v.t ? { l: 'Transport de l’engin', q: 1, u: 'forfait', prix: P(T.transport) } : null] };
            },
            methode: 'Décaissement = surface × épaisseur moyenne. Mesurez l’épaisseur en plusieurs points et prenez la moyenne : sur un terrain bombé ou en pente, un seul point fausse tout. Sol rocheux : voir le [calculateur de brise-roche](blog/prix-terrassement-rocheux-brh.html#outil-brh).'
        },
        {
            id: 'remblai', famille: 'terrassement', page: 'blog/prix-remblai-terrain.html',
            titre: 'Remblai autour d’une piscine ou de fondations', court: 'Volume à commander, tassement compris',
            intro: 'Le vide à combler fait le tour de l’ouvrage : entrez son périmètre, pas sa surface.',
            champs: [{ id: 'p', l: 'Périmètre de l’ouvrage (m)', v: 24 }, { id: 'l', l: 'Largeur du vide (m)', v: 0.6 }, { id: 'h', l: 'Hauteur à remblayer (m)', v: 1.5 },
                { id: 'm', l: 'Matériau', o: [['tv', 'Tout-venant 0/80'], ['terre', 'Terre saine'], ['site', 'Terre du chantier, déjà sur place'], ['drain', 'Gravier drainant']], v: 'tv' }],
            calc: function (v, P) {
                if (!(v.p * v.l * v.h)) return vide();
                var fini = (v.p + 4 * v.l) * v.l * v.h, liv = fini / 0.875, notes = ['Compactez par couches de 20 à 30 cm, sans pousser fort contre une paroi récente.'];
                if (v.m === 'drain') notes = ['Le gravier drainant se chiffre sur devis. Il se tasse peu : commandez le volume fini.'];
                if (v.m === 'site') notes.push('Argile et terre végétale se tassent longtemps : à éviter sous une plage de piscine ou une terrasse.');
                return { lignes: [['Volume fini', m3(fini)], ['Volume nécessaire en vrac', m3(v.m === 'drain' ? fini : liv)]],
                    postes: v.m === 'drain' ? undefined : [v.m === 'site' ? null : { l: v.m === 'tv' ? 'Tout-venant 0/80 fourni-livré' : 'Terre saine fournie-livrée', q: liv, u: 'm³', prix: P(v.m === 'tv' ? T.tv : T.terre) }, { l: 'Mise en œuvre et compactage', q: fini, u: 'm³', prix: I('compactage') }],
                    notes: notes };
            },
            methode: 'Volume = (périmètre + 4 angles) × largeur × hauteur. Le volume livré est divisé par 0,875, le milieu du tassement de 0,85 à 0,90. Compactage : prix publié HT dans notre guide du remblai, converti en TTC.'
        }
    ]);

    var REVET = [
        ['Gravier sur géotextile', 'gravier', '5 à 10 ans', 10, 'Ratissage et recharge'],
        ['Bicouche (gravillonnage)', 'bicouche', '8 à 12 ans', 10, 'Faible, rives à reprendre'],
        ['Gravier stabilisé (nid d’abeille)', 'stabilise', '10 à 15 ans', 10, 'Recharge ponctuelle'],
        ['Enrobé noir à chaud', 'enrobe', '15 à 25 ans', 10, 'Très faible'],
        ['Enrobé coloré', 'colore', '15 à 25 ans', 10, 'Très faible'],
        ['Pavés béton 8 cm', 'paves', '25 à 40 ans', 15, 'Joints à désherber'],
        ['Béton désactivé', 'desactive', '20 à 30 ans', 15, 'Très faible']
    ];
    function preparation(P, s, e) {
        var dec = s * e / 100;
        return [{ l: 'Décaissement sur ' + nb(e, 0) + ' cm', q: dec, u: 'm³', prix: P(T.decaisse) }, { l: 'Évacuation des terres', q: dec * 1.25, u: 'm³', prix: P(T.evac10) }, { l: 'Grave 0/31,5 sur 20 cm, compactée', q: s, u: 'm²', d: 0, prix: P(T.gnt) }];
    }

    O.add([
        {
            id: 'prix-enrobe', famille: 'enrobe', page: 'blog/prix-enrobe-m2.html',
            titre: 'Calculateur de prix d’enrobé au m²', court: 'Fourniture, pose, préparation et bordures',
            intro: 'L’enrobé posé ne fait qu’une partie du budget : cochez la préparation si le sol n’a pas déjà sa couche de grave.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 100 }, { id: 't', l: 'Enrobé', o: [['enrobe', 'Noir à chaud'], ['colore', 'Coloré (beige, rouge, ocre)'], ['drainant', 'Drainant'], ['bicouche', 'Bicouche (sans enrobé)']], v: 'enrobe' },
                { id: 'b', l: 'Bordures (m)', v: 0 }, { id: 'p', l: 'Préparation complète : décaissement, évacuation, 20 cm de grave', c: true, v: true }],
            calc: function (v, P) {
                if (!v.s) return vide('la surface');
                var n = { enrobe: 'Enrobé noir posé, 5 cm', colore: 'Enrobé coloré posé', drainant: 'Enrobé drainant posé', bicouche: 'Bicouche' }[v.t];
                var r = { lignes: [], postes: (v.p ? preparation(P, v.s, 25) : []).concat([{ l: n, q: v.s, u: 'm²', d: 0, prix: P(T[v.t]) }, { l: 'Bordures béton P1 ou T2', q: v.b, u: 'm', prix: P(T.bordure) }]), notes: [] };
                var a = 0, b = 0;
                r.postes.forEach(function (p) { if (p.prix) { a += p.q * p.prix.min; b += p.q * p.prix.max; } });
                if (b) r.lignes.push(['Prix au m², tout compris', nb(a / v.s, 0) + ' à ' + nb(b / v.s, 0) + ' € TTC']);
                if (v.t !== 'bicouche') r.lignes.push(['Enrobé nécessaire en 5 cm', nb(v.s * 0.1175) + ' t']);
                if (v.s < 50) r.notes.push('Sous 50 m², l’amenée du matériel pèse lourd : le prix au m² part vers le haut de la fourchette.');
                return r;
            },
            methode: 'Préparation : décaissement de 25 cm, évacuation avec foisonnement de 1,25, grave 0/31,5 sur 20 cm. Enrobé de 5 cm. Densité compactée de 2,35 t/m³. Caniveaux, raccords et passage étroit sont en plus.'
        },
        {
            id: 'tonnage-enrobe', famille: 'enrobe', page: 'blog/enrobe-a-chaud-prix-tonne.html',
            titre: 'Tonnage d’enrobé à chaud', court: 'Tonnes par surface et par épaisseur',
            intro: 'Entrez la surface et l’épaisseur finie, après compactage.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 100 }, { id: 'e', l: 'Épaisseur finie (cm)', v: 5, max: 30 }, { id: 'p', l: 'Perte (%)', v: 3, max: 20 }, { id: 't', l: 'Enrobé', o: [['n', 'Noir'], ['c', 'Coloré']], v: 'n' }],
            calc: function (v) {
                if (!(v.s * v.e)) return vide();
                var t = v.s * v.e / 100 * 2.35 * (1 + v.p / 100);
                return { lignes: [['Tonnage à commander', nb(t) + ' t'], ['Poids au m²', nb(v.e * 23.5, 0) + ' kg'], ['Surface couverte par tonne', nb(100 / (v.e * 2.35)) + ' m²'], ['Camions', pl(sup(t / 17), 'voyage') + ' en 8x4']],
                    postes: [{ l: 'Enrobé pris en centrale, sans pose', q: t, u: 't', prix: I(v.t === 'n' ? 'enrobeTonne' : 'enrobeTonneCouleur') }],
                    notes: ['Ce montant est la fourniture seule. La pose, l’accrochage et le compactage se lisent dans le [prix de l’enrobé au m²](blog/prix-enrobe-m2.html).'] };
            },
            methode: 'Tonnage = surface × épaisseur × 2,35 t/m³, plus la perte (joints, bords). 5 cm d’épaisseur pèsent donc environ 118 kg au m². Prix départ centrale publiés HT dans le guide, convertis en TTC.'
        },
        {
            id: 'gnt', famille: 'enrobe', page: 'blog/cour-gravier-empierrement-prix.html',
            titre: 'Grave 0/31,5 (GNT) : volume et tonnage', court: 'Sous allée, cour, dalle ou terrasse',
            intro: 'La grave perd du volume au compactage : le calcul donne la quantité à commander.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 80 }, { id: 'e', l: 'Épaisseur compactée (cm)', v: 20, max: 80 }],
            calc: function (v, P) {
                if (!(v.s * v.e)) return vide();
                var c = v.s * v.e / 100;
                return { lignes: [['Volume compacté', m3(c)], ['Volume à commander (× 1,15)', m3(c * 1.15)], ['Tonnage', 'environ ' + nb(c * 2.1, 0) + ' t'], ['Livraison', pl(sup(c * 2.1 / 17), 'voyage') + ' en 8x4'], ['Couches à compacter', nb(sup(v.e / 20), 0) + (v.e > 20 ? ', de 20 cm au plus' : '')]],
                    postes: [{ l: 'Grave 0/31,5 compactée sur ' + nb(v.e, 0) + ' cm', q: v.s, u: 'm²', d: 0, prix: fois(P(T.gnt), v.e / 20) }],
                    notes: ['Repères : 15 à 20 cm pour des piétons, 20 à 30 cm pour des voitures, 40 cm et plus pour des camions.'] };
            },
            methode: 'Volume compacté = surface × épaisseur. Volume livré = volume compacté × 1,15. Tonnage sur la base de 2,1 t par m³ compacté (ordre de grandeur pour une grave calcaire). Le prix de la grille vaut pour 20 cm ; il est ramené à votre épaisseur en proportion.'
        },
        {
            id: 'comparateur-revetements', famille: 'enrobe', page: 'blog/revetement-allee-carrossable.html',
            titre: 'Comparateur de revêtements', court: 'Enrobé, bicouche, pavés, stabilisé, béton',
            intro: 'Le budget de chaque revêtement pour votre surface, et ceux que la pente exclut.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 80 }, { id: 'p', l: 'Pente (%)', v: 3, max: 40 }, { id: 'g', l: 'Compter 20 cm de grave compactée dessous', c: true, v: true }],
            calc: function (v, P) {
                if (!v.s) return vide('la surface');
                var g = v.g ? P(T.gnt) : { min: 0, max: 0 };
                return { tableau: { titre: 'Comparaison des revêtements', tete: ['Revêtement', 'Budget TTC', 'Durée de vie', 'Entretien', 'Sur votre pente'],
                    lignes: REVET.map(function (x) {
                        var p = P(T[x[1]]), ok = v.p < x[3] || (x[3] === 15 && v.p <= 15) ? 'Adapté' : x[3] === 15 ? 'Avec paliers ou lacets' : v.p <= 15 && x[1] === 'enrobe' ? 'Grenaillé seulement' : 'Déconseillé';
                        return [x[0], p && g ? O.euros(v.s * (p.min + g.min)) + ' à ' + O.euros(v.s * (p.max + g.max)) : 'non disponible', x[2], x[4], ok];
                    }) }, notes: ['Décaissement, évacuation et bordures en plus, les mêmes pour tous.'].concat(v.p > 15 ? ['Au-delà de 15 %, une rampe droite est à éviter.'] : []) };
            },
            methode: 'Budget = surface × (prix posé de la grille + grave sur 20 cm si la case est cochée). Le gravier comprend déjà une partie de sa préparation. Durées de vie et limites de pente de 10 et 15 % : celles de nos guides.'
        },
        {
            id: 'bordures', famille: 'enrobe', page: 'bordures-caniveaux-aix-en-provence.html',
            titre: 'Bordures : longueur et prix', court: 'P1, T2 et caniveaux',
            intro: 'Entrez les dimensions de l’allée et les côtés à border.',
            champs: [{ id: 'L', l: 'Longueur de l’allée (m)', v: 20 }, { id: 'c', l: 'Côtés à border', o: [['2', 'Les deux longueurs'], ['1', 'Une longueur'], ['4', 'Tout le tour']], v: '2' }, { id: 'l', l: 'Largeur (m)', v: 3.5, si: ['c', '4'] },
                { id: 't', l: 'Type', o: [['p1', 'P1 : jardin, allée de piétons'], ['t2', 'T2 : voirie, trottoir'], ['pav', 'Pavés posés en bordure']], v: 'p1' }, { id: 'k', l: 'Caniveau à grille (m)', v: 0 }],
            calc: function (v, P) {
                var ml = v.c === '4' ? 2 * (v.L + v.l) : v.L * v.c, pav = v.t === 'pav';
                if (!ml) return vide();
                return { lignes: [['Longueur à border', nb(ml) + ' m'], pav ? ['Pavés de 20 cm posés en long (+ 5 %)', nb(sup(ml * 5 * 1.05), 0)] : ['Bordures de 1 m à commander (+ 5 % de coupes)', nb(sup(ml * 1.05), 0)]],
                    postes: pav && !v.k ? undefined : [pav ? null : { l: 'Bordures posées sur semelle béton', q: ml, u: 'm', prix: P(T.bordure) }, { l: 'Caniveau à grille', q: v.k, u: 'm', prix: P(T.caniveau) }],
                    notes: [{ t2: 'La T2 va au bord d’une voie. Prévoyez des bordures abaissées devant les portails.', p1: 'La P1 tient les bords d’une allée. Elle n’arrête pas un véhicule.', pav: 'La pose de pavés en bordure se chiffre sur devis.' }[v.t]] };
            },
            methode: 'Longueur selon les côtés choisis, plus 5 % pour les coupes. Pose sur semelle béton avec solin, comprise dans le prix de la grille.'
        },
        {
            id: 'pente-allee', famille: 'enrobe', page: 'blog/amenagement-allee-carrossable.html',
            titre: 'Calcul de pente d’une allée', court: 'En %, en degrés, et ce qu’elle permet',
            intro: 'Mesurez la longueur à plat et la différence de niveau entre les deux bouts.',
            champs: [{ id: 'L', l: 'Longueur à plat (m)', v: 12 }, { id: 'h', l: 'Dénivelé (cm)', v: 60 }],
            calc: function (v) {
                if (!v.L) return vide('la longueur');
                var p = v.h / v.L, n = 'ok', t = 'Tous les revêtements conviennent.';
                if (p < 1) { n = 'attention'; t = 'Trop plat : l’eau risque de stagner. Visez 2 %.'; }
                else if (p > 15) { n = 'non'; t = 'Au-delà de 15 % : paliers ou lacets. Une rampe droite est à éviter.'; }
                else if (p >= 10) { n = 'attention'; t = 'Pente forte : enrobé grenaillé, pavés rainurés ou béton désactivé.'; }
                return { verdict: t, niveau: n, lignes: [['Pente', nb(p) + ' %'], ['Angle', nb(Math.atan(p / 100) * 180 / Math.PI) + '°'], ['Dénivelé à donner pour 2 %', nb(v.L * 2) + ' cm'], ['Dévers de 2 % vers le côté', '7 cm pour 3,50 m de large']],
                    notes: p >= 10 ? ['Coupez l’eau avec un caniveau en haut, en bas, et tous les 15 à 20 m.'] : [] };
            },
            methode: 'Pente (%) = dénivelé ÷ longueur à plat × 100. Les limites de 10 et 15 % sont celles de notre guide des allées carrossables.'
        },
        {
            id: 'largeur-allee', famille: 'enrobe', page: 'blog/amenagement-allee-carrossable.html',
            titre: 'Largeur et virage d’une allée', court: 'Voiture, camion ou engin de secours',
            intro: 'Un virage demande plus de largeur qu’une ligne droite : l’arrière du véhicule coupe à l’intérieur.',
            champs: [{ id: 'v', l: 'Véhicule le plus gros', o: [['voit', 'Voiture'], ['util', 'Utilitaire, camionnette'], ['cam', 'Camion de livraison, toupie'], ['sec', 'Engin de secours (pompiers)']], v: 'voit' }, { id: 'R', l: 'Rayon intérieur du virage (m)', v: 6, aide: 'Mesuré du centre du virage au bord intérieur' }, { id: 'x', l: 'Deux véhicules doivent se croiser', c: true, v: false }],
            calc: function (v) {
                if (!v.R) return vide('le rayon du virage');
                // Empattement et porte-à-faux avant, largeur hors tout, rayon intérieur minimal
                var V = { voit: [3.6, 1.8, 3.5, 3.5], util: [4.8, 2.1, 5, 3.5], cam: [7, 2.55, 8, 3.5], sec: [0, 2.5, 11, 3] }[v.v], large, n = 'ok';
                if (v.v === 'sec') large = V[3] + (v.R < 50 ? 15 / v.R : 0);
                else large = Math.max(V[3], Math.sqrt(Math.pow(v.R + V[1], 2) + V[0] * V[0]) - v.R + 0.6);
                var ok = v.R >= V[2];
                if (!ok) n = 'non';
                return { verdict: ok ? 'Le virage passe, avec ' + nb(large, 1) + ' m de largeur.' : 'Virage trop serré : il faut un rayon intérieur d’au moins ' + nb(V[2]) + ' m, ou une manœuvre.', niveau: n,
                    lignes: [['Largeur en ligne droite', v.x ? (v.v === 'voit' ? '5 m' : v.v === 'util' ? '5,50 m' : '6 m') : nb(V[3]) + ' m'], ['Largeur dans le virage', ok ? nb(large, 1) + ' m pour un véhicule' : 'manœuvre'], ['Rayon intérieur minimal', nb(V[2]) + ' m']],
                    notes: v.v === 'sec' ? ['Valeurs de l’arrêté du 31 janvier 1986 pour une voie engins : 3 m de large hors stationnement, rayon intérieur de 11 m, surlargeur de 15 ÷ R, pente sous 15 %, hauteur libre de 3,50 m, portance de 13 t. Cet arrêté vise des immeubles collectifs. Pour une maison, le PLU, le plan de prévention incendie et les pompiers du département fixent la règle.'] : ['Ajoutez une aire de retournement si l’allée finit en cul-de-sac.'] };
            },
            methode: 'Véhicules courants : la largeur balayée vient du rayon intérieur, de la largeur du véhicule et de la distance entre l’essieu arrière et le pare-chocs avant (3,60 m pour une voiture, 4,80 m pour un utilitaire, 7 m pour un camion), plus 0,60 m de marge. Ce sont des gabarits moyens : vérifiez la fiche du véhicule. Engin de secours : règle de la voie engins.'
        },
        {
            id: 'parking', famille: 'enrobe', page: 'blog/cour-enrobe-prix.html',
            titre: 'Coût d’un parking : surface, places et budget', court: 'Places en bataille ou en créneau, finition enrobé',
            intro: 'Pour un parking privé, d’entreprise ou de copropriété.',
            champs: [{ id: 'n', l: 'Nombre de places', v: 10 }, { id: 'd', l: 'Disposition', o: [['2', 'Bataille, deux rangées face à face'], ['1', 'Bataille, une rangée'], ['c', 'Créneau, le long d’une voie']], v: '2' },
                { id: 'a', l: 'dont places pour personnes handicapées', v: 1 }, { id: 'b', l: 'Bordures (m)', v: 0 }],
            calc: function (v, P) {
                if (!v.n) return vide('le nombre de places');
                var pmr = Math.min(Math.round(v.a), v.n), std = v.n - pmr, s, dim;
                if (v.d === 'c') { s = (std * 5 + pmr * 7) * (2.3 + 3.5); dim = '5 × 2,30 m et voie de 3,50 m'; }
                else { var front = std * 2.5 + pmr * 3.3; s = front * 5 + (v.d === '2' ? front / 2 : front) * 5.5; dim = '2,50 × 5 m et allée de 5,50 m'; }
                return { lignes: [['Surface totale', nb(s, 0) + ' m²'], ['Surface par place', nb(s / v.n, 0) + ' m²'], ['Dimensions retenues', dim], ['Places adaptées', '3,30 × 5 m au moins']],
                    postes: preparation(P, s, 26).concat([{ l: 'Enrobé noir', q: s, u: 'm²', d: 0, prix: P(T.enrobe) }, { l: 'Bordures T2', q: v.b, u: 'm', prix: P(T.bordure) }]),
                    notes: ['Parking ouvert au public : déclaration préalable de 10 à 49 places, permis d’aménager à partir de 50. Voir l’' + DEMARCHES + '.', 'Marquage, éclairage et gestion des eaux de pluie en plus.'] };
            },
            methode: 'Surface = places + allée de circulation (5,50 m en bataille, 3,50 m en créneau), sans les accès. Préparation : décaissement de 26 cm, 20 cm de grave, enrobé pour des voitures. Des camions demandent 40 à 60 cm de grave et une étude.'
        },
        {
            id: 'geotextile', famille: 'enrobe', page: 'blog/chemin-acces-carrossable.html',
            titre: 'Géotextile : surface avec recouvrements', court: 'Nombre de lés et m² à acheter',
            intro: 'Les lés se recouvrent : on achète plus que la surface à couvrir.',
            champs: [{ id: 'L', l: 'Longueur (m)', v: 50 }, { id: 'l', l: 'Largeur (m)', v: 3.5 }, { id: 'r', l: 'Largeur du rouleau', o: [['1', '1 m'], ['2', '2 m'], ['4', '4 m'], ['5', '5 m'], ['6', '6 m']], v: '2' }, { id: 'o', l: 'Recouvrement (cm)', v: 20, max: 60 }, { id: 'b', l: 'Remontée sur les bords (cm)', v: 10, max: 60 }],
            calc: function (v) {
                var o = v.o / 100, r = +v.r, W = v.l + 2 * v.b / 100;
                if (!(v.L * v.l)) return vide();
                var n = Math.max(1, sup((W - o) / (r - o))), m2 = n * r * v.L;
                return { lignes: [['Nombre de lés', nb(n, 0) + ' de ' + nb(v.L) + ' m'], ['Géotextile à acheter', nb(m2, 0) + ' m²'], ['Surface du chemin', nb(v.L * v.l, 0) + ' m²'], ['Surplus', nb((m2 / (v.L * v.l) - 1) * 100, 0) + ' %']],
                    postes: [{ l: 'Géotextile fourni et posé', q: m2, u: 'm²', d: 0, prix: I('geotextile') }], notes: ['Un surplus élevé ? Essayez une autre largeur de rouleau.', 'Sur sol très mou, augmentez le recouvrement.'] };
            },
            methode: 'Lés posés dans le sens de la longueur. Nombre de lés = (largeur + remontées − recouvrement) ÷ (largeur du rouleau − recouvrement), arrondi au-dessus.'
        },
        {
            id: 'refection-chemin', famille: 'enrobe', page: 'blog/reparer-chemin-acces-ravine.html',
            titre: 'Budget de réfection d’un chemin abîmé', court: 'Nids-de-poule, ornières, ravines',
            intro: 'Choisissez l’état du chemin : la solution suit le dégât, pas l’inverse.',
            champs: [{ id: 'L', l: 'Longueur abîmée (m)', v: 60 }, { id: 'l', l: 'Largeur (m)', v: 3 }, { id: 'e', l: 'État', o: [['1', 'Surface irrégulière, petits trous'], ['2', 'Ornières et nids-de-poule'], ['3', 'Raviné, structure emportée']], v: '2' },
                { id: 'f', l: 'Finition', o: [['grave', 'Grave compactée'], ['bi', 'Bicouche'], ['en', 'Enrobé']], v: 'grave' }, { id: 'k', l: 'Caniveaux en travers (nombre)', v: 1 }],
            calc: function (v, P) {
                var s = v.L * v.l;
                if (!s) return vide();
                var p = [{ l: 'Réglage et reprofilage', q: s, u: 'm²', d: 0, prix: P(T.regle) }];
                if (v.e === '3' || (v.e === '2' && v.f !== 'grave')) p.push({ l: 'Couche de forme en grave sur 20 cm', q: s, u: 'm²', d: 0, prix: P(T.gnt) });
                if (v.e !== '1' && v.f === 'grave') p.push({ l: 'Empierrement concassé compacté', q: s, u: 'm²', d: 0, prix: P(T.empierre) });
                if (v.f === 'bi') p.push({ l: 'Bicouche', q: s, u: 'm²', d: 0, prix: P(T.bicouche) });
                if (v.f === 'en') p.push({ l: 'Enrobé noir', q: s, u: 'm²', d: 0, prix: P(T.enrobe) });
                p.push({ l: 'Caniveaux à grille', q: v.k * v.l, u: 'm', prix: P(T.caniveau) });
                return { lignes: [['Surface reprise', nb(s, 0) + ' m²']], postes: p, notes: ['Sans évacuation de l’eau (fossé, dévers, caniveau), la réparation repart au premier gros orage.'] };
            },
            methode: 'Petits trous : réglage, puis la finition. Ornières : réglage et nouvelle couche de grave. Ravines : 20 cm de grave pour refaire la structure, puis la finition. Prix de la grille au m².'
        }
    ]);

    return { T: T, INDICATIFS: INDICATIFS, I: I, SOLS: SOLS, SOL3: SOL3, COEF: COEF, COEF3: COEF3, DENS: DENS, evac: evac, vide: vide, m3: m3, t2: t2, sup: sup, voyages: voyages, densite: densite, ASSURANCE: ASSURANCE, DEMARCHES: DEMARCHES };
});
