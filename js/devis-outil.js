/*
 * Page de devis : reprend dans « Votre projet » le récapitulatif d'un outil (js/outils.js),
 * passé après le # de l'adresse. La personne le relit, le modifie et l'envoie elle-même.
 */
(function () {
    'use strict';
    var m = /^#projet=(.+)$/.exec(location.hash);
    var msg = document.getElementById('lead-message');
    if (!m || !msg) return;
    try {
        if (!msg.value) { msg.value = decodeURIComponent(m[1]).slice(0, 1500); msg.rows = 8; }
    } catch (e) { /* adresse abîmée : le formulaire reste vide */ }
    history.replaceState(null, '', location.pathname + location.search);
})();
