// Relie tout : écrans, commandes, partie, réseau et affichage.
import { T, faireMonde, marcher, dansLaVue, voit, OBJETS } from './monde.js';
import { Partie, PERSOS, CLOCHES, CACHE, RECHARGE, MAX_JOUEURS, vitesse, lire } from './regles.js';
import { Robot } from './robots.js';
import { scene, affiche, perso, redessiner } from './dessin.js';
import { ouvrir, nouveauCode, direct, surClaude } from './reseau.js';
import * as son from './son.js';

const $ = i => document.getElementById(i), toile = $('toile'), ctx = toile.getContext('2d', { alpha: false });
const moi = { nom: '', perso: 0 };
try { const g = JSON.parse(localStorage.getItem('minuitpile') || '{}'); moi.nom = String(g.nom || '').slice(0, 10); moi.perso = Math.max(0, Math.min(3, g.perso | 0)); son.reglages.musique = g.musique !== false; son.reglages.sons = g.sons !== false; } catch { }
const garder = () => { try { localStorage.setItem('minuitpile', JSON.stringify({ ...moi, ...son.reglages })); } catch { } };

// --- Écrans -------------------------------------------------------------
let ecran = 'accueil', avant = 'accueil';
function va(e) { if (e === 'retour') e = avant; else if (e === 'perso' || e === 'aide') avant = ecran; ecran = e; document.querySelectorAll('.ecran').forEach(s => { s.hidden = s.id !== e; }); $('jeu').hidden = !['jeu', 'fin', 'menuPause'].includes(e); if (e === 'accueil') son.musique('menu'); }
document.querySelectorAll('[data-va]').forEach(b => b.addEventListener('click', () => va(b.dataset.va)));
document.addEventListener('pointerdown', son.reveiller); document.addEventListener('pointerup', son.reveiller); document.addEventListener('keydown', son.reveiller);
document.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.action')) son.jouer('clic'); });
const voirSons = () => document.querySelectorAll('.son').forEach(b => b.setAttribute('aria-pressed', son.reglages[b.dataset.son]));
document.querySelectorAll('.son').forEach(b => b.addEventListener('click', () => { son.reglages[b.dataset.son] = !son.reglages[b.dataset.son]; son.appliquer(); voirSons(); garder(); })); voirSons();

PERSOS.forEach((p, i) => {
  const b = document.createElement('button'), c = document.createElement('canvas'); c.width = 184; c.height = 184; const x = c.getContext('2d'); x.scale(2.7, 2.7); x.translate(34, 61); perso(x, i, { dir: .9, t: 1 });
  b.append(c, p.nom); b.addEventListener('click', () => { moi.perso = i; montrerPerso(); garder(); direQui(); }); $('choix').append(b);
});
function montrerPerso() { const p = PERSOS[moi.perso]; [...$('choix').children].forEach((b, i) => b.setAttribute('aria-pressed', i === moi.perso)); $('devise').textContent = `${p.nom}, ${p.espece}. ${p.mot}`; $('pvProie').textContent = `${p.proie[1]} : ${p.proie[2]}`; $('pvChasse').textContent = `${p.chasse[1]} : ${p.chasse[2]}`; }
montrerPerso(); $('nom').value = moi.nom; $('nom').addEventListener('input', () => { moi.nom = $('nom').value.trim().slice(0, 10); garder(); });

// --- Commandes ----------------------------------------------------------
const cmd = { mx: 0, my: 0, f: 0, p: 0 }, touches = new Set(); let doigt = null, base = [96, 0];
const stick = $('stick'), bouton = stick.firstElementChild;
$('jeu').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault();
  // Le joystick vit à gauche. Un doigt égaré à droite ne le vole plus, et un nouvel appui reprend toujours la main.
  if (e.pointerType !== 'mouse' && e.clientX > innerWidth * .62) return; lacher(); doigt = e.pointerId; base = [e.clientX, e.clientY]; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; });
