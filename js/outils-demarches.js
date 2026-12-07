/*
 * Assistants de démarches et listes de contrôle. Moteur : js/outils.js.
 *
 * Règles vérifiées le 7 décembre 2026 sur Légifrance et Service-Public : code de l'urbanisme
 * (R421-2, R421-3, R421-9, R421-11, R421-12, R421-19, R421-20, R421-23, R421-27 à R421-29,
 * R431-8, R431-14), code de l'environnement (R554-1 à R554-35), code de la construction
 * (L132-5 à L132-7, R132-3 à R132-7), arrêté du 7 septembre 2009 (ANC). Un numéro de cerfa ou un
 * seuil qui change se corrige ici, une seule fois.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./outils.js'), require('./outils-calculs.js'));
    else factory(root.StpOutils, root.StpOutilsCommun);
})(typeof self !== 'undefined' ? self : globalThis, function (O, C) {
    'use strict';
    var nb = O.nb, SP = 'https://www.service-public.gouv.fr/particuliers/vosdroits/';
    var CERFA = {
        dpc: ['16702', 'Déclaration préalable, constructions et travaux', SP + 'R2028'],
        dpa: ['16703', 'Déclaration préalable, installations et aménagements', SP + 'R1995'],
        pcmi: ['13406', 'Permis de construire une maison individuelle', SP + 'R11637'],
        pa: ['16297', 'Permis d’aménager', SP + 'R21378'],
        pd: ['13405', 'Permis de démolir', SP + 'R1980'],
        doc: ['13407', 'Déclaration d’ouverture de chantier', SP + 'R1976'],
        daact: ['13408', 'Déclaration d’achèvement des travaux', SP + 'R1978'],
        voirie: ['14023', 'Permission de voirie', 'https://entreprendre.service-public.gouv.fr/vosdroits/F23509']
    };
    function lien(k) { var c = CERFA[k]; return '[cerfa ' + c[0] + ' : ' + c[1] + '](' + c[2] + ')'; }
    var PROTEGE = 'Le terrain est en secteur protégé';
    var AIDE_P = 'Abords d’un monument historique, site patrimonial remarquable, site inscrit ou classé. La mairie ou le Géoportail de l’urbanisme le disent.';
    var VERIF = 'Règles nationales vérifiées le 7 décembre 2026. Le PLU, un plan de prévention des risques ou un lotissement peuvent demander plus : appelez le service d’urbanisme avant de commencer.';
    var DELAI = { dp: ['1 mois', '2 mois'], pcmi: ['2 mois', '3 mois'], pa: ['3 mois', '4 mois'], pd: ['2 mois', '3 mois'] };

    // Affouillement ou exhaussement du sol : R421-23 f, R421-19 k, R421-20.
    function terrassement(h, s, prot, pc) {
        if (pc) return 'pc';
        if (h <= 2 || s < 100) return 'rien';
        if (prot || s >= 20000) return 'pa';
        return 'dpa';
    }

    O.add([
        {
            id: 'autorisation', famille: 'demarches', page: 'blog/autorisation-terrassement-declaration-prealable.html',
            titre: 'Mon terrassement demande-t-il une autorisation ?', court: 'Seuils de 2 m et 100 m², secteur protégé, permis',
            intro: 'Deux mesures suffisent : la hauteur ou la profondeur la plus forte, et la surface du sol modifié.',
            champs: [{ id: 'h', l: 'Plus grande hauteur de déblai ou de remblai (m)', v: 1.5 }, { id: 's', l: 'Surface modifiée (m²)', v: 150 }, { id: 'pc', l: 'Le terrassement sert un permis de construire accordé', c: true, v: false }, { id: 'p', l: PROTEGE, c: true, v: false, aide: AIDE_P }, { id: 'i', l: 'Le terrain est en zone inondable', c: true, v: false }],
            calc: function (v) {
                if (!v.h || !v.s) return C.vide('la hauteur et la surface');
                var k = terrassement(v.h, v.s, v.p, v.pc), d = v.p ? 1 : 0, r = { lignes: [], notes: [] };
                r.verdict = { rien: 'Aucune formalité d’urbanisme.', pc: 'Couvert par le permis de construire.', dpa: 'Déclaration préalable.', pa: 'Permis d’aménager.' }[k];
                r.niveau = { rien: 'ok', pc: 'ok', dpa: 'attention', pa: 'non' }[k];
                r.lignes.push(['Pourquoi', k === 'rien' ? (v.h <= 2 ? nb(v.h, 2) + ' m : il faut dépasser 2 m' : nb(v.s, 0) + ' m² : il faut au moins 100 m²') : k === 'pc' ? 'le permis comprend les terrassements nécessaires' : k === 'dpa' ? 'plus de 2 m sur 100 m² ou plus' : v.p ? 'plus de 2 m sur 100 m² ou plus, en secteur protégé' : 'plus de 2 m sur 2 hectares ou plus']);
                if (k === 'dpa') r.lignes.push(['Formulaire', lien('dpa')], ['Instruction', DELAI.dp[0]]);
                if (k === 'pa') r.lignes.push(['Formulaire', lien('pa')], ['Instruction', DELAI.pa[d]]);
                if (v.p && k === 'rien') r.notes.push('Près d’un monument ou dans un site protégé, d’autres travaux liés (mur, clôture, accès) peuvent demander un dossier. Interrogez la mairie avant de creuser.');
                if (v.i) r.notes.push('Zone inondable : le plan de prévention peut interdire un remblai. Un remblai dans le lit majeur d’un cours d’eau se déclare en préfecture dès 400 m².');
                r.notes.push('Dans tous les cas, déclarez les travaux aux réseaux avant de creuser : [assistant DT-DICT](assistant-dt-dict.html).', VERIF);
                return r;
            },
            methode: 'Code de l’urbanisme, articles R. 421-19 k, R. 421-20 et R. 421-23 f : les deux seuils se cumulent. Moins de 100 m², ou 2 m au plus : pas de dossier. Le tableau de ce guide donne les textes.'
        },
        {
            id: 'cerfa', famille: 'demarches', page: 'assistant-demarches-travaux.html',
            titre: 'Quel cerfa pour mes travaux ?', court: 'Le formulaire, les pièces à joindre et le délai',
            intro: 'Choisissez les travaux : l’assistant donne la démarche, le formulaire officiel et les pièces.',
            champs: [
                { id: 't', l: 'Mes travaux', large: true, o: [['terr', 'Creuser, remblayer, faire une plateforme'], ['pisc', 'Piscine'], ['clot', 'Clôture ou mur de clôture'], ['mur', 'Mur de soutènement'], ['maison', 'Maison neuve'], ['allee', 'Allée, cour, parking'], ['acces', 'Entrée de garage sur la rue (bateau)'], ['demo', 'Démolition'], ['anc', 'Fosse, micro-station']], v: 'pisc' },
                { id: 'h', l: 'Hauteur ou profondeur la plus forte (m)', v: 1.5, si: ['t', 'terr'] }, { id: 's', l: 'Surface modifiée (m²)', v: 150, si: ['t', 'terr'] },
                { id: 'b', l: 'Surface du bassin (m²)', v: 32, si: ['t', 'pisc'] }, { id: 'a', l: 'Abri de plus de 1,80 m de haut', c: true, v: false, si: ['t', 'pisc'] },
                { id: 'hc', l: 'Hauteur de la clôture ou du mur (m)', v: 1.8, si: ['t', 'clot'] }, { id: 'pl', l: 'La commune soumet les clôtures à déclaration', o: [['?', 'Je ne sais pas'], ['o', 'Oui'], ['n', 'Non']], v: '?', si: ['t', 'clot'] },
                { id: 'n', l: 'Nombre de places ouvertes au public', v: 0, si: ['t', 'allee'], aide: '0 pour une allée ou une cour de maison' },
                { id: 'pd', l: 'La commune impose le permis de démolir', o: [['?', 'Je ne sais pas'], ['o', 'Oui'], ['n', 'Non']], v: '?', si: ['t', 'demo'] },
                { id: 'p', l: PROTEGE, c: true, v: false, aide: AIDE_P }
            ],
            calc: function (v) {
                var d = v.p ? 1 : 0, r = { lignes: [], listes: [], notes: [] }, dos = null, pieces = [], apres = [];
                function rien(t) { r.verdict = t; r.niveau = 'ok'; }
                function dp(k, p) { dos = k; r.verdict = 'Déclaration préalable.'; r.niveau = 'attention'; r.lignes.push(['Formulaire', lien(k)], ['Instruction', DELAI.dp[d]]); pieces = p; apres.push('À la fin : ' + lien('daact')); }
                function permis(k, n, p) { dos = k; r.verdict = n + '.'; r.niveau = 'non'; r.lignes.push(['Formulaire', lien(k)], ['Instruction', DELAI[k][d]]); pieces = p; if (k !== 'pd') apres.push('Au démarrage : ' + lien('doc'), 'À la fin : ' + lien('daact')); }
                var VUE = 'DP6, DP7, DP8 : insertion du projet, photo de près, photo de loin, si le projet se voit de la rue ou en secteur protégé';
                var DP1 = 'DP1 : plan de situation du terrain, toujours demandé';

                if (v.t === 'terr') {
                    var k = terrassement(v.h, v.s, v.p, false);
                    if (k === 'rien') rien('Aucune formalité d’urbanisme sous ces seuils.');
                    else if (k === 'dpa') dp('dpa', [DP1, 'DP9 : plan du terrain avant travaux', 'DP10 : croquis et plan coté dans les trois dimensions']);
                    else permis('pa', 'Permis d’aménager', ['PA1 : plan de situation', 'Notice, plan de l’état actuel et plan du projet, selon la liste du formulaire']);
                } else if (v.t === 'pisc') {
                    if (!v.b) return C.vide('la surface du bassin');
                    if (v.b > 100 || (v.a && v.b > 10)) permis('pcmi', 'Permis de construire', ['PCMI1 : plan de situation', 'PCMI2 : plan de masse coté', 'PCMI3 : coupe du terrain et de la construction', 'PCMI4 : notice descriptive', 'PCMI5 : façades et toitures', 'PCMI6 à PCMI8 : insertion et photos']);
                    else if (v.b > 10 || v.p || v.a) dp('dpc', [DP1, 'DP2 : plan de masse coté', 'DP3 : coupe, car le profil du terrain change', VUE]);
                    else rien('Aucune formalité jusqu’à 10 m².');
                    apres.push('Taxe d’aménagement et taxe foncière : la piscine se déclare aussi aux impôts');
                } else if (v.t === 'clot') {
                    if (!v.hc) return C.vide('la hauteur');
                    if (v.p || v.pl === 'o' || v.hc >= 2) { dp('dpc', [DP1, 'DP2 : plan de masse, avec l’emplacement et la longueur', 'DP4 ou DP5 : dessin de la clôture, hauteur et matériaux', VUE]); if (v.hc >= 2 && !v.p && v.pl !== 'o') r.notes.push('Le seuil de 2 m vise les murs. Pour un grillage, la décision de la commune compte.'); }
                    else if (v.pl === '?') { r.verdict = 'À vérifier en mairie : beaucoup de communes soumettent les clôtures à déclaration préalable.'; r.niveau = 'attention'; r.lignes.push(['Si la mairie dit oui', lien('dpc')]); }
                    else rien('Aucune formalité sous 2 m.');
                    r.notes.push('Hauteur et aspect autorisés : [règles des murs et clôtures](mur-cloture-regles-hauteur.html).');
                } else if (v.t === 'mur') {
                    if (v.p) dp('dpc', [DP1, 'DP2 : plan de masse coté', 'DP3 : coupe du terrain', VUE]);
                    else rien('Aucune formalité pour un vrai mur de soutènement, quelle que soit sa hauteur.');
                    r.notes.push('Un mur qui dépasse des terres retenues devient aussi une clôture : voir les [règles des murs et clôtures](mur-cloture-regles-hauteur.html).');
                } else if (v.t === 'maison') {
                    permis('pcmi', 'Permis de construire', ['PCMI1 : plan de situation', 'PCMI2 : plan de masse coté en trois dimensions', 'PCMI3 : coupe du terrain et de la construction', 'PCMI4 : notice décrivant le terrain et le projet', 'PCMI5 : façades et toitures', 'PCMI6 : insertion dans le paysage', 'PCMI7 et PCMI8 : photos de près et de loin', 'Attestation du SPANC, si la maison n’est pas au tout-à-l’égout']);
                    r.notes.push('Architecte obligatoire au-delà de 150 m² de surface de plancher.');
                } else if (v.t === 'allee') {
                    if (v.n >= 50 || (v.n > 0 && v.p)) permis('pa', 'Permis d’aménager', ['PA1 : plan de situation', 'Notice, plan de l’état actuel et plan du projet, selon la liste du formulaire']);
                    else if (v.n >= 10) dp('dpa', [DP1, 'DP9 : plan du terrain avant travaux', 'DP10 : croquis et plan coté']);
                    else if (v.p) { r.verdict = 'À vérifier en mairie : en secteur protégé, une allée peut demander un dossier.'; r.niveau = 'attention'; }
                    else rien('Aucune formalité nationale pour une allée ou une cour de maison.');
                    r.notes.push('Le PLU peut limiter les surfaces imperméables. Une nouvelle entrée sur la rue demande une permission de voirie.');
                } else if (v.t === 'acces') {
                    r.verdict = 'Permission de voirie, à demander au gestionnaire de la route.'; r.niveau = 'attention';
                    r.lignes.push(['Formulaire', lien('voirie')], ['Réponse', '2 mois au plus ; sans réponse, c’est un refus']);
                    pieces = ['Plan de situation', 'Plan coté de l’entrée, du trottoir et du portail', 'Photos de la rue'];
                    r.notes.push('Gestionnaire : la mairie ou la Métropole dans les rues de la commune, le Département sur une route départementale.');
                } else if (v.t === 'demo') {
                    if (v.p || v.pd === 'o') permis('pd', 'Permis de démolir', ['PD1 : plan de situation', 'PD2 : plan de masse avec les constructions à démolir et à garder', 'PD3 : photo du bâtiment et de ses abords']);
                    else if (v.pd === '?') { r.verdict = 'À vérifier en mairie : chaque commune décide si elle impose le permis de démolir.'; r.niveau = 'attention'; r.lignes.push(['Si la mairie dit oui', lien('pd')]); }
                    else rien('Pas de permis de démolir dans cette commune, hors secteur protégé.');
                    r.notes.push('Démolition suivie d’une construction : la demande peut se faire dans le même dossier que le permis de construire. Voir la [liste avant démolition](blog/permis-demolir-guide.html#outil-checklist-demolition).');
                } else {
                    r.verdict = 'Pas de cerfa d’urbanisme pour l’assainissement seul : le dossier va au SPANC.'; r.niveau = 'attention';
                    r.notes.push('Pièces à réunir : [dossier SPANC](dossier-spanc-assainissement.html).');
                }
                if (pieces.length) r.listes.push({ titre: 'Pièces à joindre', items: pieces });
                if (dos) {
                    r.listes.push({ titre: 'Après l’accord', items: ['Affichez le panneau sur le terrain : les voisins ont 2 mois pour contester'].concat(apres) });
                    if (dos !== 'pd') r.notes.push('Besoin d’un texte de présentation ? [Générateur de notice descriptive](notice-descriptive-declaration-prealable.html).');
                } else if (apres.length) r.listes.push({ titre: 'Ensuite', items: apres });
                r.notes.push(VERIF);
                return r;
            },
            methode: 'Formulaires en vigueur selon Service-Public, relus en novembre 2026. Le lien mène à la fiche officielle, qui porte toujours la dernière version du cerfa. Pièces DP : notice officielle 51434. Le service instructeur a un mois pour réclamer une pièce manquante.'
        },
        {
            id: 'mur-cloture', famille: 'demarches', page: 'mur-cloture-regles-hauteur.html',
            titre: 'Mur ou clôture : ai-je le droit ?', court: 'Hauteur, déclaration préalable, étude de sol',
            intro: 'Un mur qui retient des terres et un mur de clôture n’ont pas les mêmes règles.',
            champs: [{ id: 't', l: 'L’ouvrage', o: [['s', 'Retient des terres (soutènement)'], ['c', 'Sépare deux terrains, ou le terrain de la rue'], ['2', 'Les deux : retient et dépasse']], v: 'c' }, { id: 'h', l: 'Hauteur totale, côté le plus bas (m)', v: 1.8 }, { id: 'd', l: 'Hauteur qui dépasse des terres retenues (m)', v: 1, si: ['t', '2'] },
                { id: 'pl', l: 'La commune soumet les clôtures à déclaration', o: [['?', 'Je ne sais pas'], ['o', 'Oui'], ['n', 'Non']], v: '?', si: ['t', 'c|2'] }, { id: 'a', l: 'Sol argileux, talus haut ou maison au-dessus', c: true, v: false, si: ['t', 's|2'] }, { id: 'p', l: PROTEGE, c: true, v: false, aide: AIDE_P }],
            calc: function (v) {
                if (!v.h) return C.vide('la hauteur');
                var clo = v.t !== 's', hc = v.t === '2' ? v.d : v.h, ret = v.t === 'c' ? 0 : v.t === '2' ? Math.max(0, v.h - v.d) : v.h, r = { lignes: [], notes: [] };
                if (v.p) { r.verdict = 'Déclaration préalable, quelle que soit la hauteur.'; r.niveau = 'attention'; }
                else if (!clo) { r.verdict = 'Aucune formalité pour un mur de soutènement, quelle que soit sa hauteur.'; r.niveau = 'ok'; }
                else if (v.pl === 'o' || hc >= 2) { r.verdict = 'Déclaration préalable' + (hc >= 2 ? ' : un mur de 2 m ou plus se déclare partout.' : ' : la commune l’a décidé.'); r.niveau = 'attention'; }
                else if (v.pl === '?') { r.verdict = 'Sous 2 m, tout dépend de la commune : demandez si les clôtures sont soumises à déclaration.'; r.niveau = 'attention'; }
                else { r.verdict = 'Aucune formalité sous 2 m.'; r.niveau = 'ok'; }
                if (clo) r.lignes.push(['Hauteur comptée comme clôture', nb(hc, 2) + ' m']);
                if (ret) r.lignes.push(['Hauteur de terres retenues', nb(ret, 2) + ' m'], ['Étude de sol', ret > 1.5 || v.a ? 'fortement recommandée (mission G2)' : 'à voir selon le sol']);
                if (r.niveau === 'attention') r.lignes.push(['Formulaire', lien('dpc')], ['Instruction', v.p ? '2 mois' : '1 mois']);
                if (ret) r.notes.push('Aucun texte national ne fixe une hauteur à partir de laquelle l’étude de sol devient obligatoire pour un mur. Le plan de prévention des risques, l’assureur ou le bureau d’études peuvent l’exiger.');
                if (ret > 1.5) r.notes.push(C.ASSURANCE);
                if (clo) r.notes.push('Le PLU fixe souvent une hauteur maximale plus basse que 2 m, et la part de mur plein. À défaut de règle locale, le Code civil (article 663) parle de 2,60 m entre voisins, ou 3,20 m dans une commune de 50 000 habitants et plus.');
                if (v.t === '2') r.notes.push('Pour un ouvrage mixte, la règle la plus stricte s’applique : montrez une coupe à la mairie.');
                r.notes.push(VERIF);
                return r;
            },
            methode: 'Code de l’urbanisme : soutènement dispensé (R. 421-3 a) hors secteur protégé ; mur de 2 m ou plus, déclaration préalable (R. 421-9 e) ; clôture, déclaration en secteur protégé ou si la commune l’a décidé (R. 421-12). Pour un mur mixte, la réponse ministérielle n° 759 du 2 septembre 2025 renvoie à la fonction réelle de l’ouvrage.'
        },
        {
            id: 'cloture', famille: 'demarches', page: 'mur-cloture-regles-hauteur.html',
            titre: 'Clôture rigide sur muret : les quantités', court: 'Panneaux, poteaux, parpaings et béton',
            intro: 'Panneaux de 2,50 m sur muret en parpaings de 20 cm. Les quantités pour consulter, sans prix : notre grille n’a pas de ligne pour la clôture.',
            champs: [{ id: 'L', l: 'Longueur totale (m)', v: 30 }, { id: 'p', l: 'Portail et portillon (m)', v: 4.5 }, { id: 'a', l: 'Nombre d’angles', v: 2 }, { id: 'm', l: 'Muret', o: [['0', 'Sans muret'], ['20', '20 cm (1 rang)'], ['40', '40 cm (2 rangs)'], ['60', '60 cm (3 rangs)']], v: '40' }, { id: 'g', l: 'Hauteur des panneaux (m)', v: 1.2, max: 3 }],
            calc: function (v) {
                var l = v.L - v.p;
                if (!(l > 0)) return C.vide('une longueur plus grande que le portail');
                var pan = C.sup(l / 2.5), r = [['Hauteur finie', nb(v.m / 100 + v.g, 2) + ' m'], ['Longueur à clôturer', nb(l) + ' m'], ['Panneaux de 2,50 m', nb(pan, 0)], ['Poteaux', nb(pan + 1 + (v.p ? 1 : 0), 0) + ', dont ' + nb(v.a, 0) + ' d’angle']];
                if (v.m !== '0') r.push(['Parpaings 20 × 20 × 50', nb(C.sup(l * v.m / 100 * 10 * 1.05), 0)], ['Béton de semelle, 40 × 25 cm', C.m3(l * 0.1)], ['Fouille de semelle, 40 × 50 cm', C.m3(l * 0.2)]);
                else r.push(['Béton de scellement', C.m3((pan + 1) * 0.04)]);
                return { lignes: r, notes: ['Muret et panneaux comptent ensemble dans la hauteur autorisée : vérifiez-la avant de commander.'] };
            },
            methode: 'Panneaux = longueur hors portail ÷ 2,50 m, arrondi au-dessus. Un poteau de plus que de panneaux, plus un au portail. 10 parpaings au m², 5 % de casse. Semelle de 40 × 25 cm au fond d’une fouille de 50 cm. Sans muret : 40 litres de béton par poteau.'
        },
        {
            id: 'notice', famille: 'demarches', page: 'notice-descriptive-declaration-prealable.html',
            titre: 'Générateur de notice descriptive', court: 'Un texte prêt à relire pour votre dossier',
            intro: 'Remplissez ce que vous savez : le texte s’écrit dessous. Rien n’est envoyé, tout reste dans votre navigateur.',
            champs: [
                { id: 'n', l: 'Nature du projet', large: true, o: [['plateforme', 'Plateforme de terrain'], ['piscine', 'Piscine enterrée'], ['allee', 'Allée ou cour'], ['mur', 'Mur de soutènement'], ['maison', 'Accès et abords d’une maison']], v: 'plateforme' },
                { id: 'c', l: 'Commune', t: true, ph: 'Bouc-Bel-Air' }, { id: 'ref', l: 'Référence cadastrale', t: true, ph: 'section AB, n° 123' }, { id: 'S', l: 'Surface du terrain (m²)', v: 800 }, { id: 'pe', l: 'Pente du terrain', o: [['plat', 'Plat'], ['faible', 'Pente faible'], ['forte', 'Pente forte']], v: 'faible' },
                { id: 'veg', l: 'Végétation actuelle', t: true, ph: 'garrigue, deux pins, un olivier' }, { id: 'vo', l: 'Voisinage', t: true, ph: 'maisons individuelles, murets de pierre' },
                { id: 's', l: 'Surface des travaux (m²)', v: 120 }, { id: 'd', l: 'Déblai maximal (m)', v: 1 }, { id: 'r', l: 'Remblai maximal (m)', v: 1 },
                { id: 'mat', l: 'Matériaux et couleurs', t: true, ph: 'pierre calcaire, grave claire' }, { id: 'eau', l: 'Eaux de pluie', o: [['inf', 'Infiltrées sur le terrain'], ['ret', 'Retenues puis infiltrées'], ['res', 'Vers le réseau pluvial, avec accord']], v: 'inf' }, { id: 'te', l: 'Terres', o: [['site', 'Gardées sur le terrain'], ['evac', 'Excédent évacué en installation autorisée']], v: 'evac' }, { id: 'arb', l: 'Plantations prévues', t: true, ph: 'trois oliviers, haie de lauriers-tins' }
            ],
            calc: function (v) {
                function ou(x, d) { x = (x || '').trim(); return x || '[' + d + ']'; }
                var nom = { plateforme: 'l’aménagement d’une plateforme', piscine: 'la construction d’une piscine enterrée', allee: 'l’aménagement d’une allée et d’une cour', mur: 'la construction d’un mur de soutènement', maison: 'l’aménagement de l’accès et des abords d’une maison' }[v.n];
                var haut = Math.max(v.d, v.r), t = [
                    'NOTICE DESCRIPTIVE DU PROJET', '', '1. Le terrain et ses abords',
                    'Le terrain est situé à ' + ou(v.c, 'commune') + ', cadastré ' + ou(v.ref, 'section et numéro') + ', pour une surface de ' + nb(v.S, 0) + ' m². ' + { plat: 'Il est plat.', faible: 'Il présente une pente faible.', forte: 'Il présente une pente marquée.' }[v.pe] + ' La végétation actuelle se compose de : ' + ou(v.veg, 'végétation') + '. Les abords sont constitués de : ' + ou(v.vo, 'voisinage') + '.', '',
                    '2. Le projet', 'Le projet porte sur ' + nom + '. Les travaux concernent ' + nb(v.s, 0) + ' m² de terrain.', '',
                    '3. Les mouvements de terre', 'La hauteur maximale de déblai est de ' + nb(v.d, 2) + ' m et celle de remblai de ' + nb(v.r, 2) + ' m par rapport au terrain naturel. ' + (v.te === 'site' ? 'Les terres sont réemployées sur le terrain, sans apport ni évacuation.' : 'Les terres réemployables restent sur le terrain ; l’excédent est évacué vers une installation autorisée.') + ' Les talus sont réglés et végétalisés.', '',
                    '4. Matériaux et couleurs', 'Les matériaux visibles sont : ' + ou(v.mat, 'matériaux et couleurs') + '. Ils sont choisis en accord avec les constructions voisines.', '',
                    '5. Eaux de pluie', { inf: 'Les eaux de pluie sont infiltrées sur le terrain, sans rejet chez les voisins ni sur la voie.', ret: 'Les eaux de pluie sont retenues sur le terrain puis infiltrées, sans rejet chez les voisins ni sur la voie.', res: 'Les eaux de pluie sont dirigées vers le réseau pluvial, avec l’accord de son gestionnaire.' }[v.eau], '',
                    '6. Végétation', 'Les arbres existants hors de l’emprise des travaux sont conservés et protégés pendant le chantier. Plantations prévues : ' + ou(v.arb, 'plantations, ou « aucune »') + '.'];
                return { texte: t.join('\n'), notes: ['Relisez chaque phrase : la notice vous engage. Supprimez ce qui n’est pas vrai et remplacez les crochets.'].concat(haut > 2 && v.s >= 100 ? ['Plus de 2 m sur 100 m² ou plus : ce terrassement demande une autorisation. Voir l’[assistant](blog/autorisation-terrassement-declaration-prealable.html#outil-autorisation).'] : []) };
            },
            methode: 'Plan inspiré de l’article R. 431-8 du code de l’urbanisme, qui décrit la notice du permis de construire (pièce PCMI4) : état du terrain, projet, matériaux, végétation, accès. Pour une déclaration préalable, une notice (DP11) n’est exigée que dans certains secteurs protégés ; ailleurs, elle aide le service instructeur à comprendre.'
        },
        {
            id: 'dt-dict', famille: 'demarches', page: 'assistant-dt-dict.html',
            titre: 'Assistant DT-DICT', court: 'Qui déclare, quand, et les réflexes avant de creuser',
            intro: 'Dites qui creuse et quand : l’assistant donne les étapes dans l’ordre, avec les dates.',
            champs: [{ id: 'q', l: 'Qui creuse ?', o: [['ent', 'Une entreprise'], ['moi', 'Moi-même']], v: 'ent' }, { id: 'j', l: 'Début des travaux dans (jours)', v: 30 }, { id: 'dt', l: 'La DT est déjà faite', c: true, v: false }, { id: 'pl', l: 'Les plans reçus sont sur le chantier', c: true, v: false }, { id: 'ma', l: 'Les réseaux sont tracés au sol', c: true, v: false }, { id: 'tr', l: 'La tranchée dépasse 1,30 m de profondeur', c: true, v: false }],
            calc: function (v) {
                var moi = v.q === 'moi', min = moi ? 9 : v.dt ? 7 : 16, r = { lignes: [], notes: [] };
                r.verdict = v.j >= min + 2 ? 'Le délai est tenable : lancez la déclaration maintenant.' : v.j >= min ? 'Le délai est juste : déclarez aujourd’hui.' : 'Trop tard pour cette date : il faut ' + min + ' jours au moins, hors jours fériés. Décalez le chantier.';
                r.niveau = v.j >= min + 2 ? 'ok' : v.j >= min ? 'attention' : 'non';
                r.lignes = moi ? [['Déclaration', 'DT-DICT conjointe, faite par vous'], ['Réponse des réseaux', '9 jours en ligne']] : [['DT', 'faite par vous, le client : réponse en 9 jours en ligne'], ['DICT', 'faite par l’entreprise : réponse en 7 jours en ligne']];
                r.lignes.push(['Validité', 'à refaire si les travaux ne commencent pas sous 3 mois']);
                r.listes = [{ titre: 'Les étapes, dans l’ordre', items: [
                    moi ? 'Dessinez la zone de travaux sur [declarermonchantier.fr](https://declarermonchantier.fr), gratuit pour un particulier' : (v.dt ? 'DT faite : transmettez les réponses à l’entreprise' : 'Faites la DT sur [declarermonchantier.fr](https://declarermonchantier.fr) ou sur le [guichet unique](https://www.reseaux-et-canalisations.ineris.fr)'),
                    moi ? 'Attendez la réponse de chaque exploitant de la liste' : 'L’entreprise dépose la DICT et attend chaque réponse',
                    'Pas de réponse : relancez par lettre recommandée. L’exploitant a 2 jours ouvrés. Ne creusez pas tant qu’un réseau sensible (gaz, électricité) n’a pas répondu',
                    v.pl ? 'Plans sur le chantier : fait' : 'Imprimez les plans reçus et gardez-les près de l’engin',
                    v.ma ? 'Traçage au sol : fait, à protéger pendant le chantier' : 'Faites tracer les réseaux au sol, dans la zone et à moins de 2 m. C’est à la charge du client',
                    'Près d’un réseau, finissez à la main ou par aspiration'].concat(v.tr ? ['Plus de 1,30 m de profondeur : si la largeur ne dépasse pas les deux tiers de la profondeur, la tranchée doit être blindée avant que quelqu’un y descende'] : []) },
                { titre: 'Les couleurs du traçage', items: ['Rouge : électricité, éclairage', 'Jaune : gaz, hydrocarbures', 'Bleu : eau potable', 'Marron : eaux usées et pluviales', 'Vert : télécom, fibre', 'Violet : chauffage ou froid urbain', 'Orange : produits chimiques', 'Blanc : emprise des travaux', 'Rose : zone où plusieurs réseaux se mêlent'] },
                { titre: 'Si un réseau est touché', items: ['Arrêtez l’engin et éloignez tout le monde', 'Gaz : pas de flamme ni de téléphone à côté, appelez le 18 ou le 112 puis l’urgence gaz 0 800 47 33 33', 'Prévenez l’exploitant, son numéro est sur la réponse à la DICT', 'Ne rebouchez pas'] }];
                r.notes = ['Les jours fériés ne comptent pas. Déclaration papier : 15 jours pour une DT, 9 pour une DICT.', 'Une déclaration oubliée coûte jusqu’à 1 500 € d’amende, plus la réparation du réseau.'];
                return r;
            },
            methode: 'Code de l’environnement, articles R. 554-1 à R. 554-35. Avec une entreprise, on compte la DT (9 jours) puis la DICT (7 jours). Si la même personne décide et creuse, une déclaration conjointe suffit, au délai de la DT. Couleurs : norme NF P 98-332, reprise par le guide officiel.'
        },
        {
            id: 'spanc', famille: 'demarches', page: 'dossier-spanc-assainissement.html',
            titre: 'Mon dossier SPANC est-il complet ?', court: 'Les pièces du projet et les deux contrôles',
            intro: 'Cochez ce que vous avez déjà. La liste de ce qui manque s’affiche dessous.',
            champs: [{ id: 'c', l: 'Le cas', large: true, o: [['neuf', 'Maison neuve, avec permis de construire'], ['rehab', 'Remplacement d’une vieille fosse'], ['vente', 'Mise aux normes après un achat']], v: 'neuf' },
                { id: 'f', l: 'Formulaire du SPANC rempli', c: true, v: false }, { id: 's', l: 'Plan de situation', c: true, v: true }, { id: 'm', l: 'Plan de masse avec maison, filière, limites, puits et arbres', c: true, v: false }, { id: 'e', l: 'Étude de filière, avec le test de perméabilité', c: true, v: false }, { id: 'p', l: 'Nombre de pièces principales et plan des niveaux', c: true, v: false }, { id: 'a', l: 'Fiche d’agrément de la micro-station ou du filtre', c: true, v: false }, { id: 'r', l: 'Accord écrit pour un rejet (fossé, cours d’eau)', c: true, v: false }],
            calc: function (v) {
                var L = [['f', 'Formulaire du SPANC : demandez-le au service de votre commune'], ['s', 'Plan de situation : cadastre.gouv.fr, gratuit'], ['m', 'Plan de masse à l’échelle : maison, filière, limites, puits, arbres, pente'], ['e', 'Étude de filière : beaucoup de SPANC la demandent. Vérifiez avec le vôtre'], ['p', 'Nombre de pièces principales : il fixe la taille de l’installation'], ['a', 'Fiche d’agrément : seulement pour une micro-station ou un filtre agréé'], ['r', 'Accord de rejet : seulement si l’eau traitée ne peut pas s’infiltrer']];
                var m = L.filter(function (x) { return !v[x[0]]; }), bloc = m.filter(function (x) { return x[0] !== 'a' && x[0] !== 'r'; });
                return { verdict: bloc.length ? O.pluriel(bloc.length, 'pièce') + ' à réunir avant le dépôt.' : 'Les pièces courantes sont là : déposez le dossier.', niveau: bloc.length ? 'attention' : 'ok',
                    listes: [{ titre: 'Ce qui manque', items: m.map(function (x) { return x[1]; }) }, { titre: 'Les étapes', items: ['Dépôt du projet au SPANC, avant les travaux', v.c === 'neuf' ? 'Attestation de conformité du projet, à joindre au permis de construire' : 'Avis du SPANC sur le projet', 'Travaux, en laissant l’installation visible', 'Contrôle sur place avant le remblai : prenez rendez-vous avec le SPANC dès que la date de pose est connue', 'Rapport de contrôle, à garder pour une vente'] }],
                    notes: ['Distances : 35 m d’un puits déclaré pour l’eau potable (règle), 5 m de la maison et 3 m des limites (recommandations du DTU 64.1).', v.c === 'vente' ? 'Après un achat, les travaux demandés se font dans l’année qui suit l’acte.' : 'Redevances de contrôle : elles dépendent du service.'] };
            },
            methode: 'Arrêtés du 7 septembre 2009 et du 27 avril 2012 : examen du projet avant les travaux, vérification de l’exécution avant remblai. Attestation jointe au permis : article R. 431-16 d du code de l’urbanisme. La liste exacte des pièces est celle de votre SPANC.'
        },
        {
            id: 'checklist-demolition', famille: 'demolition', page: 'blog/permis-demolir-guide.html',
            titre: 'Avant de démolir : la liste à cocher', court: 'Réseaux, amiante, plomb, permis, voisins',
            intro: 'Cochez ce qui est fait. Une démolition ne commence pas tant qu’un point bloquant reste ouvert.',
            champs: [{ id: 'av', l: 'Permis de construire du bâtiment', o: [['97', 'Délivré avant le 1er juillet 1997'], ['ap', 'Après cette date'], ['?', 'Je ne sais pas']], v: '97' }, { id: 's', l: 'Surface de plancher à démolir (m²)', v: 100 },
                { id: 'am', l: 'Repérage amiante fait', c: true, v: false }, { id: 'pb', l: 'Plomb recherché dans les peintures', c: true, v: false }, { id: 'pd', l: 'Permis de démolir vérifié en mairie', c: true, v: false }, { id: 'el', l: 'Électricité coupée (attestation)', c: true, v: false }, { id: 'ga', l: 'Gaz coupé, ou pas de gaz', c: true, v: false }, { id: 'ea', l: 'Eau et télécom coupées', c: true, v: false }, { id: 'di', l: 'DT-DICT faite', c: true, v: false }, { id: 'mi', l: 'Mur mitoyen : voisin prévenu, constat fait', c: true, v: false }],
            calc: function (v) {
                var b = [], s = [];
                if (v.av !== 'ap' && !v.am) b.push('Repérage amiante avant démolition, obligatoire pour un permis délivré avant le 1er juillet 1997' + (v.av === '?' ? ' (cherchez la date du permis)' : ''));
                if (!v.pd) b.push('Demander en mairie si le permis de démolir est imposé, puis afficher l’autorisation');
                if (!v.el) b.push('Coupure et dépose du branchement électrique, à demander à Enedis');
                if (!v.ga) b.push('Coupure du gaz, à demander à GRDF');
                if (!v.ea) b.push('Coupure de l’eau et des lignes télécom');
                if (!v.di) b.push('DT-DICT : [assistant](assistant-dt-dict.html)');
                if (v.s > 1000) b.push('Plus de 1 000 m² : diagnostic des produits, matériaux et déchets (PEMD), avec un récolement dans les 90 jours après les travaux');
                if (!v.pb) s.push('Plomb : à rechercher dans les peintures anciennes, pour protéger les ouvriers et les voisins');
                if (!v.mi) s.push('Mur mitoyen ou maison accolée : prévenir le voisin et faire constater l’état avant travaux');
                return { verdict: b.length ? O.pluriel(b.length, 'point bloquant', 'points bloquants') + '.' : 'Aucun point bloquant.', niveau: b.length ? 'non' : 'ok', listes: [{ titre: 'À régler avant le premier coup de pelle', items: b }, { titre: 'À prévoir aussi', items: s }], notes: ['Vidange et neutralisation d’une fosse ou d’une cuve à fioul : avant la démolition, avec un justificatif.'] };
            },
            methode: 'Amiante : code de la santé publique, R. 1334-19, sans oublier le repérage avant travaux du code du travail. Permis de démolir : code de l’urbanisme, R. 421-27 et R. 421-28. PEMD : plus de 1 000 m² de surface de plancher, ou locaux ayant reçu des substances dangereuses.'
        },
        {
            id: 'etude-sol', famille: 'decision', page: 'blog/etude-sol-g1-g2.html',
            titre: 'Faut-il une étude de sol ?', court: 'Loi ELAN : G1 pour vendre, G2 pour construire',
            intro: 'L’obligation dépend de la carte des argiles. Regardez votre parcelle sur [Géorisques](https://www.georisques.gouv.fr) : la carte a changé en 2026.',
            champs: [{ id: 'q', l: 'Je veux', large: true, o: [['vend', 'Vendre un terrain à bâtir'], ['cons', 'Construire une maison'], ['ext', 'Agrandir ma maison'], ['mur', 'Construire un mur de soutènement'], ['pisc', 'Construire une piscine']], v: 'cons' }, { id: 'z', l: 'Zone d’argiles', o: [['mf', 'Moyenne ou forte'], ['f', 'Faible ou nulle'], ['?', 'Je ne sais pas']], v: '?' }, { id: 's', l: 'Surface de l’extension (m²)', v: 25, si: ['q', 'ext'] }, { id: 'i', l: 'L’extension est séparée de la maison par un joint', c: true, v: false, si: ['q', 'ext'] }],
            calc: function (v, P) {
                var r = { lignes: [], notes: [] }, g1 = P('Étude de sol G1 (étude préalable)'), g2 = P('Étude de sol G2 AVP (avant-projet)'), zone = v.z === 'mf', dou = v.z === '?' ? ' Vérifiez la zone sur Géorisques.' : '';
                if (v.q === 'vend') {
                    r.verdict = zone || dou ? 'En zone moyenne ou forte, le vendeur fournit l’étude préalable (G1).' + dou : 'Pas d’étude obligatoire en zone faible.';
                    if (zone || dou) r.postes = [{ l: 'Étude G1', q: 1, u: 'forfait', prix: g1 }];
                } else if (v.q === 'cons' || v.q === 'ext') {
                    if (v.q === 'ext' && v.s < 20 && v.i) r.verdict = 'Dispensée : extension de moins de 20 m², séparée de la structure existante.';
                    else if (zone || dou) { r.verdict = 'En zone moyenne ou forte, remettez au moins l’étude préalable au constructeur. Il suit ensuite une étude de conception (G2) ou des règles de construction fixées par arrêté.' + dou; r.postes = [{ l: 'Étude G2 AVP', q: 1, u: 'forfait', prix: g2 }]; r.notes.push('La G2 est la solution la plus sûre : elle dimensionne les fondations pour votre projet.'); }
                    else { r.verdict = 'Pas d’étude imposée par la loi ELAN. Elle reste conseillée avant de choisir des fondations.'; r.postes = [{ l: 'Étude G2 AVP, conseillée', q: 1, u: 'forfait', prix: g2 }]; }
                } else {
                    r.verdict = 'Pas d’obligation nationale pour ' + (v.q === 'mur' ? 'un mur' : 'une piscine') + '. Étude recommandée sur argile, en pente' + (v.q === 'mur' ? ' ou au-delà de 1,50 m' : ' ou près de la maison') + '.';
                    r.postes = [{ l: 'Étude G2 AVP, recommandée', q: 1, u: 'forfait', prix: g2 }];
                    r.notes.push('Un plan de prévention des risques ou un assureur peut l’exiger.');
                }
                r.niveau = zone ? 'attention' : 'info';
                r.notes.push('Nouvelle carte des argiles : arrêté du 9 janvier 2026, appliqué aux promesses de vente et aux contrats signés depuis le 1er juillet 2026.');
                return r;
            },
            methode: 'Code de la construction, articles L. 132-5 à L. 132-7 et R. 132-3 à R. 132-7. L’étude préalable vaut 30 ans si le sol n’a pas été remanié. L’étude de conception ne vaut que pour le projet étudié. Prix : grille du site.'
        }
    ]);
    return { CERFA: CERFA };
});
