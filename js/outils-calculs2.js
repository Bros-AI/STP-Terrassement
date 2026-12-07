/*
 * Suite des calculateurs : murs, réseaux, démolition, choix d'un engin ou d'un devis.
 * Mêmes règles que js/outils-calculs.js, chargé avant.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./outils.js'), require('./outils-calculs.js'));
    else factory(root.StpOutils, root.StpOutilsCommun);
})(typeof self !== 'undefined' ? self : globalThis, function (O, C) {
    'use strict';
    var nb = O.nb, pl = O.pluriel, ceil = Math.ceil, T = C.T, I = C.I, vide = C.vide, m3 = C.m3, t2 = C.t2, sup = C.sup;

    function tParM2(h) { // 1,3-1,6 t à 1 m ; 1,6-1,9 à 2 m ; 1,9-2,3 à 3 m et plus
        var k = Math.min(3, Math.max(1, h)) - 1;
        return k <= 1 ? [1.3 + 0.3 * k, 1.6 + 0.3 * k] : [1.6 + 0.3 * (k - 1), 1.9 + 0.4 * (k - 1)];
    }
    function haut(h) { return h > 1.5 ? [C.ASSURANCE] : []; }

    O.add([
        {
            id: 'tonnage-enrochement', famille: 'murs', page: 'blog/enrochement-pierres-mise-en-oeuvre.html',
            titre: 'Tonnage d’enrochement', court: 'Tonnes de blocs, calibre et camions',
            intro: 'Entrez la longueur et la hauteur retenue, sans l’assise enterrée.',
            champs: [{ id: 'L', l: 'Longueur (m)', v: 15 }, { id: 'h', l: 'Hauteur (m)', v: 1.5, max: 6 }],
            calc: function (v) {
                if (!(v.L * v.h)) return vide();
                var s = v.L * v.h, k = tParM2(v.h), b = v.h < 1 ? ['150 à 400 kg', '0,50 à 0,60 m'] : v.h <= 2 ? ['400 kg à 1 t', '0,80 à 1,20 m'] : v.h <= 3 ? ['1 à 2,5 t', '1,20 à 1,80 m'] : v.h <= 4 ? ['2,5 à 5 t', '1,80 à 2,50 m'] : ['selon l’étude', 'selon l’étude'];
                return { lignes: [['Surface de parement', nb(s) + ' m²'], ['Pierre à prévoir', t2(s * k[0], s * k[1])], ['Livraison', pl(sup(s * k[1] / 26), 'semi-remorque') + ' de 25 à 28 t'], ['Poids des blocs', b[0]], ['Largeur à la base', b[1]], ['Étude', v.h < 1 ? 'rarement demandée' : v.h <= 2 ? 'recommandée' : 'nécessaire']], notes: haut(v.h) };
            },
            methode: 'Tonnage = surface de parement × tonnes au m², qui montent avec la hauteur : 1,3 à 1,6 t/m² à 1 m, 1,6 à 1,9 à 2 m, 1,9 à 2,3 à partir de 3 m. Poids des blocs et largeurs de base : tableau de ce guide.'
        },
        {
            id: 'prix-enrochement', famille: 'murs', page: 'blog/prix-enrochement-tonne.html',
            titre: 'Prix d’un enrochement, au m² et à la tonne', court: 'Budget, et conversion d’un devis à la tonne',
            intro: 'Un devis à la tonne et un devis au m² se comparent, si l’on connaît la hauteur du mur.',
            champs: [{ id: 'L', l: 'Longueur (m)', v: 15 }, { id: 'h', l: 'Hauteur (m)', v: 1.5, max: 6 }, { id: 'd', l: 'Prix posé à la tonne, TTC, lu sur un devis (€)', v: 0, aide: 'Facultatif' }],
            calc: function (v, P) {
                if (!(v.L * v.h)) return vide();
                var s = v.L * v.h, k = tParM2(v.h), p = P(T.enroch), r = { lignes: [['Surface de parement', nb(s) + ' m²'], ['Pierre', t2(s * k[0], s * k[1])]], postes: [{ l: 'Enrochement fourni et posé', q: s, u: 'm²', prix: p }], notes: ['Assise, évacuation et drainage selon le terrain, sur devis.'].concat(haut(v.h)) };
                if (p) r.lignes.push(['Équivalent à la tonne posée', nb(p.min / k[1], 0) + ' à ' + nb(p.max / k[0], 0) + ' €']);
                if (v.d && p) {
                    var a = v.d * k[0], b = v.d * k[1], hors = a > p.max || b < p.min;
                    r.lignes.push(['Votre devis ramené au m²', nb(a, 0) + ' à ' + nb(b, 0) + ' €']);
                    r.verdict = a > p.max ? 'Votre devis est au-dessus de notre fourchette : demandez ce que le prix comprend (assise, drainage, accès).' : b < p.min ? 'Votre devis est sous notre fourchette : vérifiez le transport, la pose et l’assurance.' : 'Votre devis est dans notre fourchette au m².';
                    r.niveau = hors ? 'attention' : 'ok';
                }
                return r;
            },
            methode: 'Budget = surface de parement × prix posé de la grille. Équivalent à la tonne = prix au m² ÷ tonnes au m² pour votre hauteur.'
        },
        {
            id: 'comparateur-murs', famille: 'murs', page: 'blog/mur-soutenement-guide.html',
            titre: 'Comparateur : enrochement, blocs à bancher, gabions, béton', court: 'Budget et emprise pour votre mur',
            intro: 'La place disponible en pied de talus élimine souvent une solution avant le prix.',
            champs: [{ id: 'L', l: 'Longueur (m)', v: 15 }, { id: 'h', l: 'Hauteur retenue (m)', v: 1.2, max: 5 }, { id: 'e', l: 'Place disponible en profondeur (m)', v: 1.5 }],
            calc: function (v, P) {
                var s = v.L * v.h;
                if (!s) return vide();
                var e = P(T.enroch), m = P(T.mur);
                function b(p, t) { return p ? O.euros(s * p.min) + ' à ' + O.euros(s * p.max) + (t || '') : 'non disponible'; }
                function place(x) { return nb(x, 2) + ' m' + (x > v.e ? ' : ne passe pas' : ''); }
                var base = v.h < 1 ? 0.6 : v.h <= 2 ? 0.8 + 0.4 * (v.h - 1) : 1.2 + 0.6 * (v.h - 2), sem = Math.max(0.5, 0.6 * v.h);
                return { tableau: { titre: 'Comparaison des murs', tete: ['Solution', 'Budget TTC', 'Épaisseur en pied', 'Durée de vie', 'À savoir'], lignes: [
                    ['Enrochement', b(e), place(base), '100 ans et plus', 'Drainage naturel, pas d’enduit'],
                    ['Gabions', b(m, ', bas à milieu'), place(Math.max(v.h >= 1 ? 1 : 0.5, v.h / 2)), '60 à 80 ans', 'Cages visibles, pose sans béton'],
                    ['Blocs à bancher armés', b(m, ', milieu'), place(sem), '40 à 60 ans', 'Semelle, drain et enduit à prévoir'],
                    ['Béton banché', b(m, ', haut'), place(sem), '50 à 100 ans', 'Peu d’épaisseur hors sol']] },
                    notes: ['Terrassement, évacuation et drainage en plus.'].concat(haut(v.h)) };
            },
            methode: 'Budget = surface × prix posé de la grille. La grille donne une seule fourchette pour gabions, blocs et béton : la place de chaque technique dans cette fourchette est indiquée. Épaisseur en pied : la base des blocs pour l’enrochement, 1 m ou la moitié de la hauteur pour les gabions, 0,6 fois la hauteur pour la semelle d’un mur en béton. Une note de calcul fixe les vraies dimensions.'
        },
        {
            id: 'semelle-mur', famille: 'murs', page: 'blog/mur-soutenement-guide.html',
            titre: 'Semelle d’un mur : béton et acier', court: 'Volume de béton, aciers, toupies',
            intro: 'Un ordre de grandeur pour consulter, pas un plan d’exécution.',
            champs: [{ id: 'L', l: 'Longueur du mur (m)', v: 15 }, { id: 'h', l: 'Hauteur retenue (m)', v: 1.2, max: 4 }, { id: 'e', l: 'Épaisseur de semelle (cm)', v: 30, max: 80 }],
            calc: function (v, P) {
                if (!(v.L * v.h * v.e)) return vide();
                var b = Math.max(0.5, 0.6 * v.h), vol = v.L * b * v.e / 100;
                return { lignes: [['Largeur de semelle', nb(b, 2) + ' m'], ['Béton à commander (+ 5 %)', m3(vol * 1.05)], ['Béton de propreté, 5 cm', m3(v.L * b * 0.05)], ['Acier', nb(vol * 60, 0) + ' à ' + nb(vol * 100, 0) + ' kg'], ['Toupies de 7 m³', nb(sup(vol * 1.05 / 7), 0)]],
                    postes: [{ l: 'Semelle filante en béton armé', q: v.L, u: 'm', prix: P(T.semelle) }],
                    notes: ['La note de calcul du bureau d’études fixe la largeur, les aciers et leur position. Ne coulez rien sur la base de ce résultat.'].concat(haut(v.h)) };
            },
            methode: 'Largeur de semelle : 0,6 fois la hauteur retenue, 0,50 m au moins (prédimensionnement courant, sol correct et talus horizontal). Acier : 60 à 100 kg par m³ de béton. Une surcharge, une pente au-dessus ou de l’argile augmentent tout.'
        },
        {
            id: 'drain-mur', famille: 'murs', page: 'blog/mur-soutenement-guide.html',
            titre: 'Drainage derrière un mur : gravier, drain, géotextile', court: 'Les quantités à commander',
            intro: 'L’eau retenue derrière un mur le pousse et peut le renverser. Le drainage ne se supprime pas d’un devis.',
            champs: [{ id: 'L', l: 'Longueur du mur (m)', v: 15 }, { id: 'h', l: 'Hauteur enterrée (m)', v: 1.2, max: 5 }, { id: 'e', l: 'Épaisseur de gravier (cm)', v: 30, max: 80 }],
            calc: function (v) {
                if (!(v.L * v.h * v.e)) return vide();
                var g = v.L * v.h * v.e / 100, geo = v.L * (2 * v.h + 2 * v.e / 100) * 1.15;
                return { lignes: [['Gravier 20/40', m3(g) + ', environ ' + nb(g * 1.5, 0) + ' t'], ['Drain Ø 100', nb(v.L * 1.05) + ' m'], ['Dénivelé du drain', 'au moins ' + nb(v.L * 0.5) + ' cm sur la longueur'], ['Géotextile autour du gravier (+ 15 %)', nb(geo, 0) + ' m²'], ['Barbacanes, une tous les 2 m', nb(ceil(v.L / 2), 0)], ['Regards de visite', v.L > 25 ? '2 ou plus' : '1']],
                    notes: ['Le drain sort vers un fossé, un puits perdu ou le réseau pluvial, jamais vers les eaux usées.'] };
            },
            methode: 'Gravier = longueur × hauteur × épaisseur, 1,5 t/m³. Géotextile sur les deux faces, le dessous et le dessus, avec 15 % de recouvrement. Pente du drain de 0,5 %. Le drainage se chiffre sur devis, selon l’endroit où l’eau peut sortir.'
        },
        {
            id: 'gabions', famille: 'murs', page: 'blog/mur-soutenement-guide.html',
            titre: 'Gabions : cages et tonnage de pierre', court: 'Nombre de cages et pierre de remplissage',
            intro: 'Pour un mur en cages de 1 m de haut, empilées en retrait.',
            champs: [{ id: 'L', l: 'Longueur du mur (m)', v: 10 }, { id: 'h', l: 'Hauteur', o: [['0.5', '0,50 m'], ['1', '1 m'], ['1.5', '1,50 m'], ['2', '2 m'], ['3', '3 m']], v: '1' }, { id: 'c', l: 'Longueur d’une cage', o: [['1', '1 m'], ['1.5', '1,50 m'], ['2', '2 m']], v: '2' },
                { id: 'u', l: 'Usage', o: [['s', 'Soutient des terres'], ['d', 'Décor, clôture']], v: 's' }],
            calc: function (v) {
                if (!v.L) return vide('la longueur');
                var h = +v.h, c = +v.c, n = sup(v.L / c), y = h, vol = 0, cages = 0, txt = [];
                while (y > 0.01) {
                    // Chaque rang est aussi profond que la moitié de ce qu'il retient : 1 m dès 1 m de haut.
                    var hr = Math.min(1, y), e = v.u === 'd' || y < 1 ? 0.5 : Math.max(1, Math.ceil(y) / 2);
                    vol += n * c * hr * e; cages += n;
                    txt.push('rang ' + (txt.length + 1) + ', ' + nb(n, 0) + ' cages de ' + nb(c) + ' × ' + nb(e) + ' × ' + nb(hr) + ' m');
                    y -= hr;
                }
                return { lignes: [['Cages', nb(cages, 0)], ['Détail, du bas vers le haut', txt.join(' ; ')], ['Volume des cages', m3(vol)], ['Pierre à commander', t2(vol * 1.6, vol * 1.75)]],
                    notes: ['Pierre dure et non gélive, plus grosse que la maille de la cage.'].concat(v.u === 's' ? haut(h) : []) };
            },
            methode: 'Tonnage : 1,6 à 1,75 t par m³ de cage (pierre de 2,5 t/m³ et environ un tiers de vide). Épaisseur en soutènement : 1 m dès que le rang retient 1 m, et au moins la moitié de la hauteur. Au-delà de 1,50 m, une étude fixe les dimensions.'
        }
    ]);

    O.add([
        {
            id: 'viabilisation', famille: 'vrd', page: 'blog/combien-coute-viabilisation-terrain.html',
            titre: 'Budget de viabilisation d’un terrain', court: 'Eau, électricité, égout ou fosse, télécom, taxes',
            intro: 'Les réseaux passent en limite de terrain ou plus loin : la distance change surtout l’électricité.',
            champs: [{ id: 'd', l: 'Distance entre la maison et les réseaux (m)', v: 25 }, { id: 'a', l: 'Eaux usées', o: [['tae', 'Tout-à-l’égout'], ['anc', 'Assainissement individuel']], v: 'tae' },
                { id: 's', l: 'Surface de plancher (m²)', v: 120, si: ['a', 'tae'], aide: 'Pour la PFAC de la Métropole' }, { id: 'ex', l: 'Le réseau électrique doit être prolongé dans la rue', c: true, v: false }],
            calc: function (v, P) {
                if (!v.d) return vide('la distance');
                var e = v.ex ? 'Raccordement Enedis avec extension de réseau' : v.d <= 30 ? 'Raccordement Enedis, moins de 30 m (facture Enedis 1 903,68 € TTC + travaux privés)' : 'Raccordement Enedis, 30 à 100 m, sans extension de réseau';
                var anc = P('Fosse toutes eaux + épandage (ANC, posé TTC)'), fs = P('Filtre à sable vertical (ANC, posé TTC)');
                var p = [{ l: 'Eau potable', q: 1, u: 'forfait', prix: P('Raccordement eau potable, nouveau branchement (budget complet)') }, { l: 'Électricité', q: 1, u: 'forfait', prix: P(e) }];
                if (v.a === 'tae') p.push({ l: 'Égout, partie privée', q: 1, u: 'forfait', prix: P('Raccordement au tout-à-l\'égout, partie privée seule') }, { l: 'Égout, branchement public', q: 1, u: 'forfait', prix: I('branchementEu') }, { l: 'PFAC (participation due à la Métropole)', q: v.s, u: 'm²', d: 0, prix: { min: 30, max: 30 } });
                else p.push({ l: 'Assainissement individuel, selon la filière', q: 1, u: 'forfait', prix: anc && fs ? { min: anc.min, max: fs.max } : null }, { l: 'Étude de filière', q: 1, u: 'forfait', prix: I('etudeFiliere') });
                return { postes: p, notes: ['La fibre passe dans un fourreau de la même tranchée, à demander avant de reboucher.', v.d > 100 && !v.ex ? 'Au-delà de 100 m, demandez d’abord une proposition à Enedis : le budget d’électricité ci-dessus est un minimum.' : 'Accès au chantier, bornage et étude de sol en plus.'] };
            },
            methode: 'Somme des lignes de la grille pour chaque réseau. Électricité : moins de 30 m, de 30 à 100 m, ou avec extension. PFAC : 30 €/m² de surface de plancher sur la Métropole Aix-Marseille-Provence. Faire passer les réseaux dans une tranchée commune évite de payer plusieurs fois la fouille.'
        },
        {
            id: 'tout-egout', famille: 'vrd', page: 'blog/raccordement-tout-egout-prix.html',
            titre: 'Raccordement au tout-à-l’égout : pente et budget', court: 'Gravité ou poste de relevage, selon la distance',
            intro: 'L’écoulement se fait par gravité si le réseau est assez bas. Le calcul vérifie d’abord la pente.',
            champs: [{ id: 'd', l: 'Distance maison – regard (m)', v: 20 }, { id: 'h', l: 'Dénivelé entre la sortie de la maison et le regard (cm)', v: 60, aide: '0 si le regard est plus haut' }, { id: 's', l: 'Surface de plancher (m²)', v: 120 }, { id: 'sol', l: 'Sol', o: [['t', 'Terre ordinaire'], ['r', 'Calcaire, rocher']], v: 't' }],
            calc: function (v, P) {
                if (!v.d) return vide('la distance');
                var p = v.h / v.d, rel = p < 1, tr = P(v.sol === 'r' ? T.trR : T.trT);
                var r = { verdict: 'Pente de ' + nb(p) + ' % : ' + (rel ? 'insuffisante (1 % au minimum). Il faut un poste de relevage ou un autre tracé.' : p < 2 ? 'possible, mais le règlement local peut demander plus.' : 'écoulement par gravité.'), niveau: rel ? 'non' : p < 2 ? 'attention' : 'ok',
                    lignes: [['Dénivelé conseillé à 2 %', nb(v.d * 2, 0) + ' cm']],
                    postes: [{ l: 'Partie privée (tranchée, canalisation, regards)', q: 1, u: 'forfait', prix: P('Raccordement au tout-à-l\'égout, partie privée seule') }, { l: 'Branchement public', q: 1, u: 'forfait', prix: I('branchementEu') }, { l: 'PFAC', q: v.s, u: 'm²', d: 0, prix: { min: 30, max: 30 } }, rel ? { l: 'Poste de relevage', q: 1, u: 'forfait', prix: P('Poste de relevage individuel, posé') } : null], notes: [] };
                if (tr) r.lignes.push(['dont tranchée, en partie privée', O.euros(v.d * tr.min) + ' à ' + O.euros(v.d * tr.max)]);
                if (v.d > 60) r.notes.push('Au-delà de 60 m, la partie privée sort des cas courants : ce guide donne un devis réel de 140 m. Demandez un chiffrage.');
                return r;
            },
            methode: 'Pente = dénivelé ÷ distance. 1 % au minimum pour des eaux usées enterrées (NF DTU 60.11), 2 % ou plus demandés par plusieurs règlements. Partie privée : fourchette de la grille pour les cas courants. PFAC : 30 €/m² de surface de plancher.'
        },
        {
            id: 'sable-tranchee', famille: 'vrd', page: 'blog/prix-tranchee-ml.html',
            titre: 'Sable pour lit de pose et enrobage', court: 'm³ et tonnes pour une tranchée',
            intro: 'Le sable protège la canalisation dessous, sur les côtés et au-dessus.',
            champs: [{ id: 'L', l: 'Longueur (m)', v: 30 }, { id: 'l', l: 'Largeur de la tranchée (cm)', v: 40 }, { id: 'd', l: 'Diamètre du tuyau (mm)', v: 125 }, { id: 'b', l: 'Sable sous le tuyau (cm)', v: 10 }, { id: 'h', l: 'Sable au-dessus du tuyau (cm)', v: 15 }],
            calc: function (v) {
                if (!(v.L * v.l)) return vide();
                var d = v.d / 1000, sec = v.l / 100 * (v.b / 100 + d + v.h / 100) - Math.PI * d * d / 4, vol = Math.max(0, sec * v.L) / 0.9;
                return { lignes: [['Sable à commander', m3(vol)], ['Poids', t2(vol * 1.5, vol * 1.7)], ['Par mètre de tranchée', nb(vol / v.L * 1000, 0) + ' litres']], postes: [{ l: 'Sable fourni-livré', q: vol, u: 'm³', prix: I('sable') }] };
            },
            methode: 'Section = largeur × (lit + diamètre + recouvrement) − section du tuyau. On divise par 0,9 pour le tassement. Prix publié HT dans notre guide du remblai, converti en TTC.'
        },
        {
            id: 'tranchee', famille: 'vrd', page: 'blog/prix-tranchee-ml.html',
            titre: 'Tranchée : profondeur, largeur et couleur des grillages', court: 'Un réseau ou une tranchée commune',
            intro: 'Cochez les réseaux qui passent dans la même fouille.',
            champs: [{ id: 'L', l: 'Longueur (m)', v: 25 }, { id: 'eau', l: 'Eau potable', c: true, v: true }, { id: 'el', l: 'Électricité', c: true, v: true }, { id: 'tel', l: 'Télécom, fibre', c: true, v: true }, { id: 'gaz', l: 'Gaz', c: true, v: false }, { id: 'eu', l: 'Eaux usées ou pluviales', c: true, v: false }, { id: 'c', l: 'Sous un passage de véhicules', c: true, v: false }, { id: 'r', l: 'Sol rocheux', c: true, v: false }],
            calc: function (v, P) {
                var R = [['eau', 'Eau potable', 0.6, 0.8, 'bleu'], ['el', 'Électricité', 0.65, 0.85, 'rouge'], ['tel', 'Télécom, fibre', 0.5, 0.6, 'vert'], ['gaz', 'Gaz', 0.8, 0.8, 'jaune'], ['eu', 'Eaux usées, pluviales', 0.6, 0.8, 'marron']].filter(function (x) { return v[x[0]]; });
                if (!R.length || !v.L) return vide('la longueur et au moins un réseau');
                var k = v.c ? 3 : 2, prof = Math.max.apply(null, R.map(function (x) { return x[k]; })) + 0.2, larg = R.length === 1 ? 0.4 : 0.3 + 0.2 * R.length;
                return { lignes: [['Profondeur de fouille', 'environ ' + nb(prof, 2) + ' m'], ['Largeur', 'environ ' + nb(larg, 2) + ' m'], ['Volume creusé', m3(v.L * prof * larg)]].concat(R.map(function (x) { return [x[1], nb(x[k], 2) + ' m au-dessus du réseau, grillage ' + x[4]]; })),
                    postes: v.r && R.length > 1 ? undefined : [{ l: R.length > 1 ? 'Tranchée commune' : v.r ? 'Tranchée de 0,80 m en rocher' : 'Tranchée de 0,80 m en terre', q: v.L, u: 'm', prix: P(R.length > 1 ? T.trC : v.r ? T.trR : T.trT) }],
                    notes: [v.r && R.length > 1 ? 'Tranchée commune en rocher : sur devis.' : 'Canalisations et fourreaux en plus.', 'Ces profondeurs sont des repères courants. La fiche du gestionnaire de chaque réseau fait foi.', 'La déclaration DT-DICT se fait avant tout coup de godet : voir l’[assistant DT-DICT](assistant-dt-dict.html).'] };
            },
            methode: 'Profondeur = plus grande couverture des réseaux choisis + 0,20 m de lit et de tuyau. Électricité en terrain privé : 0,65 m, valeur demandée par Enedis. Largeur : 0,40 m pour un réseau, puis 0,20 m d’écart entre réseaux. Au-delà de 1,30 m de profondeur, une tranchée étroite doit être blindée (Code du travail, R. 4534-24).'
        },
        {
            id: 'anc', famille: 'vrd', page: 'blog/prix-assainissement-non-collectif.html',
            titre: 'Fosse ou micro-station : taille et filière', court: 'Équivalents-habitants, volume de fosse, prix',
            intro: 'La réglementation compte les pièces principales, pas les habitants du moment.',
            champs: [{ id: 'p', l: 'Pièces principales (chambres + séjour)', v: 5, max: 20 }, { id: 's', l: 'Sol', o: [['bon', 'Laisse passer l’eau (15 à 500 mm/h)'], ['mauvais', 'Argile, rocher ou nappe'], ['?', 'Je ne sais pas']], v: '?' }, { id: 'm', l: 'Surface libre, hors passage de voitures (m²)', v: 150 }, { id: 'i', l: 'Maison occupée par intermittence', c: true, v: false }],
            calc: function (v, P) {
                if (!v.p) return vide('le nombre de pièces');
                var eh = Math.max(1, Math.round(v.p)), f = 3 + Math.max(0, eh - 5), L = [];
                function ajoute(n, g, s, ok) { var p = P(g); L.push([n, p && eh <= 5 ? O.euros(p.min) + ' à ' + O.euros(p.max) : 'sur devis', s + ' m²', ok]); }
                ajoute('Fosse et épandage', 'Fosse toutes eaux + épandage (ANC, posé TTC)', '60 à 200', v.s === 'mauvais' ? 'Non : le sol n’infiltre pas' : v.m < 60 ? 'Non : pas assez de place' : v.s === 'bon' ? 'Possible' : 'Selon le test de sol');
                ajoute('Fosse et filtre à sable', 'Filtre à sable vertical (ANC, posé TTC)', '25 à 40', v.m < 25 ? 'Non : pas assez de place' : v.s === 'mauvais' ? 'Possible, drainé' : 'Possible');
                ajoute('Filtre compact', 'Filtre compact (ANC, posé TTC)', '5 à 20', v.m < 5 ? 'Non : pas assez de place' : 'Possible');
                ajoute('Micro-station', 'Micro-station 5 EH (ANC, posée TTC)', '5 à 10', v.m < 5 ? 'Non : pas assez de place' : v.i ? 'Déconseillée si l’occupation est irrégulière' : 'Possible');
                return { lignes: [['Dimensionnement', pl(eh, 'équivalent-habitant', 'équivalents-habitants')], ['Fosse toutes eaux', 'au moins ' + nb(f * 1000, 0) + ' litres']],
                    tableau: { titre: 'Filières possibles', tete: ['Filière', 'Prix posé TTC, jusqu’à 5 EH', 'Place', 'Chez vous'], lignes: L },
                    notes: ['Le SPANC valide le projet avant les travaux et contrôle l’installation avant le remblai. Beaucoup de services demandent une étude de filière.', 'Pièces à réunir : [dossier SPANC](dossier-spanc-assainissement.html).'] };
            },
            methode: 'Un équivalent-habitant par pièce principale. Fosse toutes eaux de 3 000 litres jusqu’à 5 pièces, puis 1 000 litres par pièce (arrêté du 7 septembre 2009). Surfaces et prix : tableau de ce guide. Le SPANC tranche, pas ce tableau.'
        },
        {
            id: 'puits-perdu', famille: 'vrd', page: 'blog/prix-puits-perdu.html',
            titre: 'Puits perdu : combien de puits pour votre toiture ?', court: 'Volume d’orage, infiltration et nombre de puits',
            intro: 'Le puits doit stocker l’orage, puis se vider dans le sol.',
            champs: [{ id: 's', l: 'Toiture et sols imperméables raccordés (m²)', v: 80 }, { id: 'p', l: 'Pluie à stocker (mm)', v: 30, max: 200, aide: '30 mm : un orage d’automne. Votre commune peut imposer plus.' }, { id: 'k', l: 'Perméabilité du sol', o: [['5', 'Argile : 5 mm/h'], ['20', 'Limon : 20 mm/h'], ['60', 'Sable fin, calcaire fissuré : 60 mm/h'], ['200', 'Gravier : 200 mm/h']], v: '20' }, { id: 'h', l: 'Profondeur utile du puits (m)', v: 2.5, max: 3 }],
            calc: function (v, P) {
                if (!(v.s * v.p * v.h)) return vide();
                var vol = v.s * v.p * 0.9 / 1000;
                // Buse Ø 1 m et 30 cm de gravier (30 % de vide) tout autour : rayon extérieur 0,80 m.
                var st = v.h * (Math.PI * 0.25 + 0.3 * Math.PI * (0.64 - 0.25)), surf = Math.PI * 1.6 * v.h / 2 + Math.PI * 0.64, q = surf * v.k / 1000 / 2, n = sup(vol / (st + q)), vid = vol / n / q, non = +v.k < 10, lent = vid > 72;
                return { verdict: non ? 'Sol trop peu perméable : un puits perdu se videra mal. Cherchez un rejet autorisé ou une rétention.' : lent ? 'Vidange en plus de 72 h : trop lente avant l’orage suivant.' : pl(n, 'puits', 'puits') + ' de ' + nb(v.h) + ' m de profondeur utile.', niveau: non || lent ? 'non' : 'ok',
                    lignes: [['Eau à stocker', m3(vol)], ['Capacité d’un puits Ø 1 m et de son gravier', m3(st)], ['Temps de vidange estimé', nb(vid, 0) + ' h']],
                    postes: non ? undefined : [{ l: 'Puits perdu busé Ø 1 m', q: n, u: 'u', d: 0, prix: P('Puits perdu busé Ø1 m, 2 à 3 m de profondeur') }],
                    notes: ['Un puits perdu reçoit la pluie, jamais les eaux usées.', 'Mesurez la perméabilité sur place. Le zonage pluvial de la commune peut imposer un volume : à Aix-en-Provence, il demande de 100 à 160 litres par m² aménagé selon le secteur, à vérifier en mairie.'] };
            },
            methode: 'Volume d’eau = surface × pluie × 0,9. Stockage : buse de 1 m de diamètre et couronne de 30 cm de gravier à 30 % de vide. Infiltration par le fond et la moitié des parois, comptée pendant une heure, avec un coefficient de sécurité de 2. Le règlement local des eaux pluviales passe avant ce calcul.'
        },
        {
            id: 'cuve-pluie', famille: 'vrd', page: 'blog/recuperation-eau-pluie-prix.html',
            titre: 'Quelle taille de cuve pour l’eau de pluie ?', court: 'Selon la toiture, la pluie locale et l’arrosage',
            intro: 'Une cuve trop grande ne se remplit jamais. Le calcul prend le plus petit des deux : ce que le toit donne, ce que vous utilisez.',
            champs: [{ id: 's', l: 'Toiture raccordée, mesurée au sol (m²)', v: 100 }, { id: 'p', l: 'Pluie annuelle', o: [['530', 'Marignane, étang de Berre : 530 mm'], ['600', 'Pays d’Aix : 600 mm'], ['650', 'Secteurs plus arrosés : 650 mm']], v: '600' }, { id: 'j', l: 'Jardin arrosé (m²)', v: 100 }, { id: 'w', l: 'Personnes, pour les WC', v: 0, aide: '0 si la cuve n’alimente pas les WC' }],
            calc: function (v, P) {
                if (!v.s) return vide('la surface de toiture');
                var don = v.s * v.p * 0.8 * 0.9, bes = v.j * 400 + v.w * 9000;
                if (!bes) return vide('un jardin ou un nombre de personnes');
                var cuve = Math.min(don, bes) * 30 / 365, X = [[3000, I('cuve3')], [5000, P('Cuve de récupération d\'eau de pluie 5 000 l, posée')], [7500, I('cuve75')], [10000, I('cuve10')]], c = X.filter(function (x) { return x[0] >= cuve; })[0] || X[3];
                return { lignes: [['Le toit donne', nb(don / 1000, 0) + ' m³ par an'], ['Vos besoins', nb(bes / 1000, 0) + ' m³ par an'], ['Volume calculé, 30 jours de réserve', nb(Math.round(cuve / 100) * 100, 0) + ' litres'], ['Cuve courante', nb(c[0], 0) + ' litres']],
                    postes: [{ l: 'Cuve enterrée en polyéthylène, posée', q: 1, u: 'u', prix: c[1] }],
                    notes: ['En Provence, l’été est sec : aucune cuve de jardin ne couvre toute la saison. Elle se remplit au printemps et se vide en quelques semaines d’arrosage.'].concat(v.w ? ['Pour les WC, le réseau d’eau de pluie doit rester séparé de l’eau potable.'] : []) };
            },
            methode: 'Eau récupérable = toiture × pluie annuelle × 0,8 (tuiles) × 0,9 (filtre). Besoins : 400 litres par m² de jardin et par an, 9 000 litres par personne et par an pour les WC (25 litres par jour). Cuve = 30 jours du plus petit des deux. Pluie : 532 mm par an à Marignane (Météo-France, 1991-2020), 550 à 650 mm dans ce guide pour la région.'
        },
        {
            id: 'drain-peripherique', famille: 'vrd', page: 'blog/drainage-terrain-guide.html',
            titre: 'Drain périphérique : longueur, gravier et prix', court: 'Maison neuve ou existante',
            intro: 'Mesurez les façades à protéger, puis le trajet jusqu’à l’endroit où l’eau peut sortir.',
            champs: [{ id: 'f', l: 'Façades à drainer (m)', v: 40 }, { id: 'r', l: 'Trajet jusqu’au rejet (m)', v: 8 }, { id: 'p', l: 'Profondeur (m)', v: 1, max: 4 }, { id: 'm', l: 'Maison', o: [['n', 'Neuve, fouille encore ouverte'], ['e', 'Existante, fouille à rouvrir']], v: 'e' }],
            calc: function (v, P) {
                var L = v.f + v.r;
                if (!(v.f * v.p)) return vide('les façades et la profondeur');
                var g = v.f * 0.4 * Math.min(v.p, 0.6);
                return { lignes: [['Longueur de drain', nb(L) + ' m'], ['Gravier 20/40', m3(g) + ', environ ' + nb(g * 1.5, 0) + ' t'], ['Géotextile', nb(v.f * 2.2, 0) + ' m²'], ['Regards de visite, aux angles', nb(Math.max(2, ceil(v.f / 12)), 0)], ['Dénivelé du drain, 3 mm par mètre au moins', nb(L * 0.3) + ' cm']],
                    postes: [{ l: v.m === 'n' ? 'Drain en fouille ouverte' : 'Drain autour d’une maison existante', q: L, u: 'm', prix: P(v.m === 'n' ? 'Drain périphérique de maison neuve, en fouille ouverte' : 'Drain périphérique autour d\'une maison existante') }],
                    notes: ['Ne creusez jamais plus bas que les fondations.'].concat(v.p > 1.3 ? ['Plus de 1,30 m de profondeur : la fouille doit être blindée ou talutée.'] : []) };
            },
            methode: 'Longueur = façades + trajet vers le rejet. Le long des façades, gravier sur 40 cm de large et 60 cm de haut au plus. Prix au mètre de la grille.'
        },
        {
            id: 'irve', famille: 'vrd', page: 'genie-civil-borne-recharge-irve.html',
            titre: 'Génie civil d’une borne de recharge', court: 'Tranchée, fourreaux et reprise d’enrobé',
            intro: 'La tranchée, pas la borne : le câblage et la pose reviennent à un électricien qualifié IRVE.',
            champs: [{ id: 'd', l: 'Tranchée en terre (m)', v: 15 }, { id: 'e', l: 'Tranchée sous enrobé (m)', v: 5 }, { id: 'n', l: 'Nombre de bornes', v: 1, max: 40 }, { id: 'r', l: 'Sol rocheux', c: true, v: false }],
            calc: function (v, P) {
                var L = v.d + v.e;
                if (!L) return vide('la longueur');
                return { lignes: [['Tranchée', nb(L) + ' m de long, 0,80 m de profondeur'], ['Fourreau électrique rouge', nb(L * 1.1 * Math.max(1, v.n), 0) + ' m'], ['Fourreau télécom vert', nb(L * 1.1, 0) + ' m'], ['Massifs béton', nb(Math.max(1, v.n), 0)]],
                    postes: [{ l: v.r ? 'Tranchée en rocher' : 'Tranchée en terre', q: L, u: 'm', prix: P(v.r ? T.trR : T.trT) }, { l: 'Reprise de l’enrobé sur 0,60 m de large', q: v.e * 0.6, u: 'm²', prix: P(T.refection) }],
                    notes: ['Massifs, fourreaux et bornes en plus, sur devis. Posez un fourreau vide de réserve : la borne suivante ne demandera pas une nouvelle tranchée.'] };
            },
            methode: 'Tranchée = parcours en terre + parcours sous enrobé, au prix de la grille pour 0,80 m. Fourreaux avec 10 % de marge, un par borne. Enrobé repris sur 0,60 m de large.'
        }
    ]);

    O.add([
        {
            id: 'demolition-maison', famille: 'demolition', page: 'blog/cout-demolition-maison.html',
            titre: 'Coût de démolition d’une maison', court: 'Parpaings ou pierre, dalle, repérage amiante',
            intro: 'Pour un bâtiment de plain-pied accessible à une pelle. Un étage, un sous-sol ou un garage seul se chiffrent sur devis.',
            champs: [{ id: 's', l: 'Surface au sol (m²)', v: 90 }, { id: 't', l: 'Construction', o: [['p', 'Parpaings'], ['r', 'Pierre']], v: 'p' }, { id: 'd', l: 'Démolir aussi la dalle', o: [['0', 'Non'], ['n', 'Oui, non armée'], ['a', 'Oui, armée']], v: '0' }, { id: 'a', l: 'Permis de construire délivré avant le 1er juillet 1997', c: true, v: true }],
            calc: function (v, P) {
                if (!v.s) return vide('la surface');
                return { postes: [{ l: 'Démolition du bâtiment', q: v.s, u: 'm²', d: 0, prix: P(v.t === 'p' ? 'Maison en parpaings de plain-pied' : 'Maison en pierre') },
                    v.d === '0' ? null : { l: 'Démolition de la dalle', q: v.s, u: 'm²', d: 0, prix: P(v.d === 'n' ? 'Dalle béton non armée 8 à 12 cm' : 'Dalle béton armée 15 à 20 cm') }, v.a ? { l: 'Repérage amiante avant démolition', q: 1, u: 'forfait', prix: P('Repérage amiante avant démolition') } : null],
                    notes: (v.a ? ['Si le repérage trouve de l’amiante, le retrait par une entreprise certifiée s’ajoute.'] : []).concat(['Réseaux à couper, permis, diagnostics : voir la [liste avant démolition](blog/permis-demolir-guide.html#outil-checklist-demolition).']) };
            },
            methode: 'Surface × prix au m² de la grille, selon la construction. Dalle du rez-de-chaussée en plus. Accès direct de la pelle au pied du bâtiment.'
        },
        {
            id: 'dalle', famille: 'demolition', page: 'blog/prix-demolition-dalle-beton.html',
            titre: 'Démolition d’une dalle béton', court: 'Prix, volume et poids des gravats',
            intro: 'L’acier dans le béton double presque le prix : regardez une cassure avant de choisir.',
            champs: [{ id: 's', l: 'Surface (m²)', v: 30 }, { id: 't', l: 'Dalle', o: [['n', 'Non armée, 8 à 12 cm'], ['a', 'Armée, 15 à 20 cm'], ['x', 'Plus épaisse, radier']], v: 'n' }, { id: 'e', l: 'Épaisseur (cm)', v: 10, max: 60 }],
            calc: function (v, P) {
                if (!(v.s * v.e)) return vide();
                var vol = v.s * v.e / 100;
                return { lignes: [['Béton', m3(vol)], ['Poids', 'environ ' + nb(vol * 2.4) + ' t'], ['Gravats chargés (× 1,5)', m3(vol * 1.5)]],
                    postes: v.t === 'x' ? undefined : [{ l: 'Démolition', q: v.s, u: 'm²', d: 0, prix: P(v.t === 'n' ? 'Dalle béton non armée 8 à 12 cm' : 'Dalle béton armée 15 à 20 cm') }, { l: 'Évacuation des gravats', q: vol * 1.5, u: 'm³', prix: P(T.evac10) }],
                    notes: v.t === 'x' ? ['Au-delà de 20 cm ou pour un radier : sur devis, avec sciage ou gros brise-roche.'] : ['Réseaux noyés dans la dalle : repérez-les avant le premier coup.'] };
            },
            methode: 'Volume = surface × épaisseur. Béton à 2,4 t/m³. Gravats foisonnés à 1,5. Prix de la grille, décharge à moins de 10 km. Les exemples du guide comptent l’évacuation sur le volume en place : ce calcul, sur le volume chargé, est un peu plus prudent.'
        },
        {
            id: 'bennes', famille: 'demolition', page: 'blog/prix-evacuation-gravats.html',
            titre: 'Gravats : quelle benne commander ?', court: '8, 10 ou 15 m³, volume et poids vérifiés',
            intro: 'Entrez ce que vous démolissez : le béton atteint la charge maximale d’une benne avant de la remplir.',
            champs: [{ id: 't', l: 'Matériau', o: [['b', 'Béton'], ['p', 'Parpaing, brique'], ['c', 'Carrelage et chape'], ['t', 'Tuiles']], v: 'p' }, { id: 's', l: 'Surface démolie (m²)', v: 20 }, { id: 'e', l: 'Épaisseur (cm)', v: 20, max: 100 }, { id: 'b', l: 'Benne', o: [['8', '8 m³'], ['10', '10 m³'], ['15', '15 m³']], v: '8' }],
            calc: function (v, P) {
                if (!(v.s * v.e)) return vide();
                var D = { b: 2.4, p: 1.4, c: 2, t: 1.2 }[v.t], vol = v.s * v.e / 100, f = vol * 1.5, t = vol * D, cap = { 8: 10, 10: 12, 15: 13 }[v.b], n = Math.max(sup(f / v.b), sup(t / cap));
                return { lignes: [['Gravats chargés (× 1,5)', m3(f)], ['Poids', nb(t) + ' t'], ['Bennes', nb(n, 0) + ' de ' + v.b + ' m³'], ['Ce qui limite', t / cap > f / v.b ? 'le poids, ' + cap + ' t par benne' : 'le volume']],
                    postes: v.b === '8' ? [{ l: 'Benne de 8 m³ posée et enlevée, inertes', q: n, u: 'u', d: 0, prix: P(T.benne8) }] : undefined,
                    notes: ['Gravats inertes seulement. Une benne posée sur la voie publique demande une autorisation de la mairie.'].concat(v.b === '8' ? [] : ['Prix des autres bennes : tableau de ce guide, ou sur devis.']) };
            },
            methode: 'Volume démoli × 1,5 pour les vides. Densités : béton 2,4 t/m³, parpaing ou brique 1,4, carrelage et chape 2, tuiles 1,2. Charge maximale retenue : 10 t en 8 m³, 12 t en 10 m³, 13 t en 15 m³ (hypothèses : le loueur donne la sienne).'
        },
        {
            id: 'debroussaillage', famille: 'demolition', page: 'blog/debroussaillement-obligatoire-paca.html',
            titre: 'Débroussaillement : surface et prix', court: 'Rayon de 50 m autour de la maison, ou parcelle',
            intro: 'Hors zone urbaine, l’obligation se mesure autour de la construction, pas seulement sur votre terrain.',
            champs: [{ id: 'm', l: 'Surface', o: [['r', 'Calculer la zone autour de la maison'], ['s', 'Je connais la surface']], v: 'r' }, { id: 'a', l: 'Longueur de la maison (m)', v: 14, si: ['m', 'r'] }, { id: 'b', l: 'Largeur de la maison (m)', v: 10, si: ['m', 'r'] }, { id: 'd', l: 'Distance à débroussailler', o: [['50', '50 m'], ['100', '100 m (décision locale)']], v: '50', si: ['m', 'r'] }, { id: 'k', l: 'Part déjà entretenue (%)', v: 40, max: 100, si: ['m', 'r'] }, { id: 's', l: 'Surface (m²)', v: 2000, si: ['m', 's'] },
                { id: 't', l: 'Méthode', o: [['me', 'Mécanique (broyeur forestier)'], ['ma', 'Manuelle : pente, garrigue dense, abords']], v: 'ma' }],
            calc: function (v, P) {
                var d = +v.d, tot = 2 * d * (v.a + v.b) + Math.PI * d * d, s = v.m === 's' ? v.s : tot * (1 - v.k / 100);
                if (!s) return vide('la surface');
                return { lignes: (v.m === 'r' ? [['Zone à ' + d + ' m autour de la maison', nb(tot, 0) + ' m²']] : []).concat([['Surface à traiter', nb(s, 0) + ' m²']]),
                    postes: [{ l: v.t === 'me' ? 'Débroussaillement mécanique' : 'Débroussaillement manuel', q: s, u: 'm²', d: 0, prix: P(v.t === 'me' ? 'Débroussaillement mécanique (broyeur forestier)' : 'Débroussaillement manuel (OLD), garrigue dense, évacuation ou broyage compris') }],
                    notes: ['L’obligation vaut dans les bois et garrigues et à moins de 200 m. Ajoutez 10 m de chaque côté du chemin privé. En zone urbaine du PLU, c’est toute la parcelle.'] };
            },
            methode: 'Zone = bande de 50 ou 100 m tout autour du bâtiment, angles arrondis, moins la part déjà entretenue. Prix au m² de la grille. Règle : préfecture des Bouches-du-Rhône, arrêté du 15 octobre 2025.'
        }
    ]);

    O.add([
        {
            id: 'engin', famille: 'decision', page: 'blog/location-minipelle-guide.html',
            titre: 'Quel engin pour vos travaux ?', court: 'Selon le passage, la profondeur et le volume',
            intro: 'Le passage le plus étroit décide souvent à la place du volume.',
            champs: [{ id: 'a', l: 'Passage le plus étroit (m)', v: 1.8 }, { id: 'p', l: 'Profondeur à creuser (m)', v: 1.2, max: 8 }, { id: 'v', l: 'Volume (m³)', v: 30 }, { id: 'r', l: 'Rocher ou béton à casser', c: true, v: false }],
            calc: function (v, P) {
                if (!v.a) return vide('la largeur du passage');
                var E = [['Micro-pelle de 0,8 à 1,5 t', 0.8, 1.8, null, 15], ['Mini-pelle de 1,5 à 3 t', 1.6, 2.5, 'Mini-pelle 1,5 à 3 t, avec chauffeur', 40], ['Mini-pelle de 5 t', 2.1, 3.5, 'Mini-pelle 5 t, avec chauffeur', 70], ['Pelle de 15 à 20 t', 3.2, 6, 'Pelle 15 à 20 t, avec chauffeur (godet ou brise-roche)', 200]];
                var ok = E.filter(function (e) { return v.a >= e[1]; }), bons = ok.filter(function (e) { return e[2] >= v.p; }), k = v.r ? 3 : 1;
                if (!ok.length) return { verdict: 'Moins de 80 cm de passage : terrassement à la main, ou engin déposé à la grue.', niveau: 'non' };
                if (!bons.length) return { verdict: 'L’engin qui passe ne creuse pas assez profond : élargissez l’accès ou prévoyez une grue.', niveau: 'non' };
                var ch = bons.filter(function (e) { return v.v * k / e[4] <= 1; })[0] || bons[bons.length - 1], j = Math.max(1, sup(v.v * k / ch[4]));
                return { verdict: ch[0] + (v.r ? ', avec brise-roche' : '') + '.', niveau: 'ok', lignes: [['Durée estimée', pl(j, 'jour')], ['Profondeur possible', 'environ ' + nb(ch[2]) + ' m']],
                    postes: ch[3] ? [{ l: ch[0] + ' avec chauffeur', q: j, u: 'jour', d: 0, prix: P(ch[3]) }, ch[1] < 3 ? { l: 'Transport de l’engin', q: 1, u: 'forfait', prix: P(T.transport) } : null] : undefined,
                    notes: ch[3] ? (v.r && ch[1] < 3 ? ['Le brise-roche d’une mini-pelle est en supplément.'] : []) : ['Prix de la micro-pelle : tableau de ce guide.'] };
            },
            methode: 'On garde les engins qui passent (0,80 m, 1,60 m, 2,10 m, 3,20 m) et atteignent la profondeur, puis le plus petit qui finit en un jour, ou à défaut le plus gros. Rendements retenus, chargement compris : 15, 40, 70 et 200 m³ par jour en terre, trois fois moins dans le rocher (hypothèses).'
        },
        {
            id: 'louer-ou-terrassier', famille: 'decision', page: 'blog/location-minipelle-guide.html',
            titre: 'Louer une mini-pelle ou appeler un terrassier ?', court: 'Le coût des deux solutions, évacuation comprise',
            intro: 'La location à la journée paraît moins chère. Comptez aussi les jours, le transport et l’évacuation.',
            champs: [{ id: 'v', l: 'Volume à creuser (m³)', v: 25 }, { id: 'x', l: 'Votre expérience', o: [['0', 'Jamais conduit de pelle'], ['1', 'Déjà conduit une pelle']], v: '0' }, { id: 'e', l: 'Évacuer les terres', c: true, v: true }],
            calc: function (v, P) {
                if (!v.v) return vide('le volume');
                var n = P('Mini-pelle 1,5 à 3 t, location nue'), c = P('Mini-pelle 1,5 à 3 t, avec chauffeur'), t = P(T.transport), ev = P(T.evac10), b = P(T.benne8), f = v.v * 1.25;
                if (!n) return { postes: [] };
                var jp = sup(v.v / 40), jv = sup(v.v / (v.x === '1' ? 25 : 12)), nbB = C.voyages(f, C.densite('vegetale'), 'benne8');
                function tot(k) { return [jv * n[k] + t[k] + (v.e ? nbB * b[k] : 0), jp * c[k] + t[k] + (v.e ? f * ev[k] : 0)]; }
                function de(a, z) { return O.euros(a) + ' à ' + O.euros(z); }
                var lo = tot('min'), hi = tot('max'), mA = lo[0] + hi[0], mB = lo[1] + hi[1], d = Math.abs(mA - mB) / Math.max(mA, mB);
                return { verdict: d < 0.1 ? 'Prix voisins : comparez le temps que vous y passerez et le risque.' : mA < mB ? 'La location coûte moins cher, si tout se passe bien.' : 'Le terrassier revient moins cher.', niveau: 'info',
                    tableau: { titre: 'Location ou terrassier', tete: ['Poste', 'Vous, en location', 'Terrassier'], lignes: [['Jours de machine', nb(jv, 0), nb(jp, 0)], ['Machine et transport', de(jv * n.min + t.min, jv * n.max + t.max), de(jp * c.min + t.min, jp * c.max + t.max)], ['Évacuation', v.e ? pl(nbB, 'benne') + ' de 8 m³' : 'non comptée', v.e ? 'camion, ' + m3(f) : 'non comptée'], ['Total TTC', de(lo[0], hi[0]), de(lo[1], hi[1])]] },
                    notes: ['Carburant et caution en plus en location. La déclaration DT-DICT s’impose dans les deux cas.'] };
            },
            methode: 'Rendement d’une mini-pelle de 1,5 à 3 t : 40 m³ par jour avec un chauffeur, 25 avec un amateur qui a déjà conduit, 12 pour une première fois (hypothèses). Évacuation : bennes posées pour un particulier, camion pour une entreprise. Prix de la grille.'
        },
        {
            id: 'delai', famille: 'decision', page: 'blog/devis-terrassement-guide.html',
            titre: 'Délai d’un chantier de terrassement', court: 'Démarches et jours de travaux',
            intro: 'Les démarches prennent souvent plus de temps que la pelle.',
            champs: [{ id: 'v', l: 'Volume à creuser (m³)', v: 80 }, { id: 'a', l: 'Engin possible', o: [['40', 'Mini-pelle de 3 t'], ['70', 'Mini-pelle de 5 t'], ['200', 'Pelle de 15 t']], v: '70' }, { id: 's', l: 'Surface de grave ou d’enrobé (m²)', v: 100 },
                { id: 'u', l: 'Autorisation', o: [['0', 'Aucune, ou déjà obtenue'], ['1', 'Déclaration préalable'], ['2', 'Permis de construire une maison'], ['x', 'Je ne sais pas']], v: '1' }, { id: 'r', l: 'Rocher', c: true, v: false }, { id: 'abf', l: 'Secteur protégé (Architecte des bâtiments de France)', c: true, v: false, si: ['u', '1|2'] }],
            calc: function (v) {
                if (!v.v && !v.s) return vide('le volume ou la surface');
                var j = 0.5 + v.v * (v.r ? 3 : 1) / v.a + v.s / 150, m = v.u === 'x' ? null : +v.u + (v.abf && +v.u ? 1 : 0);
                return { lignes: [['Travaux', nb(sup(j), 0) + ' à ' + nb(sup(j * 1.4), 0) + ' jours ouvrés'], ['Instruction en mairie', m === null ? 'à vérifier' : m ? pl(m, 'mois', 'mois') + ' à partir d’un dossier complet' : 'aucune'], ['Réponse des réseaux (DT puis DICT)', '9 jours, puis 7 jours, hors jours fériés, en ligne']].concat(m ? [['Recours des voisins', '2 mois après l’affichage sur le terrain']] : []),
                    notes: ['La pluie arrête un terrassement en argile : gardez une marge entre octobre et avril.'].concat(v.u === 'x' ? ['Voir l’' + C.DEMARCHES + '.'] : []) };
            },
            methode: 'Travaux = une demi-journée d’installation + volume ÷ rendement de l’engin (40, 70 ou 200 m³ par jour, trois fois moins dans le rocher) + 150 m² de grave ou d’enrobé par jour. Le maximum ajoute 40 % d’aléas. Ces rendements sont des hypothèses. Instruction : 1 mois pour une déclaration préalable, 2 mois pour une maison, en général 1 mois de plus en secteur protégé.'
        }
    ]);

    // Comparateur de devis : ce qui manque dans un devis est chiffré à la grille, puis ajouté.
    var LOTS = [['ev', 'évacuation et décharge', function (P, v) { return [v.v * 1.25, P(T.evac10)]; }], ['geo', 'géotextile', function (P, v) { return [v.s, I('geotextile')]; }], ['gr', 'grave compactée sur 20 cm', function (P, v) { return [v.s, P(T.gnt)]; }],
        ['cp', 'réglage et compactage du fond', function (P, v) { return [v.s, P(T.regle)]; }], ['tr', 'amenée et repli de l’engin', function (P) { return [1, P(T.transport)]; }]];
    var CTRL = [['dec', 'attestation décennale jointe, en cours'], ['dict', 'DICT prise en charge'], ['al', 'prix du rocher écrit à l’avance']];
    function champsDevis(k) {
        return [{ id: 'p' + k, l: 'Devis ' + k + ' : total TTC (€)', v: k === 'A' ? 7500 : 6200, large: true }].concat(LOTS.concat(CTRL).map(function (x) { return { id: x[0] + k, l: k + ' : ' + x[1], c: true, v: k === 'A' || x[0] === 'gr' || x[0] === 'tr' }; }));
    }
    O.add([{
        id: 'comparateur-devis', famille: 'decision', page: 'verifier-devis-terrassement.html',
        titre: 'Comparateur de deux devis', court: 'Chiffre ce qui manque, puis compare à périmètre égal',
        intro: 'Cochez ce que chaque devis comprend. Les lignes absentes sont chiffrées avec notre grille et ajoutées.',
        champs: [{ id: 's', l: 'Surface du chantier (m²)', v: 100 }, { id: 'v', l: 'Terres à évacuer, en place (m³)', v: 30 }].concat(champsDevis('A'), champsDevis('B')),
        calc: function (v, P) {
            if (!v.pA || !v.pB) return vide('le total des deux devis');
            function un(k) {
                var a = v['p' + k], b = a, m = [];
                LOTS.forEach(function (l) { if (v[l[0] + k]) return; var x = l[2](P, v); if (x[1]) { a += x[0] * x[1].min; b += x[0] * x[1].max; } m.push(l[1]); });
                return { a: a, b: b, m: m, t: m.length ? O.euros(a) + ' à ' + O.euros(b) : nb(v['p' + k], 0) + ' €', c: CTRL.filter(function (c) { return !v[c[0] + k]; }).map(function (c) { return c[1].charAt(0).toUpperCase() + c[1].slice(1); }) };
            }
            var A = un('A'), B = un('B'), mA = A.a + A.b, mB = B.a + B.b, proche = Math.abs(mA - mB) < 0.05 * Math.max(mA, mB), moins = mA < mB ? 'A' : 'B', facial = v.pA < v.pB ? 'A' : 'B';
            return { verdict: proche ? 'À périmètre égal, les deux devis se valent : départagez-les sur l’assurance et les délais.' : 'À périmètre égal, le devis ' + moins + ' est le moins cher' + (moins === facial ? '.' : ', alors que son total affiché est plus élevé.'), niveau: proche ? 'info' : 'ok',
                tableau: { titre: 'Devis remis à égalité', tete: ['Ligne', 'Devis A', 'Devis B'], lignes: [['Total affiché', nb(v.pA, 0) + ' €', nb(v.pB, 0) + ' €'], ['Lignes absentes', A.m.join(', ') || 'aucune', B.m.join(', ') || 'aucune'], ['Total à périmètre égal', A.t, B.t]] },
                listes: [{ titre: 'À demander au devis A', items: A.c }, { titre: 'À demander au devis B', items: B.c }] };
        },
        methode: 'Pour chaque ligne absente : quantité de votre chantier × fourchette de la grille. Évacuation avec un foisonnement de 1,25, décharge à moins de 10 km. Le total à périmètre égal sert à comparer, pas à renégocier au centime.'
    }]);
});
