// Musique et bruitages, fabriqués en direct par le navigateur : aucun fichier, aucun droit à payer.
let ac, sortie, mus, bruit, blanc, piste = 'menu', temps = 0, prochain = 0, tension = 0;
export const reglages = { musique: true, sons: true };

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
export function appliquer() { if (!ac) return; mus.gain.setTargetAtTime(reglages.musique ? .5 : 0, ac.currentTime, .08); bruit.gain.setTargetAtTime(reglages.sons ? .9 : 0, ac.currentTime, .03); }
export function musique(p) { if (p !== piste) { piste = p; temps = 0; } }
export function tendre(v) { tension = v; }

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

// Menu : une petite valse de boîte à musique. Partie : une marche sur la pointe des pieds.
const BASSE = [38, 45, 41, 45, 34, 41, 33, 40], ACC = [[62, 65], [61, 64], [60, 65], [61, 67], [58, 65], [60, 65], [61, 64], [61, 67]];
const AIR = [74, 0, 77, 76, 0, 73, 72, 0, 77, 76, 74, 73, 74, 0, 70, 69, 0, 72, 73, 0, 76, 74, 0, 0];
const PAS = [38, 0, 0, 41, 0, 0, 44, 0, 45, 0, 44, 0, 41, 0, 0, 0, 38, 0, 0, 41, 0, 0, 46, 0, 45, 0, 0, 0, 33, 0, 37, 0];
function planifier() {
  if (ac.state !== 'running') { prochain = ac.currentTime + .1; return; }
  if (prochain < ac.currentTime - .3) prochain = ac.currentTime + .05;
  while (prochain < ac.currentTime + .25) {
    const t = prochain, k = temps++;
    if (piste === 'menu') {
      const m = Math.floor(k / 3) % 8, b = k % 3;
      if (!b) note(hz(BASSE[m]), t, .5, .32); else ACC[m].forEach(n => note(hz(n), t, .16, .07));
      const a = AIR[k % 24]; if (a) { note(hz(a), t, .9, .13, 'sine'); note(hz(a + 12), t, .5, .045, 'sine'); }
      prochain += .36;
    } else {
      const n = PAS[k % 32]; if (n) note(hz(n), t, .26, .34);
      if (k % 8 === 4) souffle(t, .05, .1, 5200, mus, 0, 2);
      if (k % 64 === 40) note(hz(77), t, 1.1, .05, 'sine'); if (k % 64 === 43) note(hz(76), t, 1.4, .05, 'sine');
      if (tension > .3 && k % 2 === 0) souffle(t, .035, .07 * tension, 7600, mus, 0, 3);
      if (tension > .6 && k % 4 === 0) note(hz(26), t, .2, .35 * tension, 'sine');
      prochain += .19 - .035 * tension;
    }
  }
}

export function jouer(nom, vol = 1, pan = 0) {
  if (!ac || ac.state !== 'running' || vol < .02) return;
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
    clic: () => { N(700, 0, .05, .16, 'triangle', 1.4); },
  })[nom]?.();
}
