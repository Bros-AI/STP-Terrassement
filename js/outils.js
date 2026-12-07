/*
 * Moteur des outils de calcul du site (calculateurs, comparateurs, listes de contrôle).
 *
 * Les outils eux-mêmes sont décrits dans js/outils-calculs.js (quantités et prix) et
 * js/outils-demarches.js (urbanisme, DT-DICT, SPANC). Ce fichier sait les dessiner et les
 * faire vivre. Il sert à trois endroits, avec le même code :
 *   - scripts/build-outils.mjs écrit le formulaire et le résultat de départ dans chaque page ;
 *   - le navigateur recalcule à chaque saisie ;
 *   - outils/embed.html affiche un outil seul, pour les sites qui l'intègrent.
 *
 * Aucun prix n'est écrit ici : ils viennent de tarifs.json, la grille du site.
 */
(function (root, factory) {
    var api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.StpOutils = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
    'use strict';

    var SITE = 'https://stp-terrassement.com/';
    var defs = [];
    var grille = null; // prestation → ligne de la grille

    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    // Nombres à la française, espaces insécables ordinaires : même texte dans Node et partout.
    function nb(n, d) {
        var p = Math.pow(10, d === undefined ? 1 : d);
        var r = Math.round((n + (n < 0 ? -1e-9 : 1e-9)) * p) / p;
        var s = String(Math.abs(r)).split('.');
        return (r < 0 ? '−' : '') + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (s[1] ? ',' + s[1] : '');
    }
    function euros(n) {
        var pas = n < 1000 ? 10 : n < 20000 ? 50 : 500;
        return nb(Math.round(n / pas) * pas, 0) + ' €';
    }
    function pluriel(n, mot, motPluriel) { return nb(n, 0) + ' ' + (n > 1 ? (motPluriel || mot + 's') : mot); }

    function setGrille(prestations) {
        grille = {};
        prestations.forEach(function (p) { if (!grille[p.prestation]) grille[p.prestation] = p; });
    }
    // Une ligne de la grille. Un libellé inconnu est une erreur : le test la voit avant la mise en ligne.
    function P(label) {
        if (!grille) return null;
        if (!grille[label]) throw new Error('Ligne absente de tarifs.json : ' + label);
        return { min: grille[label].min, max: grille[label].max, unite: grille[label].unite };
    }

    function add(list) { list.forEach(function (d) { defs.push(d); }); }
    function get(id) { for (var i = 0; i < defs.length; i += 1) if (defs[i].id === id) return defs[i]; return null; }

    function defauts(def) {
        var v = {};
        def.champs.forEach(function (c) { v[c.id] = c.c ? !!c.v : c.v; });
        return v;
    }

    // --- Dessin -------------------------------------------------------------

    function champHtml(def, c) {
        var id = 'o-' + def.id + '-' + c.id;
        var si = c.si ? ' data-si="' + esc(c.si.join('|')) + '"' : '';
        var aide = c.aide ? '<small>' + esc(c.aide) + '</small>' : '';
        if (c.c) {
            return '<label class="outil__case" for="' + id + '"' + si + '><input id="' + id + '" name="' + c.id + '" type="checkbox"'
                + (c.v ? ' checked' : '') + '><span>' + esc(c.l) + aide + '</span></label>';
        }
        var ctl;
        if (c.o) {
            ctl = '<select id="' + id + '" name="' + c.id + '">' + c.o.map(function (o) {
                return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(c.v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
            }).join('') + '</select>';
        } else if (c.t) {
            ctl = '<input id="' + id + '" name="' + c.id + '" type="text" maxlength="160" value="' + esc(c.v || '') + '"'
                + (c.ph ? ' placeholder="' + esc(c.ph) + '"' : '') + ' autocomplete="off">';
        } else {
            ctl = '<input id="' + id + '" name="' + c.id + '" type="number" inputmode="decimal" min="' + (c.min || 0) + '"'
                + (c.max ? ' max="' + c.max + '"' : '') + ' step="' + (c.pas || 'any') + '" value="' + c.v + '">';
        }
        return '<label for="' + id + '"' + (c.large ? ' class="outil__large"' : '') + si + '><span>' + esc(c.l) + '</span>' + ctl + aide + '</label>';
    }

    // Calcul complet : lignes, postes chiffrés et leur total.
    function calcul(def, v) {
        var r = def.calc(v, P) || {};
        r.lignes = r.lignes || [];
        if (r.postes) {
            r.postes = r.postes.filter(function (p) { return p && p.prix && p.q > 0; });
            r.total = r.postes.reduce(function (t, p) {
                return { min: t.min + p.q * p.prix.min, max: t.max + p.q * p.prix.max };
            }, { min: 0, max: 0 });
        }
        return r;
    }

    // Un lien écrit [texte](page) dans un résultat ; le reste du texte est échappé.
    function riche(s, base) {
        return esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
            var ext = /^https?:/.test(u);
            return '<a href="' + (ext ? u : base + u) + '"' + (ext || base === SITE ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>';
        });
    }
    function nu(s) { return String(s).replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1'); }

    function unitaire(p) {
        return nb(p.prix.min, 2) === nb(p.prix.max, 2) ? nb(p.prix.min, 2) + ' €' : nb(p.prix.min, 2) + ' à ' + nb(p.prix.max, 2) + ' €';
    }
    function fourchette(a, b) { return euros(a) === euros(b) ? euros(a) : euros(a) + ' à ' + euros(b); }

    function resultatHtml(def, r, base) {
        var h = '';
        if (r.erreur) return '<p class="outil__erreur">' + esc(r.erreur) + '</p>';
        if (r.verdict) h += '<p class="outil__verdict outil__verdict--' + (r.niveau || 'info') + '">' + riche(r.verdict, base) + '</p>';
        if (r.lignes.length) {
            h += '<dl>' + r.lignes.map(function (l) {
                return '<div><dt>' + riche(l[0], base) + '</dt><dd>' + riche(l[1], base) + '</dd></div>';
            }).join('') + '</dl>';
        }
        if (r.tableau) {
            h += '<div class="outil__defile" tabindex="0" role="region" aria-label="' + esc(r.tableau.titre || def.titre) + '"><table><caption>' + esc(r.tableau.titre || def.titre) + '</caption><thead><tr>'
                + r.tableau.tete.map(function (t) { return '<th scope="col">' + esc(t) + '</th>'; }).join('') + '</tr></thead><tbody>'
                + r.tableau.lignes.map(function (l) {
                    return '<tr>' + l.map(function (c, i) { return i ? '<td>' + riche(c, base) + '</td>' : '<th scope="row">' + riche(c, base) + '</th>'; }).join('') + '</tr>';
                }).join('') + '</tbody></table></div>';
        }
        if (r.total && r.postes.length) {
            h += '<p class="outil__budget">Budget indicatif : <strong>' + fourchette(r.total.min, r.total.max) + ' TTC</strong></p>'
                + '<ul class="outil__postes">' + r.postes.map(function (p) {
                    return '<li>' + esc(p.l) + ' : ' + nb(p.q, p.d === undefined ? 1 : p.d) + ' ' + esc(p.u) + ' × ' + unitaire(p)
                        + ' = ' + fourchette(p.q * p.prix.min, p.q * p.prix.max) + '</li>';
                }).join('') + '</ul>';
        } else if (r.postes && !grille) {
            h += '<p class="outil__note">Le budget ne s’affiche pas : la grille de prix n’a pas pu être chargée.</p>';
        }
        (r.listes || []).forEach(function (l) {
            if (!l.items.length) return;
            h += '<p class="outil__titre-liste">' + esc(l.titre) + '</p><ul class="outil__liste">'
                + l.items.map(function (i) { return '<li>' + riche(i, base) + '</li>'; }).join('') + '</ul>';
        });
        if (r.texte) h += '<label class="outil__texte"><span>Texte à copier, puis à relire</span><textarea readonly rows="14">' + esc(r.texte) + '</textarea></label>';
        (r.notes || []).forEach(function (n) { h += '<p class="outil__note">' + riche(n, base) + '</p>'; });
        if (r.total && r.postes.length) h += '<p class="outil__note">' + riche('Ordre de grandeur tiré de notre [grille de tarifs](tarifs-terrassement-2026.html), ne vaut pas devis.', base) + '</p>';
        return h;
    }

    // Le même résultat en texte : copie, impression, message du formulaire de devis.
    function resume(def, v, r) {
        var out = [def.titre, ''];
        def.champs.forEach(function (c) {
            if (!visible(def, c, v)) return;
            var x = v[c.id];
            if (c.c) { if (x) out.push('- ' + c.l); return; }
            if (c.o) c.o.forEach(function (o) { if (String(o[0]) === String(x)) x = o[1]; });
            else if (!c.t) x = nb(+x, 2);
            if (x !== '' && x !== undefined) out.push('- ' + c.l + ' : ' + x);
        });
        out.push('');
        if (r.verdict) out.push(nu(r.verdict));
        r.lignes.forEach(function (l) { out.push(nu(l[0]) + ' : ' + nu(l[1])); });
        if (r.total && r.postes.length) {
            out.push('Budget indicatif : ' + fourchette(r.total.min, r.total.max) + ' TTC (grille STP Terrassement, ne vaut pas devis)');
            r.postes.forEach(function (p) { out.push('- ' + p.l + ' : ' + fourchette(p.q * p.prix.min, p.q * p.prix.max)); });
        }
        (r.listes || []).forEach(function (l) {
            if (!l.items.length) return;
            out.push('', l.titre);
            l.items.forEach(function (i) { out.push('- ' + nu(i)); });
        });
        if (r.texte) out.push('', r.texte);
        return out.join('\n').replace(/ /g, ' ');
    }

    function visible(def, c, v) {
        return !c.si || String(v[c.si[0]]).match(new RegExp('^(' + c.si[1] + ')$'));
    }

    function html(def, opts) {
        opts = opts || {};
        var base = opts.base || '';
        var v = defauts(def);
        var r = calcul(def, v);
        var t = opts.niveau || 'h3';
        return '<div class="outil" id="outil-' + def.id + '" data-outil="' + def.id + '" data-base="' + esc(base) + '" role="group" aria-labelledby="outil-' + def.id + '-t">\n'
            + '<' + t + ' id="outil-' + def.id + '-t" class="outil__titre">' + esc(def.titre) + '</' + t + '>\n'
            + '<p class="outil__intro">' + riche(def.intro, base) + '</p>\n'
            + '<div class="outil__champs">' + def.champs.map(function (c) { return champHtml(def, c); }).join('') + '</div>\n'
            + '<div class="outil__resultat" aria-live="polite">' + resultatHtml(def, r, base) + '</div>\n'
            + '<div class="outil__actions">'
            + '<a class="btn btn-primary" data-act="devis" href="' + base + 'devis-gratuit.html">Recevoir un devis précis</a>'
            + '<button type="button" data-act="imprimer">Imprimer ou PDF</button>'
            + '<button type="button" data-act="copier">Copier le récapitulatif</button>'
            + (opts.embed ? '' : '<button type="button" data-act="integrer" aria-expanded="false">Intégrer à mon site</button>')
            + '</div>\n'
            + '<p class="outil__etat" role="status"></p>\n'
            + (opts.embed ? '' : '<div class="outil__embed" hidden><label for="o-' + def.id + '-code">Code à coller dans votre page (gratuit)</label><textarea id="o-' + def.id + '-code" readonly rows="4">'
                + esc(code(def)) + '</textarea></div>\n')
            + '<details class="outil__methode"><summary>Comment c’est calculé</summary><p>' + riche(def.methode, base) + '</p></details>\n'
            + '</div>';
    }

    // Lien en nofollow : Google demande de ne pas transmettre de signal depuis un widget distribué.
    function code(def) {
        return '<iframe src="' + SITE + 'outils/embed.html?outil=' + def.id + '" title="' + esc(def.titre) + '" width="100%" height="760" style="border:0" loading="lazy"></iframe>\n'
            + '<p><a href="' + SITE + def.page + '#outil-' + def.id + '" rel="nofollow">' + esc(def.titre) + ' : STP Terrassement</a></p>';
    }

    // --- Navigateur ---------------------------------------------------------

    function lire(box, def) {
        var v = {};
        def.champs.forEach(function (c) {
            var el = box.querySelector('[name="' + c.id + '"]');
            if (c.c) v[c.id] = el.checked;
            else if (c.o || c.t) v[c.id] = el.value;
            else {
                var n = parseFloat(String(el.value).replace(',', '.'));
                v[c.id] = isFinite(n) && n > 0 ? (c.max ? Math.min(n, c.max) : n) : 0;
            }
        });
        return v;
    }

    var chargement = null;
    function chargerGrille(base) {
        if (grille) return Promise.resolve();
        if (!chargement) {
            chargement = fetch((base === SITE || base === '/' ? '/' : base) + 'tarifs.json')
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (d) { if (d && d.prestations) setGrille(d.prestations); })
                .catch(function () { chargement = null; });
        }
        return chargement;
    }

    function suivi(nom, def) {
        try {
            if (window.plausible) window.plausible(nom, { props: { outil: def.id } });
            if (window.gtag) window.gtag('event', nom, { outil: def.id });
        } catch (e) { /* la mesure ne doit jamais casser l'outil */ }
    }

    function brancher(box) {
        var def = get(box.getAttribute('data-outil'));
        if (!def || box.hasAttribute('data-pret')) return;
        box.setAttribute('data-pret', '');
        var base = box.getAttribute('data-base');
        var res = box.querySelector('.outil__resultat');
        var etat = box.querySelector('.outil__etat');
        var vu = false;

        function montrer(v) {
            def.champs.forEach(function (c) {
                if (!c.si) return;
                box.querySelector('[name="' + c.id + '"]').closest('label').hidden = !visible(def, c, v);
            });
        }
        function recap() { var v = lire(box, def); return resume(def, v, calcul(def, v)); }
        function maj() {
            chargerGrille(base).then(function () {
                var v = lire(box, def);
                montrer(v);
                res.innerHTML = resultatHtml(def, calcul(def, v), base);
            });
            etat.textContent = '';
            if (!vu) { vu = true; suivi('Outil utilisé', def); }
        }
        montrer(lire(box, def));
        box.addEventListener('focusin', function () { chargerGrille(base); }, { once: true });
        box.addEventListener('input', maj);
        box.addEventListener('change', maj);

        box.addEventListener('click', function (e) {
            var b = e.target.closest('[data-act]');
            if (!b) return;
            var act = b.getAttribute('data-act');
            if (act === 'devis') {
                // Le récapitulatif suit la personne jusqu'au formulaire, après le # de l'adresse : il ne
                // part pas au serveur et marche aussi depuis un site tiers. js/devis-outil.js le lit.
                b.href = b.href.split('#')[0] + '#projet=' + encodeURIComponent(recap().slice(0, 1500));
                suivi('Outil vers devis', def);
            }
            if (act === 'copier') {
                chargerGrille(base).then(function () {
                    return navigator.clipboard.writeText(recap());
                }).then(function () { etat.textContent = 'Récapitulatif copié.'; })
                    .catch(function () { etat.textContent = 'La copie a été refusée par le navigateur : sélectionnez le texte à la main.'; });
            }
            if (act === 'imprimer') chargerGrille(base).then(function () { imprimer(def, recap()); suivi('Outil imprimé', def); });
            if (act === 'integrer') {
                var bloc = box.querySelector('.outil__embed');
                bloc.hidden = !bloc.hidden;
                b.setAttribute('aria-expanded', String(!bloc.hidden));
                if (!bloc.hidden) bloc.querySelector('textarea').select();
            }
        });
    }

    // Une feuille propre, sans le menu ni le guide autour : seul le récapitulatif est imprimé.
    function imprimer(def, texte) {
        var old = document.getElementById('outil-feuille');
        if (old) old.remove();
        var f = document.createElement('section');
        f.id = 'outil-feuille';
        var lignes = texte.split('\n');
        f.innerHTML = '<h1></h1><pre></pre><p></p>';
        f.querySelector('h1').textContent = lignes[0];
        f.querySelector('pre').textContent = lignes.slice(2).join('\n');
        f.querySelector('p').textContent = 'Calculé le ' + new Date().toLocaleDateString('fr-FR') + ' avec ' + SITE + def.page
            + ' — STP Terrassement, 07 45 14 20 49. Estimation indicative, ne vaut pas devis.';
        document.body.appendChild(f);
        document.documentElement.classList.add('outil-impression');
        var fin = function () { document.documentElement.classList.remove('outil-impression'); f.remove(); window.removeEventListener('afterprint', fin); };
        window.addEventListener('afterprint', fin);
        window.print();
    }

    function demarrer() {
        document.querySelectorAll('[data-outil]').forEach(brancher);
    }

    return { add: add, get: get, defs: defs, setGrille: setGrille, P: P, nb: nb, euros: euros, pluriel: pluriel, html: html, calcul: calcul,
        defauts: defauts, charger: chargerGrille, resume: resume, resultatHtml: resultatHtml, brancher: brancher, demarrer: demarrer, SITE: SITE, code: code };
});