addEventListener('pointermove', e => { if (e.pointerId !== doigt) return; const x = e.clientX - base[0], y = e.clientY - base[1], d = Math.hypot(x, y), f = Math.min(1, d / 54); cmd.mx = d ? x / d * f : 0; cmd.my = d ? y / d * f : 0; bouton.style.transform = `translate(${cmd.mx * 54}px,${cmd.my * 54}px)`; });
function lacher(e) { if (e && e.pointerId !== doigt) return; doigt = null; cmd.mx = cmd.my = 0; bouton.style.transform = ''; stick.style.left = stick.style.top = ''; }
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
// Filet de sécurité : plus aucun doigt sur l'écran, donc plus de joystick.
for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, e => { if (!e.touches.length) lacher(); });
const appui = (id, k) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); cmd[k]++; envoi = 0; }); appui('attraper', 'f'); appui('pouvoir', 'p');
addEventListener('keydown', e => { if (ecran !== 'jeu' || e.repeat) return; if (e.code === 'Space') { cmd.f++; e.preventDefault(); } if (e.code === 'KeyE') cmd.p++; touches.add(e.code); });
addEventListener('keyup', e => touches.delete(e.code)); addEventListener('blur', () => { touches.clear(); lacher(); });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
$('jeu').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
function lireCommandes() {
  if (doigt !== null) return;
  const a = (...k) => k.some(c => touches.has(c)); let x = a('ArrowRight', 'KeyD') - a('ArrowLeft', 'KeyA'), y = a('ArrowDown', 'KeyS') - a('ArrowUp', 'KeyW'); const d = Math.hypot(x, y) || 1, f = a('ShiftLeft', 'ShiftRight') ? .5 : 1; cmd.mx = x / d * f; cmd.my = y / d * f;
}

// --- Partie -------------------------------------------------------------
let mode = null, partie = null, robots = [], vue = null, lien = null, codeActuel = '', monId = 'moi', envoi = 0, recu = 0, reste = 0;
let monde = null, vis = new Map(), traces = [], effets = [], dernierEv = 0, cam = { x: 720, y: 520 }, cleHaut = '', ticAvant = 99, estChasseur = null, lancee = false, jeton = 0;
const entrees = new Map(), absents = new Map(), nomDe = () => moi.nom || PERSOS[moi.perso].nom;
const nettoyer = () => { vis = new Map(); traces = []; effets = []; dernierEv = 0; vue = null; monde = null; estChasseur = null; ticAvant = 99; entrees.clear(); lacher(); };

function solo(n) {
  quitter(); mode = 'solo'; monId = 'moi'; partie = new Partie(); partie.ajouter('moi', nomDe(), moi.perso);
  for (let i = 0; i < n; i++) ajouterRobot();
  partie.nouveauMatch(); lancee = true; va('jeu'); son.musique('partie');
}
document.querySelectorAll('[data-robots]').forEach(b => b.addEventListener('click', () => solo(+b.dataset.robots)));
function ajouterRobot() { const pris = partie.joueurs.map(j => j.perso), p = [0, 1, 2, 3].find(i => !pris.includes(i)) ?? robots.length % 4, id = 'robot' + Date.now().toString(36) + robots.length; if (partie.ajouter(id, 'Bot ' + PERSOS[p].nom, p, true)) robots.push(new Robot(id)); }

function quitter() { jeton++; lien?.quitter(); lien = null; mode = null; partie = null; robots = []; lancee = false; nettoyer(); }
const accueil = m => { quitter(); $('avis').textContent = m || ''; va(m ? 'enligne' : 'accueil'); son.musique('menu'); };
const MESSAGES = {
  acces: "Le jeu en ligne ne s'ouvre pas ici. Il faut être connecté à Claude et avoir été invité sur cette page. L'entraînement marche quand même.",
  reseau: 'Pas de connexion. Vérifie le Wi-Fi, puis réessaie.',
  barriere: "La partie existe, mais vos deux appareils n'arrivent pas à se parler. Mettez-vous tous sur le même Wi-Fi.",
};
const direQui = () => { if (lien && mode === 'invite') lien.publier({ n: nomDe(), c: moi.perso }); if (partie && mode === 'hote') { const j = partie.joueurs.find(q => q.id === monId); if (j && !lancee) j.perso = moi.perso; } };
const pause = ms => new Promise(r => setTimeout(r, ms));

