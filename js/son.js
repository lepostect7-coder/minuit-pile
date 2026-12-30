// La musique (des morceaux enregistrés) et les bruitages (fabriqués en direct par le navigateur).
let ambiance = 'dessin';
export function changerAmbiance(a) { if (a !== ambiance) { ambiance = a; temps = 0; } }
let ac, sortie, mus, bruit, blanc, piste = 'menu', temps = 0, prochain = 0, tension = 0;
export const reglages = { musique: true, sons: true, cris: true };

// L'appli passe derrière : on se tait. Elle revient : on reprend.
export function dormir(oui) { if (!ac) return; if (oui) ac.suspend().catch(() => { }); else ac.resume().catch(() => { }); }
export function reveiller() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); sortie = ac.createDynamicsCompressor(); sortie.connect(ac.destination);
    mus = ac.createGain(); bruit = ac.createGain(); mus.connect(sortie); bruit.connect(sortie);
    blanc = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = blanc.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prochain = ac.currentTime + .1; appliquer(); setInterval(planifier, 120);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
// Une copie du son du jeu, pour l'enregistrer avec l'image.
export function flux() { if (!ac?.createMediaStreamDestination) return null; const d = ac.createMediaStreamDestination(); sortie.connect(d); return { piste: d.stream.getAudioTracks()[0], fin: () => sortie.disconnect(d) }; }
export function appliquer() { if (!ac) return; mus.gain.setTargetAtTime(reglages.musique ? .5 * (1 - .8 * peur) : 0, ac.currentTime, .25); bruit.gain.setTargetAtTime(reglages.sons ? .9 : 0, ac.currentTime, .03); }
export function musique(p) { if (p !== piste) { piste = p; temps = 0; } }
export function tendre(v) { tension = v; }
// Le chasseur approche : la musique s'efface, un bourdon monte, des cordes grincent et le cœur bat de plus en plus vite. k : 0 (loin) à 1 (juste à côté).
let peur = 0, nappe = null, battement = 0;
export function danger(k) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime; if (ambiance === 'muet' || !reglages.musique) k = 0; if (!k && !peur) return;
  if (!nappe) {
    const G = v => { const g = ac.createGain(); g.gain.value = v; return g; }, O = (f, type, dest) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(); return o; }, F = (type, f, q, dest) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(dest); return x; };
    const grave = G(0), aigu = G(0), trem = G(.6), lp = F('lowpass', 260, 2, grave), bp = F('bandpass', 1500, .8, trem), vib = G(.4); grave.connect(sortie); trem.connect(aigu); aigu.connect(sortie);
    for (const f of [55, 58.3, 82.4]) O(f, 'sawtooth', lp); for (const f of [987.8, 1046.5, 1396.9]) O(f, 'sawtooth', bp); vib.connect(trem.gain); const lfo = O(8.5, 'sine', vib); nappe = { grave, aigu, lp, lfo };
  }
  if (Math.abs(k - peur) > .02 || (!k && peur)) { peur = k; appliquer(); nappe.grave.gain.setTargetAtTime(k * (.09 + k * .1), t, .3); nappe.aigu.gain.setTargetAtTime(k * k * .13, t, .35); nappe.lp.frequency.setTargetAtTime(180 + k * 420, t, .3); nappe.lfo.frequency.setTargetAtTime(6 + k * 7, t, .4); }
  if (k > .08 && t > battement) { battement = t + 1.15 - k * .72; const v = .2 + k * .4; note(62, t + .02, .14, v, 'sine', sortie, .6); note(54, t + .21, .16, v * .8, 'sine', sortie, .6); }
}
export const niveauDanger = () => peur;

function note(f, t, d, v, type = 'triangle', dest = mus, glisse = 0, pan = 0) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * glisse), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g); brancher(g, dest, pan); o.start(t); o.stop(t + d + .05);
}
function souffle(t, d, v, freq, dest = bruit, pan = 0, q = 1, vers = 0) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = blanc; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); if (vers) f.frequency.exponentialRampToValueAtTime(vers, t + d); f.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(f); f.connect(g); brancher(g, dest, pan); s.start(t, Math.random() * .5, d + .05);
}
function brancher(g, dest, pan) { if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(dest); } else g.connect(dest); }
const hz = n => 440 * 2 ** ((n - 69) / 12);

