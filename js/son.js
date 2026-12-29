// Musique et bruitages, fabriqués en direct par le navigateur : aucun fichier, aucun droit à payer.
let ambiance = 'dessin';
export function changerAmbiance(a) { if (a !== ambiance) { ambiance = a; temps = 0; } }
let ac, sortie, mus, bruit, blanc, piste = 'menu', temps = 0, prochain = 0, tension = 0;
export const reglages = { musique: true, sons: true, cris: true };

export function reveiller() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); sortie = ac.createDynamicsCompressor(); sortie.connect(ac.destination);
    mus = ac.createGain(); bruit = ac.createGain(); mus.connect(sortie); bruit.connect(sortie);
    blanc = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = blanc.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prochain = ac.currentTime + .1; appliquer(); setInterval(planifier, 90);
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

// Le thème de 12 heures pile : huit mesures de seize pas. On l'entend au menu, puis en chuchotant pendant les parties.
const THEME = [
  74, 0, 0, 69, 0, 0, 77, 0, 76, 0, 74, 0, 73, 0, 0, 0, 74, 0, 0, 69, 0, 0, 77, 0, 79, 0, 77, 0, 76, 0, 0, 0,
  82, 0, 0, 79, 0, 0, 77, 0, 76, 0, 0, 77, 79, 0, 0, 0, 76, 0, 0, 73, 0, 0, 69, 0, 0, 0, 0, 0, 73, 0, 76, 0,
  77, 0, 0, 74, 0, 0, 81, 0, 79, 0, 77, 0, 76, 0, 0, 0, 79, 0, 0, 74, 0, 0, 82, 0, 81, 0, 79, 0, 77, 0, 0, 0,
  81, 0, 80, 0, 81, 0, 0, 77, 0, 0, 74, 0, 76, 0, 77, 0, 76, 0, 0, 73, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const ACCORDS = [[50, 57, 62, 65], [50, 57, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64], [50, 57, 62, 65], [43, 58, 62, 67], [46, 58, 62, 65], [45, 57, 61, 64]];
const cloche = (n, t, v, d = 1.3, pan = 0) => { note(hz(n), t, d, v, 'sine', mus, 0, pan); note(hz(n) * 2.76, t, d * .35, v * .16, 'sine', mus, 0, pan); }, caisse = (t, v = .8) => note(150, t, .2, v, 'sine', mus, .3), clap = (t, v) => { souffle(t, .13, v, 1700, mus, 0, .8); souffle(t + .012, .16, v * .5, 3400, mus, 0, .7); }, bois = (t, f, v) => note(f, t, .06, v, 'triangle', mus, .8, f > 900 ? .35 : -.35);
// Le menu : d'abord mystérieux, puis drôle, puis ça bouge. Le même air, trois humeurs, et on recommence.
function jouerMenu(t, k) {
  const s = k % 16, mes = Math.floor(k / 16) % 32, m = mes % 8, A = ACCORDS[m], a = THEME[m * 16 + s], fin = m === 7 && s > 7;
  if (mes < 8) {
    if (!s) { A.forEach((n, i) => note(hz(n), t, 2.5, i ? .045 : .2, i ? 'triangle' : 'sine', mus, 0, (i - 1.5) * .4)); note(hz(A[0] - 12), t, 2.4, .2, 'sine'); } if (a) { cloche(a, t, .13); cloche(a, t + .3, .035, 1, .5); }
    if (s % 8 === 0) bois(t, s ? 1150 : 1500, .07); if (mes % 4 === 3 && s === 8) souffle(t, 1.5, .05, 500, mus, -.4, 4, 1700); if (mes === 7 && s > 11) bois(t, 700 + s * 60, .16);
  } else if (mes < 16) {
    if (s === 0 || s === 8) { note(hz(s ? A[0] + (m === 2 || m === 5 ? 7 : -5) : A[0]), t, .24, .5); note(hz(s ? A[0] - 5 : A[0]) / 2, t, .2, .34, 'sine'); } if (s === 4 || s === 12) A.slice(1).forEach(n => note(hz(n), t, .12, .12));
    if (a) { note(hz(a - 12), t, .16, .2, 'square', mus, 1.02); note(hz(a - 24), t, .15, .24, 'triangle'); } if (s === 6 || s === 14) bois(t, s === 6 ? 980 : 760, .34); if (s === 15 && m % 2) bois(t, 1250, .24);
    if (m === 3 && s === 8) note(hz(50), t, .42, .36, 'triangle', mus, 2.6); if (m === 3 && s === 11) bois(t, 520, .3); if (fin && s === 8) note(hz(86), t, .5, .1, 'sine', mus, .4); if (fin && s === 13) note(70, t, .22, .5, 'sine', mus, .5); if (mes === 15 && s > 11) clap(t, .08 + (s - 11) * .05);
  } else {
    const b = [A[0] - 12, 0, 0, A[0], 0, 0, A[0] - 12, 0, A[0] - 5, 0, 0, A[0], 0, A[0] - 12, 0, A[0] - 2][s], haut = mes > 23; if (s % 4 === 0 && !(mes === 31 && s === 12)) caisse(t, .62); if (s === 4 || s === 12) clap(t, .3); if (s % 4 === 2) souffle(t, .05, .15, 8200, mus, .2, 2); else if (s % 2) souffle(t, .025, .05, 9500, mus, -.3, 3);
    if (b) { note(hz(b), t, .16, .2, 'sawtooth', mus, .99); note(hz(b), t, .18, .26, 'sine'); } if ([3, 6, 11, 14].includes(s)) A.slice(1).forEach((n, i) => note(hz(n + 12), t, .1, .035, 'square', mus, 0, (i - 1) * .4));
    if (a) { note(hz(a), t, .2, .07, 'square', mus, 1.004); note(hz(a), t, .26, .1, 'triangle'); if (haut) cloche(a + 12, t, .05, .6, .3); } if (haut && s % 2 === 0) note(hz(A[1 + (s / 2) % 3] + 12), t, .1, .035, 'triangle', mus, 0, -.4); if (mes === 31 && s > 11) clap(t, .14 + (s - 12) * .05);
  }
  return mes < 8 ? .165 : mes < 16 ? .15 : .134;
}
// En partie : la pointe des pieds, et le thème qu'on entend passer. Plus la fin approche, plus l'orchestre arrive.
function jouerPas(t, k) {
  const s = k % 16, mes = Math.floor(k / 16) % 16, m = mes % 8, A = ACCORDS[m], a = THEME[m * 16 + s], q = tension;
  if (mes < 8) { const n = PAS[k % 32]; if (n) { note(hz(n), t, .24, .32); note(hz(n + 12), t, .09, .05); } } else if (s % 4 === 0) note(hz([A[0], A[0] + 7, A[0], A[0] - 1][s / 4] - 12), t, .2, .32);
  if (mes > 7 && a) { note(hz(a), t, .11, .07); if (q > .65) note(hz(a + 12), t, .1, .035, 'square'); } if (s === 4 || s === 12) bois(t, s === 4 ? 1080 : 820, .11); if (mes % 4 === 3 && s === 9) cloche(77, t, .05, 1.2, .5); if (mes % 4 === 3 && s === 12) cloche(76, t, .05, 1.5, -.5);
  if (q > .3 && s % 2 === 0) souffle(t, .035, .08 * q, 7600, mus, 0, 3); if (q > .5 && s % 8 === 0) caisse(t, .55 * q); if (q > .75 && s % 8 === 4) clap(t, .14 * q);
}
const PAS = [38, 0, 0, 41, 0, 0, 44, 0, 45, 0, 44, 0, 41, 0, 0, 0, 38, 0, 0, 41, 0, 0, 46, 0, 45, 0, 0, 0, 33, 0, 37, 0];
function planifier() {
  if (ac.state !== 'running') { prochain = ac.currentTime + .1; return; }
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
    if (piste === 'menu') {
      prochain += jouerMenu(t, k);
    } else if (ambiance === 'horreur') {
      // Presque rien : un grondement, et de temps en temps une fausse note de boîte à musique.
      if (k % 8 === 0) { note(38 + (k % 16 ? 3 : 0), t, 5, .5, 'sine'); note(41.5, t, 5, .22, 'sine'); souffle(t, 4, .05, 240, mus, 0, 3, 420); }
      if (k % 23 === 11) { note(hz(86), t, 2.4, .035, 'sine'); note(hz(87), t + .5, 2.6, .03, 'sine'); }
      if (k % 37 === 30) souffle(t, 1.6, .06, 1800, mus, Math.random() * 2 - 1, 9, 900);
      prochain += .55;
    } else if (ambiance === 'neon') {
      const b = [33, 33, 45, 33, 36, 36, 48, 36, 29, 29, 41, 29, 31, 31, 43, 47][k >> 1 & 15], ar = [69, 72, 76, 81, 76, 72, 74, 79][k % 8];
      if (k % 2 === 0) note(hz(b), t, .16, .2, 'sawtooth'); note(hz(ar - (k & 32 ? 2 : 0)), t, .13, .055, 'square'); if (k % 4 === 0) note(52, t, .12, .55, 'sine', mus, .5); if (k % 8 === 4) souffle(t, .1, .2, 2300, mus, 0, .8); if (tension > .4) souffle(t, .03, .08, 8000, mus, 0, 3);
      prochain += .125 - .02 * tension;
    } else if (ambiance === 'arcade') {
      const a = [76, 0, 76, 0, 79, 81, 0, 76, 74, 0, 74, 0, 71, 72, 74, 0, 76, 0, 76, 0, 83, 81, 79, 76, 74, 71, 67, 71, 74, 0, 0, 0][k % 32], b = [40, 52, 40, 52, 38, 50, 38, 50, 36, 48, 36, 48, 35, 47, 35, 47][k >> 1 & 15];
      if (a) note(hz(a), t, .11, .09, 'square'); note(hz(b), t, .09, .16, 'square'); if (k % 4 === 2) souffle(t, .05, .16, 4200, mus, 0, 1); if (tension > .5) note(hz(a || 76) * 2, t + .05, .04, .05, 'square');
      prochain += .135 - .03 * tension;
    } else if (ambiance === 'surveillance') {
      // Une musique de grande surface, un peu trop joyeuse.
      const c = [[60, 64, 67], [57, 60, 64], [62, 65, 69], [55, 59, 62]][k >> 3 & 3], a = [79, 0, 76, 0, 77, 79, 0, 0, 76, 0, 72, 0, 74, 76, 0, 0][k % 16]; if (k % 8 === 0) note(hz(c[0] - 24), t, .5, .3); if (k % 4 === 2) c.forEach(n => note(hz(n), t, .22, .05, 'sine')); if (a) { note(hz(a), t, .4, .09, 'sine'); note(hz(a) * 3, t, .1, .012, 'sine'); } if (k % 2) souffle(t, .03, .05, 6500, mus, 0, 2);
      prochain += .21 - .05 * tension;
    } else if (ambiance === 'reve') {
      const a = [81, 76, 72, 79, 74, 71, 77, 72, 69, 76, 71, 67][k % 12], f = 1 + Math.sin(k * .7) * .012; note(hz(a) * f, t, 1.8, .09, 'sine'); note(hz(a - 12) * f, t + .02, 1.2, .05, 'triangle'); if (k % 6 === 0) { note(hz([41, 45, 38, 43][k / 6 & 3]), t, 2.4, .24, 'sine', mus, 1.01); }
      prochain += .34 - .08 * tension;
    } else if (ambiance === 'noir') {
      // Une valse désaccordée, jouée très loin.
      const m = Math.floor(k / 3) % 8, b = k % 3, f = 1 + Math.sin(k * .37) * .008; if (!b) note(hz([33, 40, 32, 40, 31, 38, 32, 28][m]) * f, t, 1.1, .3); else note(hz([57, 60, 56, 59, 55, 58, 56, 52][m]) * f, t, .3, .05, 'triangle'); const a = [76, 0, 75, 76, 0, 72, 71, 0, 0, 69, 0, 0, 70, 0, 69, 70, 0, 67, 68, 0, 0, 64, 0, 0][k % 24]; if (a) note(hz(a) * f * (1 + .004 * (k % 5)), t, 1.1, .075, 'sine'); if (k % 31 === 12) souffle(t, 1.5, .05, 900, mus, 0, 6, 500);
      prochain += .44 - .14 * tension;
    } else if (ambiance === 'muet') {
      // Un piano de cinéma, pressé et un peu faux.
      const b = [36, 60, 43, 60, 36, 60, 43, 60, 41, 65, 48, 65, 43, 62, 38, 62][k % 16], a = [84, 83, 84, 79, 76, 79, 72, 0, 77, 76, 77, 81, 79, 77, 74, 0, 84, 0, 88, 84, 79, 0, 76, 0, 79, 78, 79, 74, 72, 0, 72, 0][k % 32], P2 = (n, d, v) => { note(hz(n), t, d, v, 'triangle'); note(hz(n) * 2.004, t, d * .5, v * .35, 'sine'); }; P2(b, .2, b < 50 ? .26 : .1); if (b > 50) P2(b + 4, .16, .08); if (a) P2(a, .22, .13);
      prochain += .15 - .035 * tension;
    } else if (ambiance === 'planete') {
      const b = [29, 0, 0, 36, 0, 0, 33, 0, 27, 0, 0, 34, 0, 0, 31, 0][k % 16], a = [72, 0, 79, 0, 77, 0, 0, 84, 0, 82, 0, 79, 0, 0, 75, 0][k % 16]; if (b) note(hz(b), t, .5, .3); if (a) { note(hz(a), t, .6, .07, 'sine', mus, 1.02); note(hz(a), t + .19, .4, .03, 'sine', mus, 1, .6); } if (k % 16 === 12) note(hz(96), t, .5, .03, 'sine', mus, .5); if (tension > .4 && k % 2) souffle(t, .03, .06, 7000, mus, 0, 3);
      prochain += .19 - .04 * tension;
    } else if (ambiance === 'argile') {
      const a = [79, 0, 0, 76, 0, 0, 72, 0, 74, 76, 0, 0, 81, 0, 0, 79, 0, 0, 74, 0, 77, 76, 0, 0][k % 24], b = [48, 0, 0, 55, 0, 0, 53, 0, 0, 50, 0, 0][k % 12]; if (a) { note(hz(a + 12), t, .35, .08, 'sine'); note(hz(a), t, .2, .07, 'triangle'); } if (b) note(hz(b), t, .22, .26); if (k % 6 === 3) souffle(t, .04, .12, 2600, mus, 0, 4);
      prochain += .185 - .04 * tension;
    } else if (ambiance === 'train') {
      // Le rythme des rails, et une contrebasse par-dessus.
      const r = k % 8; if (r === 0 || r === 1) souffle(t, .06, .3, 300, mus, 0, 2); if (r === 4 || r === 5) souffle(t, .06, .22, 230, mus, 0, 2); const b = [33, 0, 0, 40, 0, 0, 38, 0, 36, 0, 0, 35, 0, 0, 40, 0][k % 16]; if (b) note(hz(b), t, .24, .3); const a = [69, 0, 0, 0, 72, 0, 71, 0, 0, 0, 64, 0, 0, 0, 0, 0][k >> 1 & 15]; if (a && k % 2 === 0) note(hz(a), t, .5, .06, 'sine');
      prochain += .15 - .03 * tension;
    } else if (ambiance === 'ecole') {
      // Un xylophone qui marche sur la pointe des pieds, une contrebasse pincée, un claquement de règle.
      const a = [72, 0, 76, 0, 79, 0, 76, 74, 0, 71, 0, 74, 72, 0, 0, 0, 69, 0, 72, 0, 77, 0, 76, 74, 0, 71, 67, 0, 72, 0, 0, 0][k % 32]; if (a) { note(hz(a), t, .16, .1, 'triangle'); note(hz(a + 12), t, .06, .05, 'sine'); }
      const b = [36, 0, 0, 0, 43, 0, 0, 0, 38, 0, 0, 0, 43, 0, 41, 0][k % 16]; if (b) note(hz(b), t, .22, .3); if (k % 8 === 4) souffle(t, .03, .25, 2600, mus, .3, 4); if (k % 32 === 30) souffle(t, .05, .2, 1400, mus, -.5, 3);
      prochain += .17 - .05 * tension;
    } else if (ambiance === 'rouages') {
      // Un tic-tac obstiné, des petits rouages qui tintent, et une basse qui remonte le ressort.
      if (k % 2 === 0) { note(k % 4 ? 1900 : 1400, t, .03, .09, 'square'); souffle(t, .02, .16, k % 4 ? 5200 : 3600, mus, k % 4 ? .4 : -.4, 6); }
      const a = [69, 0, 76, 0, 74, 72, 0, 71, 0, 0, 64, 0, 0, 68, 0, 0, 69, 0, 77, 0, 76, 74, 0, 72, 0, 0, 71, 0, 0, 68, 0, 0][k % 32], b = [33, 0, 0, 0, 40, 0, 0, 0, 36, 0, 0, 0, 40, 0, 39, 0][k % 16]; if (a) { note(hz(a + 12), t, .7, .06, 'sine'); note(hz(a), t, .3, .07, 'triangle'); } if (b) note(hz(b), t, .3, .3);
      prochain += .2 - .06 * tension;
    } else if (ambiance === 'lune') {
      // Très peu de notes, très loin, et une nappe qui respire.
      const a = [76, 0, 0, 83, 0, 0, 0, 79, 0, 0, 0, 0, 74, 0, 0, 81, 0, 0, 78, 0, 0, 0, 0, 0][k % 24]; if (a) { note(hz(a), t, 2.2, .08, 'sine', mus, 1.003); note(hz(a + 12), t + .3, 1.4, .025, 'sine', mus, 1, .5); note(hz(a), t + .6, 1.2, .03, 'sine', mus, 1, -.5); } if (k % 12 === 0) for (const n of [[40, 47, 54], [38, 45, 52]][k / 12 & 1]) note(hz(n), t, 3.2, .13, 'sine'); if (tension > .3 && k % 2 === 0) note(hz(40), t, .16, .2 * tension, 'triangle');
      prochain += .25 - .07 * tension;
    } else if (ambiance === 'mer') {
      const a = [64, 0, 0, 71, 0, 0, 67, 0, 0, 74, 0, 0, 69, 0, 0, 66, 0, 0][k % 18]; if (a) { note(hz(a), t, 1.7, .08, 'sine', mus, 1.01); note(hz(a + 7), t + .25, 1.1, .03, 'sine'); } if (k % 9 === 0) note(hz([28, 33, 31][k / 9 % 3 | 0]), t, 2.8, .32, 'sine'); if (k % 5 === 2) note(700 + (k * 131 % 500), t, .09, .05, 'sine', mus, 1.7);
      prochain += .24 - .06 * tension;
    } else if (ambiance === 'thermique') {
      if (k % 2 === 0) note(hz(k % 16 < 8 ? 29 : 28), t, .1, .32, 'triangle'); if (k % 16 === 6 || k % 16 === 13) souffle(t, .25, .12, 900, mus, k % 2 ? .6 : -.6, 5, 500); if (k % 32 === 20) { note(1850, t, .06, .05, 'sine'); note(1850, t + .12, .06, .04, 'sine'); } if (k % 24 === 9) note(hz(65), t, 1.8, .06, 'sawtooth', mus, .99);
      prochain += .2 - .06 * tension;
    } else if (ambiance === 'peinture') {
      const h = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]][k >> 3 & 3]; note(hz(h[[0, 1, 2, 1, 2, 1, 2, 1][k % 8]] + (k % 8 > 3 ? 12 : 0)), t, .7, .075, 'triangle'); if (k % 8 === 0) note(hz(h[0] - 24), t, 1.4, .25, 'sine'); const a = [76, 0, 0, 0, 0, 0, 74, 72, 72, 0, 0, 0, 69, 0, 0, 0, 71, 0, 0, 0, 0, 0, 74, 0, 71, 0, 0, 0, 0, 0, 0, 0][k % 32]; if (a) note(hz(a), t, 1.3, .08, 'sine', mus, 1.004);
      prochain += .2 - .04 * tension;
    } else if (ambiance === 'cahier') {
      const a = [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 79, 0, 0, 0, 72, 0, 76, 79, 0, 84, 81, 0, 79, 77, 76, 74, 72, 0, 0, 0][k % 32], b = [48, 0, 55, 0, 48, 0, 55, 0, 50, 0, 57, 0, 43, 0, 55, 0][k % 16];
      if (a) { note(hz(a), t, .17, .09, 'square', mus, 1.015); note(hz(a) * 1.01, t, .17, .06, 'sawtooth'); } if (b) note(hz(b), t, .12, .28, 'triangle'); if (k % 4 === 2) souffle(t, .04, .14, 3200, mus, 0, 2);
      prochain += .17 - .03 * tension;
    } else {
      jouerPas(t, k);
      prochain += .19 - .035 * tension;
    }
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