async function connecter(code, hote) {
  quitter(); const j = jeton; $('avis').textContent = 'Connexion…'; $('creer').disabled = $('rejoindre').disabled = true;
  try {
    const l = await ouvrir(code, hote); if (j !== jeton) return l.quitter();
    lien = l; lien.siPerdu(() => { if (lien === l) accueil('La connexion a été coupée.'); });
    for (let i = 0; i < 50 && !lien.id; i++) { await pause(100); if (j !== jeton) return; }
    if (!lien.id) throw Object.assign(new Error(), { nom: 'acces' });
    monId = lien.id; codeActuel = code;
    if (hote) {
      mode = 'hote'; partie = new Partie(); partie.ajouter(monId, nomDe(), moi.perso); lien.publier({ h: 1, n: nomDe(), c: moi.perso });
    } else {
      let h; for (let i = 0; i < 60 && !h; i++) { h = lien.autres().find(a => a.etat.h === 1); if (!h) await pause(100); if (j !== jeton) return; }
      if (!h) return accueil(`Personne n'a créé de partie avec le code ${code}. Vérifie les lettres.`);
      mode = 'invite'; recu = performance.now(); lien.publier({ n: nomDe(), c: moi.perso, i: [0, 0, 0, 0] });
    }
    $('avis').textContent = ''; va('salon'); cleGens = '';
  } catch (e) { if (j === jeton) { if (e.nom === 'pris') { setTimeout(() => connecter(nouveauCode(), true)); return; } accueil(e.nom === 'introuvable' ? `Personne n'a créé de partie avec le code ${code}. Vérifie les lettres.` : MESSAGES[e.nom] || (surClaude() ? MESSAGES.acces : MESSAGES.reseau)); }; }
  finally { $('creer').disabled = $('rejoindre').disabled = false; }
}
document.querySelector('#enligne [data-va=accueil]').addEventListener('click', () => accueil());
$('creer').addEventListener('click', () => connecter(nouveauCode(), true));
$('rejoindre').addEventListener('click', () => { const c = $('code').value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(c)) { $('avis').textContent = 'Le code contient 4 lettres.'; return; } connecter(c, false); });
// Sur le site public, le lien d'invitation contient déjà le code.
const adresse = () => location.href.split(/[?#]/)[0] + '?code=' + codeActuel;
$('inviter').addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ title: 'Minuit Pile', text: `Rejoins-moi dans Minuit Pile, code ${codeActuel}`, url: adresse() }); else { await navigator.clipboard.writeText(adresse()); $('inviter').textContent = 'Lien copié'; setTimeout(() => { $('inviter').textContent = 'Envoyer le lien'; }, 2000); } } catch { } });
$('plusRobot').addEventListener('click', () => { if (partie && partie.joueurs.length < MAX_JOUEURS) ajouterRobot(); });
$('moinsRobot').addEventListener('click', () => { const r = robots.pop(); if (r) partie.retirer(r.id); });
$('lancer').addEventListener('click', () => { if (partie?.joueurs.length > 1) { partie.nouveauMatch(); lancee = true; } });
$('partir').addEventListener('click', () => accueil()); $('finMenu').addEventListener('click', () => accueil()); $('abandon').addEventListener('click', () => accueil());
$('pause').addEventListener('click', () => va('menuPause')); $('reprendre').addEventListener('click', () => va('jeu'));
$('revanche').addEventListener('click', () => { if (partie?.joueurs.length > 1) partie.nouveauMatch(); });

let cleGens = '';
function salonAJour() {
  const g = mode === 'hote' ? partie.joueurs : vue?.joueurs || [], cle = g.map(j => j.id + j.nom + j.perso).join() + mode;
  if (cle === cleGens) return; cleGens = cle; $('leCode').textContent = codeActuel;
  $('gens').replaceChildren(...g.map(j => { const l = document.createElement('li'), s = document.createElement('span'); s.textContent = PERSOS[j.perso].nom; l.append(j.nom + (j.id === monId ? ' (toi)' : ''), s); return l; }));
  const h = mode === 'hote'; $('lancer').hidden = $('reglesHote').hidden = !h; $('inviter').hidden = !direct(); $('lancer').disabled = g.length < 2;
  $('consigne').textContent = h ? (g.length < 2 ? 'Donne ce code à tes amis. Ils ouvrent la même page et touchent « Jouer à plusieurs ».' : `${g.length} joueurs sur ${MAX_JOUEURS}. Tout le monde est là ? Lance la partie.`) : "En attente. C'est le créateur de la partie qui lance.";
}

