/* Favoris Google — STP Terrassement
 *
 * Depuis le 1er décembre 2026, « Sources préférées » (Recherche) et « Suivre » (Discover) ne font
 * plus qu'une fonction : les favoris Google. Un lecteur qui met le site en favori voit ses pages
 * remonter dans « À la une », Discover et les résumés IA (badge « Favori »).
 *
 * Chaque bouton est un simple lien <a data-gfav href="https://www.google.com/preferences/favorites?q=...">
 * qui fonctionne sans JavaScript. Ce module l'améliore : au clic, et seulement au clic, il charge
 * le script de Google (publisher.mjs) et ouvre la fenêtre officielle d'ajout. Aucun script tiers
 * n'est donc chargé tant que le visiteur ne l'a pas demandé (CNIL, performance). Si le script ne
 * répond pas à temps, le lien profond s'ouvre à la place : le clic n'est jamais perdu.
 *
 * Après l'envoi réussi d'un formulaire de devis (événement stp:lead émis par js/script.js), le
 * formulaire laisse place à une confirmation, de même hauteur pour ne rien décaler, qui propose
 * le même bouton (emplacement post_action).
 *
 * La mesure des clics (google_favorite_click + emplacement) est faite par js/track.js, comme les
 * autres micro-conversions : rien ne part tant qu'aucun outil de mesure n'est chargé.
 */
const DEEPLINK = 'https://www.google.com/preferences/favorites?q=stp-terrassement.com';
const MODULE = 'https://news.google.com/swg/js/v1/publisher.mjs';
// sous les 5 s d'« activation utilisateur » du navigateur : au-delà, la fenêtre de Google ou
// le lien de repli seraient bloqués comme fenêtre surgissante
const WAIT_MS = 4000;

let api = null;

function load() {
  if (!api) {
    api = import(MODULE).then((m) => {
      const p = m.preferredSource;
      // le site n'a pas de thème sombre : la fenêtre de Google suit le thème clair du site
      p.init({ theme: 'light', lang: 'fr' });
      return p;
    });
    api.catch(() => { api = null; }); // un échec réseau ne condamne pas le clic suivant
  }
  return api;
}

function within(promise, ms) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(reject, ms))]);
}

document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[data-gfav]');
  // clic du milieu, Ctrl/Cmd+clic : le visiteur veut un onglet, on le laisse faire
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  within(load(), WAIT_MS)
    .then((p) => p.addPreferredSource())
    .catch(() => { window.open(a.href, '_blank', 'noopener'); });
});

/* ---------- confirmation après envoi d'un devis (post_action) ---------- */
let lastForm = null;
document.addEventListener('submit', (e) => { lastForm = e.target; }, true);

document.addEventListener('stp:lead', () => {
  const form = lastForm;
  lastForm = null;
  if (!form || !form.isConnected || form.style.display === 'none') return;
  const done = document.createElement('div');
  done.className = 'gfav-done';
  done.setAttribute('role', 'status');
  done.tabIndex = -1;
  done.style.minHeight = form.offsetHeight + 'px';
  done.innerHTML =
    '<p class="gfav-done-title">Demande envoyée, merci !</p>' +
    '<p>Nous vous répondons sous 24 h. En attendant, retrouvez nos guides de prix en priorité dans Google, Discover et ses résumés IA.</p>' +
    '<a class="gfav" href="' + DEEPLINK + '" data-gfav data-placement="post_action" rel="noopener" target="_blank">' +
    '<i class="fa-brands fa-google" aria-hidden="true"></i> Ajouter STP Terrassement aux favoris Google</a>' +
    '<p><button type="button" class="gfav-again">Envoyer une autre demande</button></p>';
  form.style.display = 'none';
  form.after(done);
  done.focus({ preventScroll: true });
  done.querySelector('.gfav-again').addEventListener('click', () => {
    done.remove();
    form.style.display = '';
    const input = form.querySelector('input:not([type="hidden"]):not([tabindex="-1"]), textarea');
    if (input) input.focus();
  });
});
