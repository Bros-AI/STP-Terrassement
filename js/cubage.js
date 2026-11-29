/*
 * Calculateur de cubage et de foisonnement (blog/comment-calculer-volume-terrassement.html).
 *
 * Les coefficients sont ceux du tableau de la page, lus dans le formulaire.
 * Les prix ne sont pas écrits ici : ils viennent de tarifs.json, la grille du
 * site — une ligne changée dans la grille change le calculateur avec elle.
 * Sans la grille (hors ligne, fichier absent), les volumes s'affichent et le
 * budget reste masqué.
 */
(function () {
    'use strict';
    var form = document.getElementById('cubage');
    if (!form) return;

    var out = function (name) { return form.querySelector('[data-out="' + name + '"]'); };
    var num = function (id) {
        var v = parseFloat(String(document.getElementById(id).value).replace(',', '.'));
        return isFinite(v) && v > 0 ? v : 0;
    };
    var fr = function (n, digits) {
        return n.toLocaleString('fr-FR', { minimumFractionDigits: digits || 0, maximumFractionDigits: digits === undefined ? 1 : digits });
    };
    var euros = function (n) { return fr(Math.round(n / 10) * 10, 0) + ' €'; };

    // prestation de la grille → fourchette au m³
    var grid = null;
    var price = function (label) {
        if (!grid) return null;
        for (var i = 0; i < grid.length; i += 1) if (grid[i].prestation === label && grid[i].unite === 'm³') return grid[i];
        return null;
    };

    function compute() {
        var sol = document.getElementById('cubage-sol');
        var opt = sol.options[sol.selectedIndex];
        var coef = parseFloat(opt.getAttribute('data-coef'));
        var place = num('cubage-longueur') * num('cubage-largeur') * num('cubage-profondeur');
        var box = form.querySelector('.cubage__result');
        if (!place) { box.hidden = true; return; }
        var foisonne = place * coef;
        out('place').textContent = fr(place) + ' m³';
        out('foisonne').textContent = fr(foisonne) + ' m³';
        out('coef').textContent = fr(coef, 2);
        out('bennes8').textContent = String(Math.ceil(foisonne / 8));
        out('bennes15').textContent = String(Math.ceil(foisonne / 15));

        var dig = price(opt.getAttribute('data-prestation'));
        var haul = price('Évacuation de déblais inertes, chargement + transport + ISDI, décharge à moins de 10 km');
        var budget = form.querySelector('.cubage__budget');
        if (dig && haul) {
            // On creuse le volume en place, on évacue le volume foisonné.
            out('budget').textContent = euros(place * dig.min + foisonne * haul.min) + ' à ' + euros(place * dig.max + foisonne * haul.max) + ' TTC';
            out('detail').textContent = 'Terrassement ' + fr(dig.min, 0) + ' à ' + fr(dig.max, 0) + ' €/m³ en place, évacuation '
                + fr(haul.min, 0) + ' à ' + fr(haul.max, 0) + ' €/m³ foisonné (décharge à moins de 10 km).';
            budget.hidden = false;
        } else {
            budget.hidden = true;
        }
        box.hidden = false;
    }

    form.addEventListener('input', compute);
    form.addEventListener('change', compute);

    fetch(form.getAttribute('data-grille'))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { grid = d && d.prestations ? d.prestations : null; compute(); })
        .catch(function () { compute(); });
    compute();
})();