// L'hôte : fait entrer et sortir les joueurs, puis publie la photo.
function tenirHote(t) {
  const la = lien.autres();
  for (const a of la) { const e = a.etat; if (typeof e.n !== 'string') continue; absents.delete(a.id); let j = partie.joueurs.find(q => q.id === a.id); if (!j && ['attente', 'fin', 'match'].includes(partie.phase)) j = partie.ajouter(a.id, e.n.slice(0, 10) || 'Ami', e.c); if (j && partie.phase === 'attente') { j.nom = partie.nomLibre(e.n.slice(0, 10) || 'Ami', j.id); j.perso = Math.max(0, Math.min(3, e.c | 0)); } if (Array.isArray(e.i)) entrees.set(a.id, { mx: e.i[0], my: e.i[1], f: e.i[2], p: e.i[3] }); }
  // Une coupure de quelques secondes ne fait pas perdre sa place.
  for (const j of [...partie.joueurs]) if (!j.bot && j.id !== monId && !la.some(a => a.id === j.id)) { if (!absents.has(j.id)) absents.set(j.id, t); if (t - absents.get(j.id) < 5000) continue; partie.retirer(j.id); entrees.delete(j.id); if (lancee) annoncer(j.nom + ' est parti'); }
  if (lancee && partie.phase === 'attente') { lancee = false; va('salon'); son.musique('menu'); cleGens = ''; }
  if (t > envoi) { envoi = t + 50; lien.publier({ s: partie.photo() }); }
}
let attente = 0, cleEnvoi = '', photoAvant = null;
function tenirInvite(t) {
  const h = lien.autres().find(a => a.etat.h === 1);
  if (h?.etat.s && h.etat.s !== photoAvant) { photoAvant = h.etat.s; const v = lire(h.etat.s); if (v) { vue = v; recu = t; } }
  if (t - recu > 2500 && t > attente) { attente = t + 2600; if (ecran === 'jeu') annoncer('Partie en pause…'); }
  if (t - recu > 45000) return accueil('Le créateur de la partie ne répond plus.');
  const cle = [cmd.mx.toFixed(2), cmd.my.toFixed(2), cmd.f, cmd.p].join();
  if (cle !== cleEnvoi && t > envoi) { envoi = t + 45; cleEnvoi = cle; lien.publier({ i: [+cmd.mx.toFixed(2), +cmd.my.toFixed(2), cmd.f, cmd.p] }); }
  if (!vue) return;
  if (vue.phase === 'attente') { if (ecran === 'jeu' || ecran === 'fin' || ecran === 'menuPause') { va('salon'); cleGens = ''; son.musique('menu'); } }
}

// --- Affichage ----------------------------------------------------------
let L = 0, Ht = 0, dpr = 1, dprMax = 2, lent = 0;
function taille() { L = innerWidth; Ht = innerHeight; dpr = Math.min(dprMax, devicePixelRatio || 1); toile.width = Math.round(L * dpr); toile.height = Math.round(Ht * dpr); } addEventListener('resize', taille); taille();
function annoncer(m) { const a = $('annonce'); a.textContent = m; a.classList.remove('la'); void a.offsetWidth; a.classList.add('la'); }
const parId = id => vue.joueurs.find(j => j.id === id);

function evenements(je) {
  for (const e of vue.ev) {
    if (!Array.isArray(e) || !(e[0] > dernierEv)) continue; dernierEv = e[0];
    const [, type, x, y, a, b] = e, o = je && vis.get(je.id) || cam, d = Math.hypot(x - o.x, y - o.y), loin = Math.max(0, 1 - d / 620), pan = (x - o.x) / 400, moiMeme = je && a === je.id;
    const eff = (n, duree, val) => effets.push({ type: n, x, y, a: val, age: 0, duree });
    if (type === 'pas') { son.jouer('pas', loin * (moiMeme ? .35 : .9), pan); const j = parId(a); if (!moiMeme && d < 400 && !(je && vue.phase === 'cache' && je.eq === vue.eqChasse) && !(j && je && j.eq === je.eq)) eff('pas', .7); }
    else if (type === 'pouf') { son.jouer('pouf', loin, pan); if (je && dansLaVue(monde, je, je.eq === vue.eqChasse, x, y) || !je?.vivant) eff('pouf', .5); }
    else if (type === 'coup') { son.jouer('coup', loin, pan); if (d < 420) eff('coup', .22, Number(b) || 0); }
    else if (type === 'rate') { son.jouer('rate', loin, pan); eff('mot', 1, moiMeme ? 'Raté !' : 'Oups'); if (monde) for (const m of monde.objets) if (!m.haut && Math.hypot(m.x - x, m.y - y) < 50) m.secoue = 1; }
    else if (type === 'attrape') { son.jouer('attrape'); eff('attrape', .9); const q = parId(b); annoncer(je && b === je.id ? 'Attrapé !' : je && a === je.id ? 'Tu l’as eu !' : (q ? q.nom : '') + ' est attrapé'); }
    else if (type === 'pouvoir') { son.jouer(String(a), Math.max(loin, b === je?.id ? 1 : 0), pan); if (a === 'sonar') eff('sonar', .8); }
    else if (type === 'echo') { if (je && a === je.eq) { son.jouer('echo', .8, pan); eff('echo', 2.6); } }
    else if (type === 'cloche') { son.jouer('cloche'); annoncer(je?.vivant ? (je.eq === vue.eqChasse ? 'Minuit pile ! À toi de chasser' : 'Minuit pile ! Sauve-toi') : 'Minuit pile !'); }
    else if (type === 'ouverture') { son.jouer('ouverture'); if (je) annoncer(je.eq === vue.eqChasse ? 'Trouve-les !' : 'Il ouvre les yeux'); }
    else if (type === 'debut') { son.jouer('debut'); if (je && je.eq !== vue.eqChasse) annoncer(monde.zone.nom + ' : cache-toi !'); }
    else if (type === 'fin') { son.jouer(je && je.eq === a ? 'attrape' : 'fin'); setTimeout(() => { if (vue?.phase === 'fin') annoncer(a < 0 ? "L'aube se lève : égalité" : je && je.eq === a ? 'Manche gagnée !' : 'Manche perdue'); }, 1300); }
    else if (type === 'victoire') son.jouer('victoire');
  }
}

