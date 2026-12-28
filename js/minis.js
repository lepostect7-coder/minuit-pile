// Les mini-jeux d'adresse (la route et la pile) : le même écran, le même départ, la même fin.
// Ils sont gratuits, et rapportent quelques pièces, avec une limite par jour pour les deux ensemble.
import { Route, VOITURES, vignetteRoute } from './route.js';
import { Pile, vignettePile } from './pile.js';
export const MAX_JOUR = 60, MAX_PARTIE = 20;
export const miniVide = () => ({ j: -1, gagne: 0, km: 0, pile: 0, auto: 0 });
export function lireMini(g) { const n = (v, a, b, d) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, q = g || {}, m = { j: n(q.j, -1, 99999, -1) | 0, gagne: n(q.gagne, 0, MAX_JOUR, 0) | 0, km: n(q.km, 0, 999, 0), pile: n(q.pile, 0, 9999, 0) | 0, auto: 0 }; m.auto = VOITURES[q.auto] && VOITURES[q.auto].km <= m.km ? q.auto : 0; return m; }
// o : { $, moi, son, va, garder, jourDe, tete(content), montrerPieces }
export function creerMinis({ $, moi, son, va, garder, jourDe, tete, montrerPieces }) {
  const E = { quoi: '', phase: 'choix', jeu: null, d: 0, f: false, t: false, tape: false, auto: 0, fin: null }, cmd = { d: 0, f: false, t: false }, km = v => v.toFixed(2).replace('.', ','), P = $('arcadeCarte');
  const reste = () => { const m = moi.mini; if (m.j !== jourDe()) Object.assign(m, { j: jourDe(), gagne: 0 }); return MAX_JOUR - m.gagne; };
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; }, bouton = (t, f, c = 'gros') => { const b = el('button', c, t); b.addEventListener('click', f); return b; };
  const phase = p => { E.phase = p; $('arcade').dataset.phase = p; $('arcade').dataset.jeu = E.quoi; P.hidden = p === 'jeu'; };
  function choix() {
    phase('choix'); son.moteur(-1); E.jeu = E.quoi === 'route' ? new Route(E.auto) : new Pile(); const g = reste(), sous = el('p', 'sous', g ? `Jusqu’à ${MAX_PARTIE} pièces par partie. Encore ${g} à gagner aujourd’hui.` : 'Plus de pièces à gagner aujourd’hui. Pour le record !');
    if (E.quoi === 'route') {
      const v = VOITURES[E.auto], ok = v.km <= moi.mini.km, c = el('canvas'); c.width = 300; c.height = 210; const x = c.getContext('2d'); x.translate(150, 196); x.scale(2, 2); import('./route.js').then(m => { m.voiture(x, v, 0, false, ok ? tete(true) : null); if (!ok) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#0c1220dd'; x.fillRect(-80, -110, 160, 120); } });
      const tourner = s => { E.auto = (E.auto + s + VOITURES.length) % VOITURES.length; son.jouer('tic', .7); choix(); }, r = el('div', 'garage'), m = el('div'); const g1 = bouton('', () => tourner(-1), 'petit fl g'), g2 = bouton('', () => tourner(1), 'petit fl'); g1.setAttribute('aria-label', 'Voiture d’avant'); g2.setAttribute('aria-label', 'Voiture d’après'); m.append(c, el('b', '', v.nom), el('small', '', ok ? v.mot : `À débloquer : roule ${km(v.km)} km en une partie`)); r.append(g1, m, g2);
      const go = bouton('Démarrer', lancer); go.disabled = !ok; P.replaceChildren(el('h2', '', 'Avant minuit'), el('p', '', 'Roule le plus loin possible avant minuit. Chaque portique te rend du temps. Frôle les voitures pour remplir ton turbo.'), r, el('p', 'record', moi.mini.km ? `Ton record : ${km(moi.mini.km)} km` : 'Pas encore de record'), sous, go);
    } else P.replaceChildren(el('h2', '', 'La pile de minuit'), el('p', '', 'Touche l’écran pour poser l’objet. Ce qui dépasse tombe. Quatre « Pile ! » de suite, et la pile s’élargit. On dit que la lune est à 100.'), el('p', 'record', moi.mini.pile ? `Ton record : ${moi.mini.pile}` : 'Pas encore de record'), sous, bouton('Commencer', lancer));
  }
  function lancer() { E.jeu = E.quoi === 'route' ? new Route(E.auto) : new Pile(); if (E.quoi === 'route') moi.mini.auto = E.auto; E.d = 0; E.f = E.t = E.tape = false; E.fin = null; phase('jeu'); if (E.quoi === 'route') son.jouer('tic', 1); }
  function fin() {
    const j = E.jeu, route = E.quoi === 'route', score = route ? j.km : j.n, avant = moi.mini[route ? 'km' : 'pile'], record = score > avant, brut = route ? Math.floor(j.km * 2 + j.pieces / 12) : Math.floor(j.n / 3), gain = Math.max(0, Math.min(brut, MAX_PARTIE, reste())), neuves = route ? VOITURES.filter(v => v.km > avant && v.km <= score) : [];
    moi.mini.gagne += gain; moi.pieces += gain; if (record) moi.mini[route ? 'km' : 'pile'] = score; garder(); montrerPieces(); son.moteur(-1); if (record && score > (route ? .3 : 3)) son.jouer('victoire', .8); phase('fin');
    const l = el('div', 'bilan'), li = (a, b) => { const q = el('div'); q.append(el('b', '', a), el('small', '', b)); return q; }; if (route) l.append(li(`${km(j.km)} km`, 'Distance'), li(j.froles, 'Frôlés'), li(`+${gain}`, 'Pièces')); else l.append(li(j.n, 'Étages'), li(j.parfaits, '« Pile ! »'), li(`+${gain}`, 'Pièces'));
    const r = el('div', 'suite'); r.append(bouton('Arrêter', quitter, 'petit'), bouton('Encore', lancer)); if (route) r.prepend(bouton('Garage', choix, 'petit')); P.replaceChildren(el('h2', '', record ? 'Nouveau record !' : route ? 'Minuit pile !' : 'Patatras !'), l, ...neuves.map(v => el('p', 'neuve', `Nouvelle voiture : ${v.nom}`)), el('p', 'sous', record ? 'Personne n’a fait mieux. Sur cet appareil.' : `Ton record : ${route ? km(moi.mini.km) + ' km' : moi.mini.pile}`), r);
  }
  function quitter() { son.moteur(-1); E.phase = 'choix'; va('mini'); }
  const tenir = (id, a, r) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } a(); }); for (const f of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(f, r); };
  const bas = { g: false, d: false }, sens = () => { E.d = (bas.d ? 1 : 0) - (bas.g ? 1 : 0); }; tenir('rGauche', () => { bas.g = true; sens(); }, () => { bas.g = false; sens(); }); tenir('rDroite', () => { bas.d = true; sens(); }, () => { bas.d = false; sens(); }); tenir('rFrein', () => { E.f = true; }, () => { E.f = false; }); tenir('rTurbo', () => { E.t = true; }, () => { E.t = false; });
  $('arcadeDessin').addEventListener('pointerdown', () => { if (E.phase === 'jeu') E.tape = true; }); $('arcadeRetour').addEventListener('click', quitter);
  const touche = (e, v) => { if (!$('arcade') || $('arcade').hidden || E.phase !== 'jeu') return; if (e.key === 'ArrowLeft') bas.g = v; else if (e.key === 'ArrowRight') bas.d = v; else if (e.key === 'ArrowDown') E.f = v; else if (e.key === 'ArrowUp') E.t = v; else if (e.key === ' ') { if (v && !e.repeat) E.tape = E.t = true; if (!v) E.t = false; } else return; e.preventDefault(); sens(); }; addEventListener('keydown', e => touche(e, true)); addEventListener('keyup', e => touche(e, false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) son.moteur(-1); });
  const SONS = { compte: ['tic', 1], partez: ['cloche', .6], choc: ['seisme', .8], carton: ['pouf', .9], piece: ['point', .45], lune: ['bulle', .9], frole: ['fumee', .7], turbo: ['fumee', 1], etape: ['attrape', .8], minuit: ['cloche', 1], pile: ['point', .9], pose: ['pouf', .6], rate: ['rate', .8], lieu: ['attrape', .8] };
  return {
    ouvrir(q) { E.quoi = q; E.auto = moi.mini.auto; bas.g = bas.d = false; va('arcade'); choix(); },
    image(t, dt) {
      const c = $('arcadeDessin'), d = Math.min(E.quoi === 'route' ? 1.5 : 2, devicePixelRatio || 1), L = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!L || !E.jeu) return; if (c.width !== L || c.height !== H) { c.width = L; c.height = H; } const x = c.getContext('2d'), j = E.jeu;
      if (E.phase === 'jeu') { cmd.d = E.d; cmd.f = E.f; cmd.t = E.t; if (E.quoi === 'route') { const n = Math.max(1, Math.ceil(dt / .02)); const ev = []; for (let i = 0; i < n; i++) { j.avancer(dt / n, cmd); ev.push(...j.ev); } for (const e of ev) if (SONS[e]) son.jouer(...SONS[e]); son.moteur(j.fini ? Math.max(0, .5 - j.fini * .4) : .12 + j.vit / 12000 * .8); const b = $('rTurbo'); b.style.setProperty('--p', j.turbo); b.classList.toggle('pret', j.turbo >= 1 / 3); if (j.fini > 2.6) fin(); } else { j.avancer(dt, E.tape); for (const e of j.ev) if (SONS[e]) son.jouer(...SONS[e]); if (j.fini > 1.7) fin(); } E.tape = false; }
      j.dessiner(x, L, H, t, tete(!(j.choc > .3 || j.fini)));
    } };
}
export const VIGNETTES = { route: vignetteRoute, pile: vignettePile };
