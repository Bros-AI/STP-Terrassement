/* outils.html : filtre la liste pendant la saisie. Sans JavaScript, la liste entière reste visible. */
(function () {
    'use strict';
    var q = document.getElementById('outils-q'), nb = document.getElementById('outils-nb');
    if (!q) return;
    function plat(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' '); }
    var items = [].slice.call(document.querySelectorAll('.outils-liste li')).map(function (li) { return [li, plat(li.textContent)]; });
    q.addEventListener('input', function () {
        var mots = plat(q.value).split(/\s+/).filter(Boolean), n = 0;
        items.forEach(function (x) {
            var ok = mots.every(function (m) { return x[1].indexOf(m) >= 0 || (m.length > 4 && /[sx]$/.test(m) && x[1].indexOf(m.slice(0, -1)) >= 0); });
            x[0].hidden = !ok;
            if (ok) n += 1;
        });
        document.querySelectorAll('section[data-famille]').forEach(function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
        nb.textContent = !mots.length ? '' : n ? n + (n > 1 ? ' outils' : ' outil') : 'Aucun outil ne correspond. Essayez un mot plus court.';
    });
})();