function tableau(je, chasse) {
  // Entre deux messages de l'hôte, chaque appareil continue le décompte tout seul.
  const passe = mode === 'invite' ? Math.min(3, (performance.now() - recu) / 1000) : 0, s = Math.max(0, Math.ceil(vue.reste - passe)), role = !je ? 'Spectateur' : !je.vivant ? 'Attrapé' : chasse ? 'Tu chasses' : 'Cache-toi', pv = je && PERSOS[je.perso][chasse ? 'chasse' : 'proie'][1];
  const cle = [vue.phase, s, role, pv, vue.joueurs.map(j => j.nom + j.score)].join();
  if (cle !== cleHaut) {
    cleHaut = cle; $('role').textContent = role; $('role').className = chasse && je?.vivant ? 'chasse' : ''; $('chrono').textContent = vue.phase === 'match' ? '' : s; $('quoi').textContent = { cache: 'avant la chasse', chasse: vue.cloche + 1 >= CLOCHES.length ? "avant l'aube" : 'avant la cloche', fin: 'avant la manche suivante' }[vue.phase] || ''; $('chrono').className = vue.phase === 'chasse' && s <= 8 ? 'vite' : '';
    $('scores').textContent = vue.joueurs.map(j => `${j.nom} ${j.score}`).join('  ·  '); $('jeu').classList.toggle('proie', !chasse); $('pouvoir').lastElementChild.textContent = pv || ''; $('pouvoir').classList.toggle('long', (pv || '').length > 9); $('yeux').querySelector('strong').textContent = s; $('jeu').classList.toggle('chasse', chasse);
  }
  $('yeux').hidden = !(vue.phase === 'cache' && chasse); $('pouvoir').firstElementChild.style.height = (je ? je.cd / RECHARGE * 100 : 100) + '%';
  const fig = !!je?.vivant && vue.phase === 'chasse' && je.fige > .05; if (fig === $('fige').hidden) $('fige').hidden = !fig; if (fig) $('fige').textContent = je.fige > .9 ? 'La cloche te sonne…' : 'Étourdi…';
  $('attraper').hidden = $('pouvoir').hidden = !je?.vivant || vue.phase === 'fin';
  if (vue.phase === 'chasse' && s <= 8 && s !== ticAvant && s > 0) son.jouer('tic', s <= 3 ? 1 : .6); ticAvant = s;
}

