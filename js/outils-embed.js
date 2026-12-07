/* outils/embed.html?outil=ID : un seul outil, pour les sites qui l'intègrent. */
(function () {
    'use strict';
    var O = window.StpOutils, place = document.getElementById('outil-seul');
    var def = O && O.get(new URLSearchParams(location.search).get('outil') || '');
    if (!def) {
        place.className = '';
        place.innerHTML = '<p>Outil introuvable. Voir la <a href="' + O.SITE + 'outils.html" target="_blank" rel="noopener">liste des outils</a>.</p>';
        return;
    }
    document.title = def.titre + ' : STP Terrassement';
    function dessiner() {
        place.innerHTML = O.html(def, { base: O.SITE, niveau: 'h1', embed: true });
        // Tous les liens sortent du cadre : le site hôte reste en place.
        place.addEventListener('click', function (e) {
            var a = e.target.closest('a');
            if (a) { a.target = '_blank'; a.rel = 'noopener'; }
        }, true);
        O.demarrer();
        place.className = '';
    }
    O.charger('/').then(dessiner, dessiner);
})();