// Les morceaux : enregistrés à l'avance (voir docs/musique), ils ne coûtent presque rien à lire. On en change à chaque fin de morceau et à chaque manche, jamais deux fois le même de suite.
const MENU = ['menu1', 'menu2', 'menu3', 'menu4'], PARTIE = ['partie1', 'partie2', 'partie3', 'partie4'];
// Les maps qui ont la leur : l'horreur et les maps secrètes, le film noir, le film muet.
const A_ELLES = { horreur: ['peur'], rouages: ['peur'], lune: ['peur'], noir: ['partie2'], muet: ['partie4'] };
let disque = null, garde = null, enCharge = '', dernier = '', cleManche = ''; const reserve = new Map(); // garde : le morceau coupé par un film, pour le reprendre où il en était.
const voulus = () => !reglages.musique ? null : piste === 'menu' ? MENU : piste === 'partie' ? A_ELLES[ambiance] || PARTIE : null;
const lireMorceau = nom => { if (!reserve.has(nom)) { reserve.set(nom, fetch(`sons/musique/${nom}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, non) => ac.decodeAudioData(b, ok, non))).catch(() => { setTimeout(() => reserve.delete(nom), 15000); return null; })); for (const k of [...reserve.keys()].slice(0, -2)) reserve.delete(k); } return reserve.get(nom); }; // Deux en mémoire, pas plus.
function choisir(l) { const c = l.filter(n => n !== dernier); return (c.length ? c : l)[Math.floor(Math.random() * (c.length || l.length))]; }
function arreterDisque(duree = .5, reprendre = false) { if (!disque) return; const d = disque; disque = null; d.s.onended = null; clearTimeout(d.suite); garde = reprendre ? { nom: d.nom, pos: (d.pos + (ac.currentTime - d.t)) % d.s.buffer.duration, quand: ac.currentTime } : null; d.g.gain.setTargetAtTime(0, ac.currentTime, duree / 3); d.s.stop(ac.currentTime + duree + .1); }
async function lancerDisque(nom, pos = 0) {
  enCharge = nom; const b = await lireMorceau(nom); if (enCharge !== nom) return; if (!b) { setTimeout(() => { if (enCharge === nom) enCharge = ''; }, 4000); return; } enCharge = ''; if (!voulus()?.includes(nom) || disque) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, pos ? .25 : .05); s.connect(g); g.connect(mus); s.start(0, pos); const d = disque = { nom, s, g, pos, t: ac.currentTime, vite: 1 }; dernier = nom; garde = null;
  const l = voulus(), n = d.apres = choisir(l); d.suite = setTimeout(() => { if (disque === d) lireMorceau(n); }, Math.max(0, b.duration - pos - 20) * 1000); // Le suivant se prépare vingt secondes avant.
  s.onended = () => { if (disque === d) disque = null; };
}
// Cinq fois par seconde : est-ce que le bon morceau tourne ? Plus la fin de la manche approche, plus il accélère.
function tenirDisque() {
  const l = voulus(); if (!l) { if (disque) arreterDisque(.4, !!reglages.musique); return; } if (disque && !l.includes(disque.nom)) arreterDisque(.8); if (disque) { const v = 1 + .07 * (piste === 'partie' ? tension : 0); if (Math.abs(v - disque.vite) > .004) { disque.vite = v; disque.s.playbackRate.setTargetAtTime(v, ac.currentTime, .3); } return; }
  if (enCharge) { if (!l.includes(enCharge)) enCharge = ''; else return; } if (garde && l.includes(garde.nom) && ac.currentTime - garde.quand < 90) lancerDisque(garde.nom, garde.pos); else lancerDisque(choisir(l));
}
// Nouvelle manche, nouveau morceau.
export function manche(cle) { if (cle === cleManche) return; const avant = cleManche; cleManche = cle; if (avant && disque && piste === 'partie' && (A_ELLES[ambiance] || PARTIE).length > 1) arreterDisque(.8); if (avant) garde = null; }
export const morceau = () => disque?.nom || '';
function planifier() {
  if (ac.state !== 'running') { prochain = ac.currentTime + .1; return; }
  tenirDisque(); if (piste === 'menu' || piste === 'partie') { prochain = ac.currentTime + .1; return; }
  if (prochain < ac.currentTime - .3) prochain = ac.currentTime + .05;
  while (prochain < ac.currentTime + .25) {
    const t = prochain, k = temps++;
    if (piste === 'silence') { prochain += .2; continue; }
    if (piste === 'abime') {
      // Le trou noir : un gouffre qui gronde, deux notes qui se frottent, un chœur faux, un cœur, et une berceuse d'horloge cassée. tension : de 0 à 1.
      const q = tension; if (k % 16 === 0) { for (const [m, v] of [[26, .55], [38, .3], [39, .16], [44, .12]]) note(hz(m), t, 3.6, v, m < 30 ? 'triangle' : 'sawtooth', mus, .985); [62, 63, 68, 69].forEach((m, i) => note(hz(m), t + i * .12, 3.4, .03 + q * .03, 'triangle', mus, 1.02, (i - 1.5) * .5)); souffle(t, 3, .1 + q * .16, 260, mus, 0, 1.2, 1500); }
      const p = q > .6 ? 4 : 8; if (k % p === 0) { note(70, t, .18, .9, 'sine', mus, .5); note(140, t, .07, .2, 'triangle', mus, .5); note(62, t + .19, .2, .65, 'sine', mus, .5); }
      const a = [81, 0, 0, 80, 0, 0, 0, 75, 0, 0, 0, 0, 74, 0, 0, 0, 81, 0, 0, 80, 0, 0, 0, 86, 0, 0, 0, 0, 0, 0, 0, 0][k % 32]; if (a) { note(hz(a), t, 1.5, .1, 'sine', mus, .985); note(hz(a) * 2.76, t, .5, .02, 'sine', mus, .98); }
      if (k % 32 === 26) { note(hz(50), t, 1.1, .3, 'sawtooth', mus, .7); note(hz(56), t, 1.1, .26, 'sawtooth', mus, .7); } if (k % 7 === 5) souffle(t, .5, .05 + q * .08, 2600 + k * 97 % 1800, mus, k % 2 ? .8 : -.8, 9, 900); if (q > .5 && k % 2) souffle(t, .04, .05 + q * .09, 6800, mus, 0, 3);
      prochain += .22 - q * .06; continue;
    }
    if (piste === 'suspense') {
      // La remise des trophées : un cœur qui accélère, des cordes qui montent d'un demi-ton à la fois. tension : de 0 à 1.
      const q = tension, p = q > .72 ? 3 : q > .4 ? 4 : 6, h = Math.floor(q * 7);
      if (k % p === 0) { note(74, t, .16, .95, 'sine', mus, .55); note(148, t, .07, .22, 'triangle', mus, .5); note(64, t + .17 - q * .05, .18, .7, 'sine', mus, .55); }
      if (k % 12 === 0) { note(hz(38), t, 3, .2, 'sawtooth'); note(hz(38) * 1.006, t, 3, .16, 'sawtooth'); note(hz(26), t, 3.2, .5, 'triangle'); note(hz(45 + (k % 24 ? 1 : 0)), t, 2.8, .1, 'sawtooth'); }
      note(hz([50, 57, 53, 57, 56, 57, 53, 57][k % 8] + h), t, .11, .07 + q * .09, 'triangle'); if (q > .25) { note(hz(74 + h), t, .15, .012 + q * .03, 'sawtooth'); note(hz(75 + h), t + .05, .13, .01 + q * .026, 'sawtooth'); }
      if (q > .5 && k % 2) souffle(t, .05, .05 + q * .1, 6500, mus, 0, 2); if (k % 24 === 18) note(hz(86), t, 2, .05, 'sine');
      prochain += .19 - q * .065; continue;
    }
    if (piste === 'aura') {
      // Le sacre : lent, lourd, avec un chœur. Grosse caisse, claquement, cloches.
      const m = Math.floor(k / 16) % 4, b = k % 16, A = [[50, 57, 62, 65], [46, 58, 62, 65], [41, 57, 60, 65], [45, 57, 61, 64]][m];
      if (!b) A.forEach((n, i) => { note(hz(n + 12), t, 3.3, .06, 'triangle', mus, 0, (i - 1.5) * .4); note(hz(n + 12) * 1.005, t + .03, 3.2, .035, 'sawtooth', mus, 0, (1.5 - i) * .4); });
      if ([0, 3, 10].includes(b)) { note(130, t, .5, .95, 'sine', mus, .32); note(hz(A[0] - 12) * 2, t, .55, .3, 'triangle'); } if (b === 8) { souffle(t, .22, .5, 1500, mus, 0, .7); souffle(t + .02, .3, .25, 3200, mus, 0, .8); } if (k % 2 === 0 || b > 12) souffle(t, .035, .1, 8500, mus, 0, 3);
      const a = [86, 0, 0, 81, 0, 0, 84, 0, 0, 82, 0, 81, 0, 77, 0, 0, 82, 0, 0, 77, 0, 0, 81, 0, 0, 79, 0, 77, 0, 74, 0, 0][k % 32]; if (a) { note(hz(a), t, 1.1, .1, 'sine'); note(hz(a) * 2.76, t, .4, .02, 'sine'); }
      prochain += .185; continue;
    }
    prochain += .2;
  }
}

// Dans le film muet, seuls la musique et les menus font du bruit.
const PERMIS = ['clic', 'roulette', 'arrive', 'point', 'cloche', 'gong', 'treize', 'trou', 'implose', 'chute'];
// Les sons d'Iwan : de vrais fichiers, chargés au premier besoin. Un seul à la fois : le nouveau coupe l'ancien. duree : le son tourne en boucle pendant ce temps.
const fichiers = new Map(), enCours = new Map();
export function charger(nom) { if (!ac) return Promise.resolve(null); if (!fichiers.has(nom)) fichiers.set(nom, fetch(`sons/${nom}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, non) => ac.decodeAudioData(b, ok, non))).catch(() => { fichiers.delete(nom); return null; })); return fichiers.get(nom); }
export async function fichier(nom, vol = 1, duree = 0) {
  if (!reglages.sons || !ac) return false; const q = await charger(nom); if (!q || ac.state !== 'running') return false; couper();
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q; g.gain.value = vol; if (duree) s.loop = true; s.connect(g); g.connect(bruit); s.start(); if (duree) s.stop(ac.currentTime + duree); enCours.set(nom, [s, g]); s.onended = () => { if (enCours.get(nom)?.[0] === s) enCours.delete(nom); }; return true;
}
export function couper(nom) { for (const [n, [s, g]] of [...enCours]) if (!nom || n === nom) { enCours.delete(n); g.gain.setTargetAtTime(0, ac.currentTime, .03); s.stop(ac.currentTime + .15); } }
// Les bruits des joueurs : plusieurs à la fois, plus ou moins forts, à gauche ou à droite.
async function cri(nom, vol, pan) { const q = await charger(nom); if (!q || ac.state !== 'running') return; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.(); s.buffer = q; g.gain.value = vol; s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(bruit); } else g.connect(bruit); s.start(); }
// Une petite voix sans mots, propre à chaque personnage.
export function baragouin(f, v = .6) { if (!ac || ac.state !== 'running' || !reglages.sons || ambiance === 'muet') return; const t = ac.currentTime + .02, n = 5 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) note(f * (.82 + Math.random() * .5), t + i * .095, .085, .16 * v, i % 2 ? 'triangle' : 'square', bruit, .8 + Math.random() * .5); }
export const sonsEnCours = () => [...enCours.keys()];
export function jouer(nom, vol = 1, pan = 0) {
  if (ambiance === 'muet' && piste === 'partie' && !PERMIS.includes(nom)) return;
  if (!ac || ac.state !== 'running' || vol < .02) return;
  if (/^(cri|voix)\d/.test(nom)) return void cri(nom, vol, pan);
  const t = ac.currentTime + .005, N = (f, dt, d, v, ty, gl) => note(f, t + dt, d, v * vol, ty, bruit, gl, pan), S = (dt, d, v, f, q, vers) => souffle(t + dt, d, v * vol, f, bruit, pan, q, vers);
  ({
    pas: () => { S(0, .05, .3, 260 + Math.random() * 120, 1.5); N(95, 0, .05, .18, 'sine', .6); },
    coup: () => S(0, .16, .45, 900, 1, 2600),
    rate: () => { N(180, 0, .18, .3, 'square', .5); S(.02, .3, .4, 2400, 3); N(300, .12, .1, .12, 'triangle', .7); },
    attrape: () => { [523, 659, 784, 1047].forEach((f, i) => N(f, i * .07, .3, .28)); S(0, .2, .5, 700); },
    pouf: () => S(0, .28, .5, 1500, .7, 300),
    cloche: () => { for (let k = 0; k < 2; k++) for (const [m, v] of [[1, .5], [2.02, .25], [2.76, .2], [5.4, .08]]) N(131 * m, k * .85, 2.6 / m ** .4, v, 'sine'); },
    tic: () => { S(0, .025, .5, 3200, 6); N(1500, 0, .03, .1, 'square'); },
    ouverture: () => { N(330, 0, .16, .3, 'triangle'); N(494, .13, .3, .3, 'triangle'); },
    debut: () => [392, 330, 392, 523].forEach((f, i) => N(f, i * .11, .2, .2)),
    deguise: () => { N(300, 0, .22, .25, 'triangle', 2.4); S(.08, .2, .35, 1000); },
    flair: () => { S(0, .13, .4, 1800, 2, 3000); S(.2, .16, .45, 1800, 2, 3300); },
    invisible: () => { N(880, 0, .6, .2, 'sine', .25); S(0, .5, .2, 4200, 1, 600); },
    bond: () => { S(0, .3, .6, 500, 1, 3200); N(220, 0, .22, .2, 'sawtooth', 3); },
    envol: () => { for (let i = 0; i < 4; i++) S(i * .07, .08, .5, 700 + i * 250, 1); },
    rayons: () => { N(620, 0, .8, .16, 'sine', 1.6); N(930, .08, .7, .1, 'sine', 1.6); },
    leurre: () => { N(420, 0, .1, .25, 'square', 1.7); N(620, .1, .12, .2, 'square', 1.5); },
    sonar: () => { for (const d of [0, .2]) { N(125, d, .17, .5, 'sawtooth', .75); S(d, .15, .25, 480, 5); } },
    echo: () => N(990, .12, .5, .22, 'sine', .9),
    fin: () => [523, 440, 349].forEach((f, i) => N(f, i * .14, .35, .22)),
    victoire: () => [523, 523, 659, 784, 659, 1047].forEach((f, i) => N(f, i * .13, .4, .28)),
    trouve: () => { N(660, 0, .1, .22); N(880, .08, .1, .22); N(1320, .16, .2, .2); },
    rikiki: () => N(500, 0, .35, .22, 'triangle', 3.2),
    tapette: () => { S(0, .06, .4, 1400, 3); N(240, .04, .08, .2, 'square'); },
    clac: () => { S(0, .07, .9, 2400, 1); N(150, 0, .16, .45, 'square', .5); },
    glissade: () => S(0, .5, .5, 2600, .8, 700), zip: () => { N(900, 0, .4, .3, 'sine', .25); S(0, .3, .4, 1800, 1, 500); },
    froid: () => { for (const f of [1568, 1976, 2349]) N(f, Math.random() * .1, .8, .12, 'sine', .9); S(0, .7, .25, 6000, 1, 2500); },
    terrier: () => { S(0, .4, .6, 350, 1, 120); N(180, 0, .3, .3, 'sine', .4); },
    lasso: () => { S(0, .3, .5, 700, 1, 2800); N(300, .22, .12, .25, 'triangle', 1.8); },
    carapace: () => { N(210, 0, .1, .4, 'triangle', .7); S(.05, .1, .4, 600, 3); }, toc: () => { N(320, 0, .12, .5, 'triangle', .8); N(260, .13, .2, .45, 'triangle', .7); },
    seisme: () => { N(60, 0, .7, .8, 'sine', .5); S(0, .6, .7, 140, .7); }, patins: () => { for (const d of [0, .12, .24]) S(d, .1, .4, 1500 + d * 4000, 2); },
    banane: () => N(340, 0, .15, .25, 'sine', .6), fumee: () => S(0, .9, .6, 900, .5, 250), reveil: () => S(0, .14, .4, 1000, 1, 2400),
    sonnerie: () => { for (let i = 0; i < 5; i++) N(i % 2 ? 2100 : 1700, i * .05, .05, .3, 'square'); },
    frisson: () => { S(0, .05, .35, 700, 4); S(.09, .05, .3, 620, 4); },
    cles: () => { for (let i = 0; i < 4; i++) N(2600 + Math.random() * 1700, i * .045 + Math.random() * .02, .07, .1, 'triangle'); S(0, .07, .4, 130, 1); },
    coeur: () => { N(62, 0, .13, .9, 'sine', .6); N(54, .2, .15, .7, 'sine', .6); },
    gardien: () => { S(0, .9, .7, 500, 2, 1900); N(180, 0, .8, .25, 'sawtooth', 2.6); N(191, 0, .8, .25, 'sawtooth', 2.4); },
    bouh: () => { S(0, .9, 1.3, 1500, .5, 500); for (const f of [440, 466, 622, 659, 933]) N(f, 0, .95, .3, 'sawtooth', .55); N(70, 0, .8, .9, 'sine', .4); },
    roulette: () => N(1250, 0, .03, .14, 'square'), arrive: () => { N(784, 0, .12, .25); N(1175, .1, .35, .28); }, point: () => { N(988, 0, .08, .2, 'square'); N(1319, .08, .25, .2, 'square'); },
    gant: () => S(0, .2, .5, 600, 1, 1800), paf: () => { S(0, .12, 1, 420, 1); N(110, 0, .2, .7, 'sine', .4); N(900, .1, .3, .2, 'sine', .5); }, ressort: () => { N(220, 0, .35, .35, 'triangle', 4); N(330, .05, .3, .2, 'square', 3); }, vide: () => N(160, 0, .1, .25, 'square', .8),
    grince: () => { N(420 + Math.random() * 160, 0, .32, .13, 'sawtooth', .7); S(0, .12, .5, 260, 4); }, cogne: () => { S(0, .06, .4, 210, 2); N(120, 0, .06, .2, 'sine', .7); },
    bulle: () => { N(500, 0, .3, .22, 'sine', 2.4); N(760, .1, .3, .15, 'sine', 1.8); }, plop: () => { N(900, 0, .09, .4, 'sine', .3); S(0, .08, .4, 2600, 1); }, echange: () => { N(330, 0, .25, .25, 'triangle', 2); N(990, .1, .25, .2, 'triangle', .4); }, flash: () => { S(0, .06, .8, 5200, 1); N(2400, .05, .7, .1, 'sine', 1.5); },
    satellite: () => { for (const d of [0, .18, .36]) N(1480, d, .1, .2, 'sine'); }, main: () => { N(90, 0, .5, .4, 'sine', .7); S(0, .5, .3, 300, 1, 900); }, pose: () => { S(0, .1, .7, 240, 1); N(80, 0, .15, .5, 'sine', .6); },
    portail: () => { for (let i = 0; i < 6; i++) N(520 + i * 140, i * .04, .22, .13, 'sine', 1.4); S(0, .4, .3, 1200, 1, 4000); }, vent: () => S(0, 1.4, .4, 380, 1, 1100), tunnel: () => { S(0, 1.2, .9, 220, .7, 90); N(330, 0, .7, .22, 'sawtooth', .97); N(415, 0, .7, .18, 'sawtooth', .97); },
    recre: () => { for (let i = 0; i < 26; i++) { N(i % 2 ? 1480 : 1320, i * .055, .09, .2, 'square'); N(2960, i * .055, .06, .06, 'triangle'); } },
    feutre: () => { S(0, .5, .35, 700, .8, 250); }, ultrasons: () => { for (let i = 0; i < 4; i++) N(2100 - i * 160, i * .09, .07, .2, 'sine', 1.12); }, eblouit: () => { for (const f of [880, 1320, 1760]) N(f, 0, .45, .18, 'triangle', 1.04); S(0, .25, .4, 4200, 1); }, lueur: () => { for (const [f, d] of [[660, 0], [880, .09], [1180, .18]]) N(f, d, .2, .24, 'sine'); }, retour: () => { for (let i = 0; i < 7; i++) N(900 - i * 90, i * .05, .07, .24, 'triangle'); S(0, .4, .3, 2400, 1, 500); }, chant: () => { for (let k = 0; k < 9; k++) N([392, 440, 523, 587, 587, 587, 554, 494, 440][k], k * .1, .14, .26, 'sine'); }, semis: () => { for (const d of [0, .12]) { S(d, .1, .5, 900, 1.5, 300); N(300, d, .09, .3, 'sine', .6); } }, roule: () => { for (let i = 0; i < 12; i++) N(110 + (i % 2) * 30, i * .06, .05, .5, 'triangle', .8); }, bouclier: () => { for (let i = 0; i < 5; i++) N(380 + i * 120, i * .05, .1, .26, 'sine', 1.3); }, savon: () => { S(0, .4, .5, 1100, 1.2, 2600); for (let i = 0; i < 6; i++) N(500 + (i * 137) % 500, i * .06, .06, .2, 'sine', 1.5); },
    flemme: () => { for (const f of [330, 262]) N(f, 0, .9, .25, 'triangle', .55); }, bailler: () => { for (let k = 0; k < 7; k++) N([280, 360, 410, 390, 330, 260, 200][k], k * .11, .13, .24, 'triangle', .96); }, trainee: () => { S(0, .6, .5, 300, 2, 900); N(200, 0, .4, .25, 'sine', 1.6); }, crache: () => { S(0, .12, .6, 1800, 1.5); S(.18, .3, .6, 260, 2, 110); }, grogne: () => { for (let i = 0; i < 9; i++) N(78 + (i % 3) * 9, i * .06, .08, .5, 'sawtooth', .85); S(0, .5, .4, 240, 1.5); }, charge: () => { for (let i = 0; i < 8; i++) N(90, i * .09, .07, .55, 'sine', .6); S(0, .7, .3, 400, 1, 1200); },
    encrier: () => { S(0, .5, .8, 500, .8, 150); N(260, 0, .3, .4, 'sine', .3); }, aspire: () => { S(0, .8, .6, 300, 1.4, 2200); N(110, 0, .8, .4, 'sine', 3); }, galop: () => { for (let i = 0; i < 6; i++) N(i % 2 ? 210 : 260, i * .07, .05, .35, 'square', .7); }, oreilles: () => { for (const f of [660, 990]) N(f, 0, .6, .2, 'sine', 1.05); },
    colle: () => { S(0, .35, .6, 260, 2, 120); N(170, .05, .25, .3, 'sine', .5); }, brouilleur: () => { for (let i = 0; i < 9; i++) N(300 + Math.random() * 1600, i * .04, .05, .16, 'square'); S(0, .4, .3, 3000, 2); }, radar: () => { for (const d of [0, .3, .6]) N(1180, d, .22, .22, 'sine', .98); },
    entendu: () => { S(0, .8, .8, 420, 2, 1700); for (const f of [233, 247]) N(f, 0, .9, .22, 'sawtooth', 1.9); },
    roulement: () => { for (let i = 0; i < 66; i++) S(i * .049, .05, .16 + i * .0065, 210 + (i % 2) * 40, 1.4); }, socle: () => { N(150, 0, .5, .9, 'sine', .28); S(0, .3, .6, 700, .8, 180); [50, 57, 62].forEach(f => N(hz(f), .02, .7, .12, 'sawtooth')); },
    montee: () => { for (let i = 0; i < 13; i++) { S(i * .2, .3, .04 + i * .022, 500 + i * 330, 1.6); N(hz(50 + i), i * .2, .26, .05 + i * .011, 'sawtooth', 1.06); } },
    sacre: () => { N(110, 0, 1.6, 1, 'sine', .26); N(58, 0, 2.2, .8, 'triangle', .6); S(0, 1.2, .9, 900, .5, 120); [50, 57, 62, 65, 69, 74].forEach((n, i) => { N(hz(n), i * .012, 1.9, .16, 'sawtooth'); N(hz(n) * 1.007, i * .012, 1.7, .1, 'sawtooth'); }); [86, 93, 98].forEach((n, i) => N(hz(n), .25 + i * .11, 1.6, .13, 'sine')); },
    cymbale: () => { S(0, 1.6, .55, 7000, .6, 4200); N(65, 0, .5, .6, 'sine', .5); },
    ralenti: () => { N(520, 0, 1.1, .3, 'sine', .18); N(390, .05, 1.3, .2, 'triangle', .2); S(0, 1.2, .35, 1800, .8, 160); },
    gong: () => { for (const [m, v] of [[1, .8], [2.02, .4], [2.76, .32], [4.1, .14], [5.4, .1]]) N(98 * m, 0, 3.4 / m ** .4, v, 'sine'); S(0, .12, .3, 1800, 1); },
    coupH: () => { for (const [m, v] of [[1, .55], [2.02, .26], [2.76, .2], [5.4, .07]]) N(165 * m, 0, 1.3 / m ** .4, v, 'sine'); S(0, .05, .25, 2400, 2); },
    treize: () => { for (const [m, v] of [[1, .9], [1.06, .7], [2.12, .4], [2.9, .34], [4.4, .16]]) N(65 * m, 0, 4 / m ** .4, v, 'sine'); for (const f of [233, 247, 349]) N(f, .02, 1.6, .2, 'sawtooth', .7); S(0, 1.4, .7, 300, .8, 60); },
    alarme: () => { for (let i = 0; i < 3; i++) { N(220, i * 1.5, 1.3, .22, 'sawtooth', 1.42); N(233, i * 1.5, 1.3, .16, 'sawtooth', 1.42); } S(0, 5.4, .35, 90, .7, 700); N(36, 0, 5.4, .5, 'sine', 1.5); },
    trahi: () => { for (const f of [311, 330, 466]) N(f, 0, 1.1, .2, 'sawtooth', .8); N(58, 0, 1.2, .8, 'sine', .6); S(0, .5, .5, 900, .7, 200); }, emporte: () => { S(0, .45, .3, 700, 2, 2600); N(520, 0, .5, .12, 'sine', 1.7); }, depose: () => { N(130, 0, .16, .5, 'sine', .6); S(0, .12, .4, 320, 1.5); N(780, .05, .5, .07, 'sine', .7); },
    yeux: () => { N(73, 0, 2.6, .8, 'sawtooth', .5); N(104, 0, 2.4, .45, 'sawtooth', .5); S(0, 1.6, .7, 240, .7, 60); for (const f of [1245, 1318, 1760]) N(f, .02, 1.5, .09, 'sawtooth', .97); }, eclair: () => { S(0, .09, .8, 6000, .5, 1500); S(.05, 1.3, .7, 320, .6, 50); N(52, .05, 1, .5, 'sine', .5); },
    trou: () => { S(0, 8.5, .9, 70, .7, 420); N(38, 0, 8.5, .7, 'sine', 1.7); N(57, .5, 8, .3, 'sawtooth', .6); S(2.5, 6, .35, 500, 1.5, 2600); },
    implose: () => { S(0, .55, .8, 300, 1, 5000); N(60, .5, 1.6, .9, 'sine', .4); S(.5, .9, 1, 220, .6, 60); N(1800, .5, 2.4, .1, 'sine', 1.02); },
    chute: () => { S(0, 5.2, .55, 300, .7, 3000); N(700, 0, 5.2, .1, 'sine', .3); }, impact: () => { S(0, .5, .9, 260, .8, 70); N(80, 0, .4, .6, 'sine', .4); for (const f of [1568, 2093]) N(f, .03, .5, .07, 'sine', .8); }, comete: () => { N(1900, 0, 1.6, .06, 'sine', .3); S(0, 1.6, .12, 3400, 2, 900); },
    aiguille: () => { N(1320, 0, .5, .2, 'triangle', .98); N(1865, .06, .5, .14, 'triangle', .98); },
    clic: () => { N(700, 0, .05, .16, 'triangle', 1.4); },
  })[nom]?.();
}