function dessinerPartie(t, dt) {
  if (!monde || monde.graine !== vue.graine) { monde = partie ? partie.monde : faireMonde(vue.graine); vis = new Map(); traces = []; effets = []; }
  const je = parId(monId), chasse = !!je && je.eq === vue.eqChasse, peut = vue.phase === 'chasse' || (vue.phase === 'cache' && !chasse);
  for (const j of vue.joueurs) {
    let v = vis.get(j.id); if (!v || Math.hypot(v.x - j.x, v.y - j.y) > 130) { v = { x: j.x, y: j.y, dir: j.dir, pas: v?.pas || 0, tr: 0, mv: 0 }; vis.set(j.id, v); }
    const ax = v.x, ay = v.y;
    if (mode !== 'invite') { v.x = j.x; v.y = j.y; v.dir = j.dir; v.mv = j.mv; }
    else if (j.id === monId && j.vivant && peut && j.fige <= 0 && j.eff !== 'bond') {
      // Mon personnage répond tout de suite, puis se recale doucement sur l'hôte.
      const f = Math.min(1, Math.hypot(cmd.mx, cmd.my)), vit = vitesse(chasse, j.eff, f) * dt; if (vit) { [v.x, v.y] = marcher(monde, v.x, v.y, cmd.mx / f * vit, cmd.my / f * vit); v.dir = Math.atan2(cmd.my, cmd.mx); } v.mv = vit ? f : 0;
      const e = Math.hypot(j.x - v.x, j.y - v.y), k = 1 - Math.exp(-dt * (e > 50 ? 9 : f ? .8 : 5)); v.x += (j.x - v.x) * k; v.y += (j.y - v.y) * k;
    } else { const k = 1 - Math.exp(-dt * 15); v.x += (j.x - v.x) * k; v.y += (j.y - v.y) * k; v.dir = j.dir; v.mv = j.mv; }
    v.pas += v.mv * dt * 13; v.tr += Math.hypot(v.x - ax, v.y - ay);
    if (v.tr > 24 && j.vivant) { v.tr = 0; v.cote = !v.cote; traces.push({ x: v.x, y: v.y + 9, dir: v.dir, c: v.cote, eq: j.eq, age: 0 }); }
  }
  traces = traces.filter(p => (p.age += dt) < 8); effets = effets.filter(e => (e.age += dt) < e.duree); for (const o of monde.objets) if (o.secoue) o.secoue = Math.max(0, o.secoue - dt * 2.5);
  // Le temps et les boutons d'abord : même si un effet échoue, ils restent justes.
  tableau(je, chasse); evenements(je);
  const jv = je && vis.get(je.id), tout = !je || !je.vivant || vue.phase === 'fin';
  const oeil = jv ? { x: jv.x, y: jv.y, dir: jv.dir } : null, cible = tout ? (vis.get((vue.joueurs.find(j => j.vivant && j.eq === je?.eq) || vue.joueurs.find(j => j.vivant) || {}).id) || cam) : oeil, k = 1 - Math.exp(-dt * 7);
  if (estChasseur !== vue.graine) { cam.x = cible.x; cam.y = cible.y; estChasseur = vue.graine; }
  const zoom = Math.max(Math.min(L, Ht) / 480, Math.max(L, Ht) / 900), av = tout ? 0 : chasse ? 70 : 0, vx = cible.x + Math.cos(cible.dir || 0) * av, vy = cible.y + Math.sin(cible.dir || 0) * av - 10; cam.x += (vx - cam.x) * k; cam.y += (vy - cam.y) * k;
  const gens = [], lampes = [], silhouettes = [];
  const montre = (j, v, leurre) => {
    const ami = !!je && j.eq === je.eq, c = j.eq === vue.eqChasse, deg = j.eff === 'deguise', vu = tout || ami || deg || (j.eff !== 'invisible' && dansLaVue(monde, oeil, chasse, v.x, v.y));
    if (c && !ami && !tout && vue.phase === 'chasse' && Math.hypot(v.x - oeil.x, v.y - oeil.y) < 760) lampes.push({ x: v.x, y: v.y, dir: v.dir, a: .3 });
    if (!vu) return;
    gens.push({ x: v.x, y: v.y, dir: v.dir, pas: v.pas, mv: v.mv, perso: j.perso, lampe: c, fige: j.fige > 0 && vue.phase === 'chasse', alpha: j.eff === 'invisible' ? .38 : 1, objet: deg ? j.dg : -1, moi: j.id === monId && !leurre, peur: !c && vue.phase === 'chasse' && vue.reste < 60 && Math.hypot(v.x - (oeil?.x ?? 0), v.y - (oeil?.y ?? 0)) < 170 && chasse, nom: deg && !ami && !tout ? '' : j.id === monId && !leurre ? '' : j.nom, couleur: c ? '#ff9484' : '#8fe6d2' });
  };
  for (const j of vue.joueurs) if (j.vivant) { montre(j, vis.get(j.id)); if (je?.vivant && je.eff === 'rayons' && j.eq !== je.eq) silhouettes.push(vis.get(j.id)); }
  for (const l of vue.leurres) { const j = parId(l.id); if (j) montre({ ...j, eff: '', fige: 0, vivant: true }, { x: l.x, y: l.y, dir: l.dir, pas: t * 13, mv: 1 }, true); }
  for (const l of lampes) l.a = .34 / lampes.length;
  const flair = je?.eff === 'flair' ? traces.filter(p => p.eq !== je.eq).map(p => ({ ...p, a: 1 - p.age / 8 })) : [];
  const total = vue.phase === 'cache' ? CACHE : CLOCHES[Math.min(vue.cloche, CLOCHES.length - 1)];
  scene(ctx, L, Ht, dpr, { m: monde, cam, zoom, t, oeil, oeilChasse: chasse, gens, traces: flair, effets, lampes, silhouettes, tout, reste: vue.phase === 'fin' ? 0 : vue.reste, total });
  son.tendre(vue.phase === 'chasse' ? Math.max(0, Math.min(1, 1 - (vue.reste - 3) / 12)) : 0);
}

