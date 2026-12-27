// Les bannières, les cinématiques, et la carte de chaque joueur au début d'une partie. Tout est dessiné ici, sans aucune image.
const { sin, cos, PI, abs, min, max, floor } = Math, TAU = PI * 2, part = v => v - floor(v), alea = n => part(sin(n * 127.1 + 311.7) * 43758.5453);
const N = '#1d1a1c';
// p : prix en pièces, g : prix en Gongs. 0 : gratuit. null : pas vendu comme ça. m : le motif. k : fond, motif, texte.
export const BANNIERES = [
  { nom: 'Simple', p: 0, g: 0, m: 'uni', k: ['#cdbf9b', '#b9a981', N] },
  { nom: 'Rayures', p: 60, g: 30, m: 'rayures', k: ['#e2503f', '#c93c2d', '#fff'] },
  { nom: 'Petits pois', p: 80, g: 40, m: 'pois', k: ['#5fcdb4', '#f7ecce', N] },
  { nom: 'Damier', p: 100, g: 50, m: 'damier', k: ['#f7ecce', '#25387f', N] },
  { nom: 'Grosse vague', p: 120, g: 60, m: 'vagues', k: ['#1f63d8', '#8fd3f0', '#fff'] },
  { nom: 'Toits de minuit', p: 160, g: 80, m: 'toits', k: ['#25387f', '#ffd95e', '#fff'] },
  { nom: 'Pastèque', p: 160, g: 80, m: 'pasteque', k: ['#ff5f6d', '#2f9c56', '#fff'] },
  { nom: 'Orage', p: 220, g: 110, m: 'eclairs', k: ['#4b3f73', '#ffd95e', '#fff'] },
  { nom: 'Toile', p: 220, g: 110, m: 'toile', k: ['#2b2333', '#d9d2e6', '#fff'] },
  { nom: 'Ça brûle', p: null, g: 120, m: 'flammes', k: ['#3a1420', '#ff8f3a', '#fff'] },
  { nom: 'Pluie de Gongs', p: null, g: 150, m: 'gongs', k: ['#8a5cd8', '#c9a8ff', '#fff'] },
  { nom: 'Lingot', p: null, g: 200, m: 'lingot', k: ['#f2c13c', '#fff2b8', N] },
  // Offertes par les exploits (defis.js).
  { nom: 'Débutant fier', p: null, g: null, m: 'etoiles', k: ['#2f8f83', '#f7ecce', '#fff'], e: 1 },
  { nom: 'Introuvable', p: null, g: null, m: 'yeux', k: ['#14181f', '#f7ecce', '#fff'], e: 1 },
  { nom: 'Main leste', p: null, g: null, m: 'mains', k: ['#a82a22', '#ff9484', '#fff'], e: 1 },
  { nom: 'Jusqu’au bout', p: null, g: null, m: 'drapeau', k: ['#f7ecce', N, N], e: 1 },
  { nom: 'Tout coché', p: null, g: null, m: 'coches', k: ['#1f7a5a', '#8fe6d2', '#fff'], e: 1 },
  { nom: 'Noctambule', p: null, g: null, m: 'lunes', k: ['#0f1a4a', '#ffd95e', '#fff'], e: 1 },
];
export const CINEMATIQUES = [
  { nom: 'Arrivée simple', p: 0, g: 0, texte: 'Tu arrives. C’est déjà bien.' },
  { nom: 'Coup de foudre', p: 300, g: 150, texte: 'Un éclair tombe derrière toi. Tu ne te retournes pas.' },
  { nom: 'Écran de fumée', p: 200, g: 100, texte: 'La fumée se lève, et tu étais là depuis le début.' },
  { nom: 'Confettis', p: 150, g: 80, texte: 'La fête a commencé sans prévenir.' },
  { nom: 'Bain moussant', p: 180, g: 90, texte: 'Des bulles. Beaucoup de bulles.' },
  { nom: 'Coup de froid', p: 180, g: 90, texte: 'Il neige, mais seulement sur toi.' },
  { nom: 'Vedette', p: 260, g: 130, texte: 'Deux projecteurs te cherchent. Eux, ils te trouvent.' },
  { nom: 'En feu', p: null, g: 200, texte: 'Ne pas toucher. Vraiment.' },
  { nom: 'Pluie d’étoiles', p: null, g: 220, texte: 'Fais un vœu. Gagner, par exemple.' },
  { nom: 'Minuit pile', p: null, g: 250, texte: 'L’horloge s’affole, et sonne pile quand tu arrives.' },
  { nom: 'Mur du son', p: null, g: 250, texte: 'Tu traverses la carte tellement vite que ça fait des lignes.' },
  { nom: 'Trou noir', p: null, g: 300, texte: 'Tout est aspiré. Sauf toi, tu as du style.' },
];
const rond = (x, a, b, r) => { x.beginPath(); x.arc(a, b, max(0, r), 0, TAU); x.fill(); };
const etoile = (x, a, b, r, t = 0, n = 5) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * .45 : r, u = t + i * PI / n - PI / 2; x[i ? 'lineTo' : 'moveTo'](a + cos(u) * q, b + sin(u) * q); } x.closePath(); x.fill(); };
const boite = (x, a, b, l, h, r) => { x.beginPath(); x.roundRect(a, b, l, h, r); };
// Un motif, dans un rectangle de l sur h. u : l'unité, liée à la hauteur.
const MOTIFS = {
  uni: () => { },
  rayures: (x, l, h) => { for (let i = -h; i < l + h; i += h * .5) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h * .25, h); x.lineTo(i + h * .75, 0); x.lineTo(i + h * .5, 0); x.fill(); } },
  pois: (x, l, h) => { for (let i = 0; i * h * .42 < l + h; i++) for (let j = 0; j < 3; j++) rond(x, i * h * .42 + (j % 2) * h * .21, h * (.12 + j * .38), h * .09); },
  damier: (x, l, h) => { const c = h / 3; x.globalAlpha = .32; for (let i = 0; i * c < l; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) x.fillRect(i * c, j * c, c + .5, c + .5); x.globalAlpha = 1; },
  vagues: (x, l, h) => { for (const [y, a] of [[.35, .35], [.6, .6], [.84, 1]]) { x.globalAlpha = a; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= l + 4; i += 4) x.lineTo(i, h * y + abs(sin(i / h * 3 + y * 9)) * -h * .2); x.lineTo(l + 4, h); x.fill(); } x.globalAlpha = 1; },
  toits: (x, l, h) => { x.save(); x.fillStyle = '#131d52'; for (let i = 0; i * h * .7 < l; i++) { const a = i * h * .7, y = h * (.35 + alea(i) * .3); x.beginPath(); x.moveTo(a, h); x.lineTo(a, y); x.lineTo(a + h * .33, y - h * .22); x.lineTo(a + h * .66, y); x.lineTo(a + h * .66, h); x.fill(); } x.restore(); for (let i = 0; i * h * .7 < l; i++) if (alea(i + 9) > .35) x.fillRect(i * h * .7 + h * .24, h * .68, h * .15, h * .17); rond(x, l * .86, h * .25, h * .13); },
  pasteque: (x, l, h) => { x.fillRect(0, h * .82, l, h * .18); x.fillStyle = '#eafbd2'; x.fillRect(0, h * .74, l, h * .08); x.fillStyle = N; for (let i = 0; i * h * .38 < l; i++) { x.beginPath(); x.ellipse(i * h * .38 + h * .16, h * (.2 + (i % 2) * .32), h * .04, h * .075, .3, 0, TAU); x.fill(); } },
  eclairs: (x, l, h) => { for (let i = 0; i * h * .8 < l; i++) { const a = i * h * .8 + h * .2, k = h * (.75 + alea(i) * .3), y = h * .02; x.beginPath(); x.moveTo(a + k * .3, y); x.lineTo(a, y + k * .55); x.lineTo(a + k * .2, y + k * .52); x.lineTo(a + k * .08, y + k); x.lineTo(a + k * .46, y + k * .4); x.lineTo(a + k * .26, y + k * .42); x.lineTo(a + k * .48, y); x.fill(); } },
  toile: (x, l, h, c) => { x.strokeStyle = c; x.lineWidth = h * .022; x.globalAlpha = .7; for (const a of [0, l]) { for (let i = 0; i < 9; i++) { const u = (a ? PI / 2 : 0) + i * PI / 16; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + cos(u) * h * 1.5, sin(u) * h * 1.5); x.stroke(); } for (let r = 1; r < 6; r++) { x.beginPath(); for (let i = 0; i < 9; i++) { const u = (a ? PI / 2 : 0) + i * PI / 16; x[i ? 'lineTo' : 'moveTo'](a + cos(u) * h * r * .26, sin(u) * h * r * .26); } x.stroke(); } } x.globalAlpha = 1; },
  flammes: (x, l, h) => { for (const [k, c] of [[1, '#e2503f'], [.74, '#ff8f3a'], [.45, '#ffd95e']]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i * h * .3 < l + h * .3; i++) { const a = i * h * .3, y = h - h * k * (.5 + alea(i) * .5); x.quadraticCurveTo(a + h * .02, h * .85, a + h * .15, y); x.quadraticCurveTo(a + h * .16, h * .85, a + h * .3, h); } x.fill(); } },
  gongs: (x, l, h) => { for (let i = 0; i * h * .62 < l; i++) { const a = i * h * .62 + h * .3, y = h * (.28 + (i % 2) * .44); rond(x, a, y, h * .19); x.save(); x.fillStyle = '#5a35a0'; rond(x, a, y, h * .13); x.fillStyle = '#fff'; rond(x, a - h * .05, y - h * .02, h * .032); rond(x, a + h * .05, y - h * .02, h * .032); x.fillRect(a - h * .05, y + h * .045, h * .1, h * .022); x.restore(); } },
  lingot: (x, l, h) => { x.globalAlpha = .6; for (const a of [.1, .3, .62, .86]) { x.beginPath(); x.moveTo(l * a, 0); x.lineTo(l * a + h * .3, 0); x.lineTo(l * a - h * .2, h); x.lineTo(l * a - h * .5, h); x.fill(); } x.globalAlpha = 1; },
  etoiles: (x, l, h) => { for (let i = 0; i * h * .55 < l; i++) etoile(x, i * h * .55 + h * .25, h * (.25 + (i % 2) * .5), h * .14, i); },
  yeux: (x, l, h) => { for (let i = 0; i * h * .8 < l; i++) { const a = i * h * .8 + h * .32, y = h * (.24 + alea(i) * .5); for (const s of [-1, 1]) { x.fillStyle = '#ffd95e'; x.beginPath(); x.ellipse(a + s * h * .11, y, h * .08, h * .11, 0, 0, TAU); x.fill(); x.fillStyle = N; rond(x, a + s * h * .11 + h * .02, y, h * .045); } } },
  mains: (x, l, h) => { for (let i = 0; i * h * .7 < l; i++) { const a = i * h * .7 + h * .3, y = h * (.38 + (i % 2) * .3); rond(x, a, y, h * .13); for (let k = -1.5; k <= 1.5; k++) { x.save(); x.translate(a, y); x.rotate(k * .36); boite(x, -h * .032, -h * .28, h * .064, h * .22, h * .03); x.fill(); x.restore(); } } },
  drapeau: (x, l, h) => { const c = h / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { x.fillRect(i * c, j * c, c, c); x.fillRect(l - (i + 1) * c, j * c, c, c); } },
  coches: (x, l, h, c) => { x.strokeStyle = c; x.lineWidth = h * .08; x.lineCap = 'round'; x.lineJoin = 'round'; for (let i = 0; i * h * .6 < l; i++) { const a = i * h * .6 + h * .15, y = h * (.3 + (i % 2) * .4); x.beginPath(); x.moveTo(a, y); x.lineTo(a + h * .1, y + h * .11); x.lineTo(a + h * .3, y - h * .13); x.stroke(); } },
  lunes: (x, l, h, c, f) => { for (let i = 0; i * h * .85 < l; i++) { const a = i * h * .85 + h * .35, y = h * (.35 + (i % 2) * .3); x.fillStyle = c; rond(x, a, y, h * .2); x.fillStyle = f; rond(x, a + h * .1, y - h * .05, h * .18); x.fillStyle = c; etoile(x, a + h * .4, h * (.75 - (i % 2) * .5), h * .06, 0, 4); } },
};
export function banniere(x, a, b, l, h, i, nom = '') {
  const B = BANNIERES[i] || BANNIERES[0], [f, c, e] = B.k; x.save(); x.translate(a, b); boite(x, 0, 0, l, h, h * .2); x.clip(); x.fillStyle = f; x.fillRect(0, 0, l, h); x.fillStyle = c; MOTIFS[B.m](x, l, h, c, f); x.restore();
  x.save(); x.lineWidth = max(2, h * .07); x.strokeStyle = N; boite(x, a, b, l, h, h * .2); x.stroke();
  if (nom) { let q = h * .56; const police = () => { x.font = `400 ${q}px Ranchers,Impact,sans-serif`; }; police(); while (q > 8 && x.measureText(nom).width > l * .86) { q *= .93; police(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = q * .24; x.strokeStyle = e === N ? '#fffaf0' : N; x.strokeText(nom, a + l / 2, b + h * .53); x.fillStyle = e; x.fillText(nom, a + l / 2, b + h * .53); } x.restore();
}
// Le fond de la carte, puis ce qui se passe derrière et devant le personnage. t : les secondes depuis l'arrivée.
const FONDS = ['#1c5a5b', '#2b2650', '#3d4a52', '#a63f6c', '#1f7fa8', '#3f6f9e', '#3a2440', '#5a1c1a', '#1a2160', '#25387f', '#b8492f', '#120d22'];
const DERRIERE = [
  (x, l, h, t) => { x.fillStyle = '#247172'; rond(x, l / 2, h * .5, l * .42 * min(1, t * 3)); },
  (x, l, h, t) => { const q = t % 2.6, coup = q < .12 || (q > .2 && q < .3); x.fillStyle = '#1b1738'; for (let i = 0; i < 5; i++) { rond(x, l * (i / 4), h * .06, l * .2); } if (q < .62) { x.save(); x.globalAlpha = 1 - q / .62; for (const [ep, c] of [[l * .075, '#8f7bff'], [l * .035, '#fffbe0']]) { x.strokeStyle = c; x.lineWidth = ep; x.lineJoin = 'miter'; x.beginPath(); x.moveTo(l * .6, 0); let a = l * .6; for (let i = 1; i < 7; i++) { a += (alea(i + floor(t / 2.6) * 7) - .55) * l * .3; x.lineTo(a, h * i / 6.4); } x.stroke(); } x.restore(); } if (coup) { x.fillStyle = '#f4f0ff'; x.globalAlpha = .55; x.fillRect(0, 0, l, h); x.globalAlpha = 1; } },
  (x, l, h, t) => { x.fillStyle = '#56656e'; rond(x, l / 2, h * .46, l * .4); },
  (x, l, h, t) => { const C = ['#ffd95e', '#5fcdb4', '#f7ecce', '#7fc8ff', '#e2503f']; for (let i = 0; i < 46; i++) { x.save(); x.translate(alea(i) * l + sin(t * 2 + i) * l * .03, part(alea(i + 50) + t * (.22 + alea(i + 9) * .25)) * h * 1.1 - h * .05); x.rotate(t * 4 + i); x.scale(1, cos(t * 6 + i)); x.fillStyle = C[i % 5]; x.fillRect(-l * .022, -l * .014, l * .044, l * .028); x.restore(); } },
  (x, l, h, t) => { for (let i = 0; i < 20; i++) { const r = l * (.02 + alea(i) * .055), a = alea(i + 7) * l + sin(t * 1.6 + i) * l * .04, y = h * 1.06 - part(alea(i + 30) + t * (.14 + alea(i + 4) * .16)) * h * 1.2; x.strokeStyle = '#d5f3ff'; x.lineWidth = l * .008; x.fillStyle = '#ffffff30'; x.beginPath(); x.arc(a, y, r, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; rond(x, a - r * .35, y - r * .35, r * .2); } },
  (x, l, h, t) => { x.fillStyle = '#5c8dbb'; x.beginPath(); x.ellipse(l / 2, h * .86, l * .7, h * .16, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) rond(x, alea(i) * l + sin(t + i) * l * .05, part(alea(i + 20) + t * (.1 + alea(i + 3) * .15)) * h, l * (.006 + alea(i + 1) * .014)); },
  (x, l, h, t) => { for (const s of [-1, 1]) { const u = s * (.36 * max(0, 1 - t / 1.4) + .2) + sin(t * 1.3 + s) * .05; x.save(); x.translate(l / 2 + s * l * .34, -h * .04); x.rotate(u); const g = x.createLinearGradient(0, 0, 0, h * 1.1); g.addColorStop(0, '#fff3b8e0'); g.addColorStop(1, '#fff3b810'); x.fillStyle = g; x.beginPath(); x.moveTo(-l * .03, 0); x.lineTo(l * .03, 0); x.lineTo(l * .24, h * 1.1); x.lineTo(-l * .24, h * 1.1); x.fill(); x.restore(); } },
  (x, l, h, t) => { for (const [k, c, v] of [[1, '#c9342a', 3], [.76, '#ff8f3a', 4.2], [.5, '#ffd95e', 5.6]]) { x.fillStyle = c; x.beginPath(); x.moveTo(-9, h); for (let i = 0; i < 8; i++) { const a = l * i / 7, y = h - h * .78 * k * min(1, t * 2) * (.62 + .38 * sin(t * v + i * 1.9)); x.quadraticCurveTo(a - l * .05, h * .8, a, y); x.quadraticCurveTo(a + l * .03, h * .8, a + l / 14, h * .86); } x.lineTo(l + 9, h); x.fill(); } },
  (x, l, h, t) => { for (let i = 0; i < 11; i++) { const q = part(alea(i) + t * (.35 + alea(i + 2) * .3)), a = l * (1.25 - q * 1.5) + alea(i + 5) * l * .5, y = -h * .1 + q * h * 1.1 + (alea(i + 8) - .5) * h * .5, r = l * (.02 + alea(i + 1) * .035); const g = x.createLinearGradient(a, y, a + r * 9, y - r * 7); g.addColorStop(0, '#ffe9a0d0'); g.addColorStop(1, '#ffe9a000'); x.fillStyle = g; x.beginPath(); x.moveTo(a - r * .5, y - r * .5); x.lineTo(a + r * 9, y - r * 7); x.lineTo(a + r * .5, y + r * .5); x.fill(); x.fillStyle = '#ffd95e'; etoile(x, a, y, r, t * 3 + i); } },
  (x, l, h, t) => { const r = l * .44, cx = l / 2, cy = h * .4, b = t > 1.5 && t < 2.2 ? sin(t * 60) * l * .008 : 0; x.fillStyle = '#c98f3a'; rond(x, cx + b, cy, r); x.fillStyle = '#f7ecce'; rond(x, cx + b, cy, r * .86); x.fillStyle = N; for (let i = 0; i < 12; i++) { x.save(); x.translate(cx + b, cy); x.rotate(i * PI / 6); x.fillRect(-r * .025, -r * .8, r * .05, r * (i % 3 ? .1 : .18)); x.restore(); } const f = max(0, 1.5 - t) ** 2; for (const [lo, ep, v] of [[.7, .05, 14], [.48, .075, 3]]) { x.save(); x.translate(cx + b, cy); x.rotate(-f * v); x.fillRect(-r * ep / 2, -r * lo, r * ep, r * lo); x.restore(); } if (t > 1.5) { x.strokeStyle = '#ffd95e'; x.lineWidth = l * .02; const q = (t - 1.5) % 1.2; x.globalAlpha = max(0, 1 - q); x.beginPath(); x.arc(cx, cy, r + q * l * .5, 0, TAU); x.stroke(); x.globalAlpha = 1; } },
  (x, l, h, t) => { x.strokeStyle = '#ffe3c0'; for (let i = 0; i < 26; i++) { const y = alea(i) * h, q = part(alea(i + 3) + t * (1.3 + alea(i + 6))), lo = l * (.2 + alea(i + 1) * .4); x.globalAlpha = .3 + alea(i + 2) * .7; x.lineWidth = h * (.003 + alea(i + 4) * .01); x.beginPath(); x.moveTo(l * 1.5 - q * l * 2, y); x.lineTo(l * 1.5 - q * l * 2 + lo, y); x.stroke(); } x.globalAlpha = 1; },
  (x, l, h, t) => { const cx = l / 2, cy = h * .42; for (let i = 9; i > 0; i--) { x.save(); x.translate(cx, cy); x.rotate(t * (2.6 - i * .2) + i); x.fillStyle = ['#ff8f3a', '#a83fd0', '#5a35a0'][i % 3]; x.globalAlpha = .34; x.beginPath(); x.ellipse(0, 0, l * .066 * i, l * .04 * i, 0, 0, TAU); x.fill(); x.restore(); } x.globalAlpha = 1; x.fillStyle = '#000'; rond(x, cx, cy, l * .17); x.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const q = part(alea(i) - t * .5 + 9), u = i * 2.4 + t * 2 / (q + .2); rond(x, cx + cos(u) * q * l * .7, cy + sin(u) * q * l * .7, l * .009); } },
];
const DEVANT = {
  2: (x, l, h, t) => { for (let i = 0; i < 16; i++) { const v = max(0, t - .5), a = l * (alea(i) * 1.1 - .05) + (alea(i + 3) - .5) * v * l * .7, y = h * (.25 + alea(i + 8) * .62) - v * h * .12 * alea(i + 2), r = l * (.17 + alea(i + 5) * .15) * (1 + v * .15); x.globalAlpha = max(i % 3 ? 0 : .3 * +(y > h * .6), 1 - v / 1.3); x.fillStyle = i % 2 ? '#e9eef0' : '#c3ced3'; rond(x, a, y > h * .6 && i % 3 === 0 ? h * .8 : y, r); } x.globalAlpha = 1; },
  7: (x, l, h, t) => { for (let i = 0; i < 14; i++) { const q = part(alea(i) + t * (.5 + alea(i + 1) * .4)); x.globalAlpha = 1 - q; x.fillStyle = i % 2 ? '#ffd95e' : '#ff8f3a'; rond(x, alea(i + 4) * l + sin(t * 3 + i) * l * .03, h * (.95 - q * .9), l * .014); } x.globalAlpha = 1; },
};
// La carte entière. j : { nom, ban, cin }. im : le portrait du personnage. toi : cadre doré.
export function carte(x, l, h, j, im, t, toi = false) {
  const c = CINEMATIQUES[j.cin] ? j.cin : 0, r = min(l, h) * .09, k = min(1, t / .42), e = 1 - (1 - k) ** 3, s = k < 1 ? .55 + e * .52 : 1 + .07 * max(0, 1 - (t - .42) * 5), hb = min(h * .2, l * .3), haut = h - hb * .62;
  x.clearRect(0, 0, l, h); x.save(); boite(x, 3, 3, l - 6, haut - 3, r); x.clip(); x.fillStyle = FONDS[c]; x.fillRect(0, 0, l, h); DERRIERE[c](x, l, haut, t);
  const q = min(l * .98, (haut - hb * .2) * 288 / 324) * s, glisse = c === 10 ? (1 - e) * l * 1.3 : 0, saut = c === 10 ? 0 : (1 - e) * h * .3; x.fillStyle = '#00000040'; x.beginPath(); x.ellipse(l / 2 + glisse, haut - hb * .42, q * .24, q * .05, 0, 0, TAU); x.fill();
  if (im) x.drawImage(im, l / 2 - q / 2 + glisse, haut - hb * .1 - q * 1.125 + saut, q, q * 1.125); DEVANT[c]?.(x, l, haut, t); x.restore();
  x.lineWidth = max(3, l * .025); x.strokeStyle = toi ? '#ffd95e' : N; boite(x, 3, 3, l - 6, haut - 3, r); x.stroke(); banniere(x, l * .02, h - hb - 2, l * .96, hb, j.ban, j.nom);
}