function finMatch() {
  va('fin'); son.musique('menu'); const c = [...vue.joueurs].sort((a, b) => b.score - a.score), g = c[0]; $('finTitre').textContent = g.id === monId ? 'Tu gagnes la nuit !' : g.nom + ' gagne la nuit';
  $('finScores').replaceChildren(...c.map(j => { const l = document.createElement('li'), b = document.createElement('b'); b.textContent = j.score; l.append(j.nom, b); return l; }));
  $('revanche').hidden = mode === 'invite'; const x = $('podium').getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 360, 220); c.slice(0, 3).forEach((j, i) => { x.save(); x.translate([180, 70, 290][i], [205, 208, 208][i]); x.scale(i ? 1.9 : 3, i ? 1.9 : 3); perso(x, j.perso, { dir: 1.2, t: 1, lampe: !i }); x.restore(); });
}

let avantT = 0;
function boucle(ms) {
  requestAnimationFrame(boucle); const brut = (ms - avantT) / 1000 || 0, dt = Math.min(.1, brut), t = ms / 1000; avantT = ms; lireCommandes();
  if (partie) {
    entrees.set(monId, cmd); reste += dt;
    while (reste >= 1 / 60) { reste -= 1 / 60; for (const r of robots) entrees.set(r.id, r.jouer(partie, 1 / 60)); partie.avancer(1 / 60, entrees); }
    if (mode === 'hote') tenirHote(ms); if (!partie) return; vue = lire(partie.photo());
  } else if (mode === 'invite') tenirInvite(ms);
  if (ecran === 'salon' || (ecran === 'perso' && avant === 'salon')) { if (ecran === 'salon') salonAJour(); if (vue && vue.phase !== 'attente' && vue.phase !== 'match') { va('jeu'); son.musique('partie'); } }
  const enJeu = vue && vue.phase !== 'attente' && ['jeu', 'fin', 'menuPause'].includes(ecran);
  if (!enJeu) return affiche(ctx, L, Ht, dpr, t, moi.perso);
  if (vue.phase === 'match' && ecran !== 'fin') finMatch(); if (vue.phase !== 'match' && ecran === 'fin') { va('jeu'); son.musique('partie'); }
  dessinerPartie(t, dt);
  // Si l'appareil peine, on dessine un peu moins fin plutôt que de saccader.
  if (brut < .25) lent = lent * .97 + brut * .03; if (lent > .026 && dprMax > 1) { dprMax -= .5; lent = 0; taille(); }
}
requestAnimationFrame(boucle);
document.fonts?.ready.then(redessiner);
let veille; const garderAllume = async () => { try { if (!veille || veille.released) veille = await navigator.wakeLock?.request('screen'); } catch { } };
document.addEventListener('click', garderAllume);
{ const c = new URLSearchParams(location.search).get('code'); if (c && /^[a-z]{4}$/i.test(c)) { $('code').value = c.toUpperCase(); $('avis').textContent = 'On t’attend ! Mets ton nom, puis touche « Rejoindre ».'; va('enligne'); } }
// Accès pour les tests automatiques.
window.__mp = { get vue() { return vue; }, get partie() { return partie; }, get ecran() { return ecran; }, get mode() { return mode; }, get lien() { return lien; }, vis: () => vis, cmd, robots: () => robots };
