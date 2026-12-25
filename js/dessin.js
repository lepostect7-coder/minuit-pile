// Tout le visuel : personnages, meubles, murs et lumière. Dessiné au trait, sans image externe.
import { T, W, H, LARG, HAUT, OBJETS, VUE, rayon, hasard } from './monde.js';
const TRAIT = '#1d1a1c', PI = Math.PI;

const forme = (c, f, fond, ep = 2.4) => { c.beginPath(); f(c); if (fond) { c.fillStyle = fond; c.fill(); } if (ep) { c.lineWidth = ep; c.strokeStyle = TRAIT; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
const ov = (x, y, a, b = a, r = 0) => c => c.ellipse(x, y, a, b, r, 0, PI * 2);
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
const rr = (x, y, w, h, r = 4) => c => c.roundRect(x, y, w, h, r);

const FICHES = [
  { corps: '#8b8f95', ventre: '#d9d7cf', habit: '#e8b93c' },
  { corps: '#34303a', ventre: '#4b4552', habit: '#d8463f' },
  { corps: '#a9744a', ventre: '#ecd3a6', habit: '#2f8f83' },
  { corps: '#7da24b', ventre: '#d8df9f', habit: '#7b4a63' },
];

// Pieds posés en (0, 0). Hauteur d'environ 50.
export function perso(c, n, { dir = PI / 2, pas = 0, mv = 0, lampe = false, t = 0, peur = false, fige = false } = {}) {
  const F = FICHES[n], g = Math.cos(dir) < -.1 ? -1 : 1, dos = Math.sin(dir) < -.55, sw = Math.sin(pas) * mv;
  const saut = Math.abs(Math.sin(pas)) * 3 * mv, resp = Math.sin(t * 2.4 + n) * .6, regard = Math.abs(Math.cos(dir)) > .35 ? 2.6 : 0, clin = (t + n * 1.3) % 4.2 < .12;
  c.save(); c.scale(g, 1);
  // Queue
  if (n === 0) { c.save(); c.translate(-9, -11); c.rotate(-.5 + sw * .25 + Math.sin(t * 2) * .08); forme(c, ov(-9, -3, 12, 6, .3), F.corps); c.save(); c.beginPath(); c.ellipse(-9, -3, 12, 6, .3, 0, 7); c.clip(); c.fillStyle = '#3c3a40'; for (const x of [-20, -12, -4]) c.fillRect(x, -14, 4, 24); c.restore(); c.restore(); }
  if (n === 1) { const q = Math.sin(t * 3) * 4; c.lineCap = 'round'; for (const [e, k] of [[8, TRAIT], [4, F.corps]]) { c.lineWidth = e; c.strokeStyle = k; c.beginPath(); c.moveTo(-7, -9); c.bezierCurveTo(-22, -8, -14 + q, -25, -22 + q, -34); c.stroke(); } }
  // Pieds
  const pied = n === 2 ? '#e0a33a' : n === 3 ? '#66893c' : F.corps, lp = n === 3 ? 8 : 5.5;
  forme(c, ov(-6 + sw * 5, -2 - Math.max(0, sw) * 4, lp, 3.4), pied); forme(c, ov(6 - sw * 5, -2 - Math.max(0, -sw) * 4, lp, 3.4), pied);
  c.translate(0, -saut);
  // Corps et vêtement
  const l = n === 3 ? 15.5 : n === 2 ? 14 : 12.5;
  forme(c, k => { k.moveTo(-l, -6); k.bezierCurveTo(-l - 2, -22, -l + 3, -29 - resp, 0, -29 - resp); k.bezierCurveTo(l - 3, -29 - resp, l + 2, -22, l, -6); k.quadraticCurveTo(0, -1, -l, -6); }, n === 0 || n === 2 ? F.habit : F.corps);
  if (n === 0) { if (!dos) { forme(c, k => { k.moveTo(1, -27); k.lineTo(1, -4); }, null, 1.8); c.fillStyle = TRAIT; for (const y of [-19, -12]) { c.beginPath(); c.arc(5, y, 1.5, 0, 7); c.fill(); } } }
  if (n === 1 && !dos) forme(c, ov(1, -12, 6.5, 8), F.ventre, 0);
  if (n === 2 && !dos) { forme(c, poly(-7, -27, 9, -27, 1, -10), F.ventre, 1.8); c.strokeStyle = '#a9744a'; c.lineWidth = 1.4; for (const y of [-23, -19]) { c.beginPath(); c.arc(1, y, 2.6, .3, 2.8); c.stroke(); } }
  if (n === 3 && !dos) { forme(c, ov(1, -13, 9.5, 9), F.ventre, 0); forme(c, poly(-l + 1, -22, -4, -26, -6, -5, -l, -6), F.habit, 1.8); forme(c, poly(l - 1, -22, 6, -26, 8, -5, l, -6), F.habit, 1.8); }
  if (n === 3 && dos) forme(c, k => { k.moveTo(-l, -7); k.quadraticCurveTo(-l, -27, 0, -27); k.quadraticCurveTo(l, -27, l, -7); k.closePath(); }, F.habit);
  // Tête
  c.save(); c.translate(regard * .5, -34 - resp); c.rotate(sw * .04);
  const hx = regard;
  if (n === 0) {
    for (const s of [-1, 1]) forme(c, ov(s * 10, -9, 5.2, 5.8, s * .4), F.corps);
    forme(c, ov(0, 0, 15, 11.5), F.corps);
    if (!dos) { forme(c, ov(hx + 1, 4, 7.5, 5.6), '#f0eee6', 0); forme(c, k => { k.moveTo(hx - 13, -2); k.quadraticCurveTo(hx, -8, hx + 12, -2); k.quadraticCurveTo(hx + 10, 5, hx + 5, 3); k.quadraticCurveTo(hx, -1, hx - 5, 3); k.quadraticCurveTo(hx - 12, 5, hx - 13, -2); }, '#3c3a40', 0); yeux(c, hx, -1, 6, 3.1, '#fff', clin, peur); forme(c, ov(hx + 1, 4, 2.6, 1.9), TRAIT, 0); }
  } else if (n === 1) {
    for (const s of [-1, 1]) { forme(c, poly(s * 4, -9, s * 13, -19, s * 14, -4), F.corps); forme(c, poly(s * 7, -9, s * 12, -15, s * 12, -6), '#c98a96', 0); }
    forme(c, ov(0, 0, 14.5, 11.5), F.corps);
    if (!dos) { yeux(c, hx, -1, 6, 4.2, '#c8e36a', clin, peur, true); forme(c, poly(hx - 1.6, 4, hx + 2.6, 4, hx + .5, 6), '#e59aa5', 0); c.strokeStyle = '#8c8594'; c.lineWidth = 1; for (const s of [-1, 1]) for (const y of [3, 6]) { c.beginPath(); c.moveTo(hx + s * 8, y); c.lineTo(hx + s * 16, y + (y - 4.5)); c.stroke(); } }
    forme(c, rr(-11, 9, 22, 6, 3), F.habit); if (!dos) forme(c, poly(-9, 13, -3, 13, -5, 24, -11, 22), F.habit);
  } else if (n === 2) {
    for (const s of [-1, 1]) forme(c, poly(s * 5, -9, s * 15, -18, s * 13, -3), F.corps);
    forme(c, ov(0, 0, 15.5, 12.5), F.corps);
    if (!dos) { for (const s of [-1, 1]) forme(c, ov(hx + s * 6.4, 0, 7.4), F.ventre, 1.8); yeux(c, hx, 0, 6.4, 4.4, '#ffd45e', clin, peur); forme(c, poly(hx - 2.6, 3, hx + 2.6, 3, hx, 9), '#e0a33a', 1.6); }
  } else {
    forme(c, ov(0, 2, 17, 10.5), F.corps);
    if (!dos) { forme(c, k => { k.moveTo(hx - 11, 5); k.quadraticCurveTo(hx, peur ? 3 : 10, hx + 11, 5); }, null, 2); }
    for (const s of [-1, 1]) forme(c, ov(s * 8 + hx * .5, -8, 6.2), F.corps);
    if (!dos) yeux(c, hx * .5, -8, 8, 4.2, '#fff3c4', clin, peur);
    c.save(); c.translate(0, -13); c.rotate(-.08); forme(c, ov(0, 0, 11, 2.8), '#3a2c35'); forme(c, k => { k.moveTo(-7, -1); k.quadraticCurveTo(-7, -11, 0, -11); k.quadraticCurveTo(7, -11, 7, -1); k.closePath(); }, '#3a2c35'); c.fillStyle = F.habit; c.fillRect(-6.4, -4, 12.8, 2.6); c.restore();
  }
  c.restore();
  // Bras et lampe
  const bras = n === 0 || n === 2 ? F.habit : n === 3 ? F.habit : F.corps;
  if (lampe) { forme(c, ov(l + 2, -17 + sw, 5.5, 3.6, -.3), bras); c.save(); c.translate(l + 8, -14 + sw); c.fillStyle = 'rgba(255,214,120,.35)'; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); forme(c, rr(-4, -5, 8, 10, 2), '#ffe08a', 2); forme(c, rr(-5, -7, 10, 3, 1), '#6b4a3a', 1.6); forme(c, rr(-5, 4, 10, 3, 1), '#6b4a3a', 1.6); c.restore(); }
  else forme(c, ov(l, -15 - (peur ? 8 : 0) + sw * 2, 3.6, 5.6, -.3), bras);
  forme(c, ov(-l, -15 - (peur ? 8 : 0) - sw * 2, 3.6, 5.6, .3), bras);
  if (fige) { c.fillStyle = '#ffe08a'; c.strokeStyle = TRAIT; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; etoile(c, Math.cos(a) * 15, -54 + Math.sin(a) * 4, 4); } }
  c.restore();
}
function yeux(c, x, y, e, r, k, clin, peur, fente) {
  for (const s of [-1, 1]) {
    if (clin) { forme(c, q => { q.moveTo(x + s * e - r * .8, y); q.lineTo(x + s * e + r * .8, y); }, null, 1.8); continue; }
    forme(c, ov(x + s * e, y, r, peur ? r * 1.2 : r), k, 1.6);
    c.fillStyle = TRAIT; c.beginPath(); c.ellipse(x + s * e + .8, y, fente ? r * .3 : r * (peur ? .32 : .52), r * (fente ? .8 : peur ? .32 : .52), 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * e + 1.6, y - r * .35, r * .2, 0, 7); c.fill();
  }
}
function etoile(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.lineWidth = 1.2; c.stroke(); }

// Objets : base en (0, 0).
const MEUBLES = {
  chaise(c) { forme(c, rr(-12, -44, 24, 26, 5), '#c2673f'); for (const x of [-5, 1]) forme(c, rr(x, -40, 4, 18, 1), '#8f432b', 0); for (const x of [-12, 8]) forme(c, rr(x, -16, 4, 17, 1), '#8f432b', 2); forme(c, rr(-14, -22, 28, 9, 4), '#e3a14f'); },
  lampe(c) { forme(c, ov(0, 0, 11, 4.5), '#7a5a35'); forme(c, rr(-1.8, -40, 3.6, 40, 1), '#b98b45', 1.8); forme(c, poly(-8, -58, 8, -58, 15, -36, -15, -36), '#e2707a'); c.strokeStyle = '#b34a59'; c.lineWidth = 2; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x * .8, -56); c.lineTo(x * 1.8, -38); c.stroke(); } },
  plante(c) { for (const [a, l] of [[-1, 24], [-.5, 31], [0, 35], [.5, 30], [1, 23]]) { c.save(); c.translate(0, -16); c.rotate(a); forme(c, k => { k.moveTo(0, 0); k.quadraticCurveTo(-8, -l * .6, 0, -l); k.quadraticCurveTo(8, -l * .6, 0, 0); }, a % 1 ? '#4f9a5b' : '#3b8050'); c.restore(); } forme(c, poly(-12, -19, 12, -19, 9, 2, -9, 2), '#cf6a45'); forme(c, rr(-14, -22, 28, 6, 2), '#e07f55'); },
  vase(c) { forme(c, k => { k.moveTo(-6, -40); k.lineTo(6, -40); k.quadraticCurveTo(4, -32, 11, -24); k.quadraticCurveTo(18, -10, 7, 2); k.lineTo(-7, 2); k.quadraticCurveTo(-18, -10, -11, -24); k.quadraticCurveTo(-4, -32, -6, -40); }, '#e9e2cf'); c.strokeStyle = '#2f7f8d'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -19); c.quadraticCurveTo(0, -14, 12, -19); c.stroke(); c.lineWidth = 2; for (const x of [-6, 0, 6]) { c.beginPath(); c.arc(x, -9, 2.4, 0, 7); c.stroke(); } forme(c, rr(-8, -43, 16, 5, 2), '#2f7f8d'); },
  caisse(c) { forme(c, rr(-16, -30, 32, 32, 2), '#c0935a'); forme(c, rr(-16, -30, 32, 8, 2), '#d9ae70', 2); c.strokeStyle = '#8a6335'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -18); c.lineTo(12, -2); c.stroke(); c.lineWidth = 2; c.strokeRect(-12, -19, 24, 18); },
  gramophone(c) { forme(c, rr(-14, -16, 28, 18, 3), '#7d4535'); forme(c, rr(-16, -19, 32, 5, 2), '#a35e45', 2); forme(c, k => { k.moveTo(2, -19); k.quadraticCurveTo(10, -30, -3, -36); }, null, 4.5); c.save(); c.translate(-3, -41); c.rotate(-.35); forme(c, ov(0, 0, 15, 13), '#e4b548'); forme(c, ov(-1, 0, 8, 7), '#a8752a', 0); forme(c, ov(-1, 0, 3, 3), '#4d3212', 0); c.restore(); },
  ours(c) { for (const s of [-1, 1]) forme(c, ov(s * 9, -1, 6.5, 5), '#b9793f'); forme(c, ov(0, -11, 12, 12), '#b9793f'); forme(c, ov(0, -9, 7, 7.5), '#e3b77c', 0); for (const s of [-1, 1]) { forme(c, ov(s * 12, -14, 4, 7, s * .5), '#b9793f'); forme(c, ov(s * 9, -37, 5), '#b9793f'); } forme(c, ov(0, -29, 12.5, 10.5), '#b9793f'); forme(c, ov(0, -25, 5.5, 4.4), '#e3b77c', 0); c.fillStyle = TRAIT; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 5, -31, 1.7, 0, 7); c.fill(); } c.beginPath(); c.ellipse(0, -27, 2.3, 1.7, 0, 0, 7); c.fill(); forme(c, poly(-6, -20, 0, -17, -6, -14), '#d8463f', 1.4); forme(c, poly(6, -20, 0, -17, 6, -14), '#d8463f', 1.4); },
  parapluies(c) { for (const [x, a, k] of [[-4, -.22, '#d8463f'], [5, .25, '#2f8f83'], [0, .02, '#e8b93c']]) { c.save(); c.translate(x, -14); c.rotate(a); forme(c, poly(-5, 0, 5, 0, 2, -26, -2, -26), k, 2); forme(c, q => { q.moveTo(0, -26); q.lineTo(0, -34); q.arc(3.5, -34, 3.5, PI, 0); }, null, 3); c.restore(); } forme(c, poly(-12, -22, 12, -22, 10, 2, -10, 2), '#5e7f86'); c.strokeStyle = '#3c575d'; c.lineWidth = 2; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, -20); c.lineTo(x * .85, 0); c.stroke(); } },
  armoire(c) { forme(c, rr(-38, -78, 76, 78, 5), '#7f4735', 3); forme(c, rr(-41, -84, 82, 10, 4), '#a05d42', 3); for (const s of [-1, 1]) { forme(c, rr(s < 0 ? -33 : 3, -68, 30, 58, 4), '#93543d', 2); forme(c, rr(s < 0 ? -28 : 8, -62, 20, 22, 9), '#6d3b2c', 0); forme(c, ov(s * 6, -36, 2.4), '#e4b548', 1.4); } },
  biblio(c) { forme(c, rr(-38, -78, 76, 78, 4), '#5f4a3a', 3); const r = hasard(7); for (let e = 0; e < 3; e++) { forme(c, rr(-33, -73 + e * 24, 66, 20, 1), '#33271f', 0); let x = -31; while (x < 26) { const w = 4 + r() * 5, h = 12 + r() * 6; forme(c, rr(x, -54 + e * 24 - h, w, h, 1), ['#d8463f', '#e8b93c', '#2f8f83', '#ecd3a6', '#c2673f', '#5e7f86'][Math.floor(r() * 6)], 1.2); x += w + 1 + (r() < .12 ? 9 : 0); } } },
  // --- Fête foraine
  cheval(c) { forme(c, ov(0, 0, 12, 4), '#8f4a3c'); forme(c, rr(-1.8, -62, 3.6, 62, 1), '#e8b93c', 1.8); forme(c, poly(-13, -22, -17, -8, -13, -7, -7, -20), '#f7ecce'); forme(c, poly(8, -20, 14, -9, 10, -7, 3, -20), '#f7ecce'); forme(c, ov(-1, -25, 15, 9), '#f7ecce'); forme(c, k => { k.moveTo(6, -28); k.quadraticCurveTo(8, -46, 14, -48); k.lineTo(23, -39); k.quadraticCurveTo(21, -34, 15, -37); k.lineTo(14, -24); k.closePath(); }, '#f7ecce'); forme(c, k => { k.moveTo(6, -30); k.quadraticCurveTo(3, -46, 13, -49); k.quadraticCurveTo(9, -40, 10, -29); k.closePath(); }, '#d8463f', 1.8); forme(c, rr(-9, -34, 13, 8, 3), '#2f8f83', 2); forme(c, k => { k.moveTo(-14, -28); k.quadraticCurveTo(-24, -26, -20, -12); }, null, 4); c.fillStyle = TRAIT; c.beginPath(); c.arc(16, -42, 1.4, 0, 7); c.fill(); },
  ballons(c) { c.strokeStyle = TRAIT; c.lineWidth = 1.4; for (const x of [-12, 0, 12]) { c.beginPath(); c.moveTo(0, -8); c.lineTo(x, -44); c.stroke(); } for (const [x, y, k] of [[-13, -52, '#e8b93c'], [13, -51, '#2f8f83'], [0, -62, '#d8463f']]) { forme(c, ov(x, y, 10, 12), k); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - 3, y - 4, 2, 3.4, .4, 0, 7); c.fill(); } forme(c, rr(-9, -12, 18, 14, 3), '#7b4a63'); },
  popcorn(c) { forme(c, poly(-13, -30, 13, -30, 9, 2, -9, 2), '#f7ecce'); c.save(); c.beginPath(); poly(-13, -30, 13, -30, 9, 2, -9, 2)(c); c.clip(); c.fillStyle = '#d8463f'; for (const x of [-13, -3.5, 6]) c.fillRect(x, -30, 5.5, 34); c.restore(); forme(c, poly(-13, -30, 13, -30, 9, 2, -9, 2)); for (const [x, y] of [[-10, -32], [10, -32], [-4, -36], [5, -37], [0, -31], [-7, -40], [1, -43]]) forme(c, ov(x, y, 5.6, 5), '#ffe9a8', 1.8); },
  tonneau(c) { forme(c, k => { k.moveTo(-11, -36); k.quadraticCurveTo(-18, -17, -11, 2); k.lineTo(11, 2); k.quadraticCurveTo(18, -17, 11, -36); k.closePath(); }, '#a9693c'); c.strokeStyle = '#7a4725'; c.lineWidth = 1.6; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, -34); c.quadraticCurveTo(x * 1.5, -17, x, 1); c.stroke(); } for (const y of [-28, -8]) { c.strokeStyle = TRAIT; c.lineWidth = 5; c.beginPath(); c.moveTo(-13.6, y); c.quadraticCurveTo(0, y + 5, 13.6, y); c.stroke(); c.strokeStyle = '#8b959c'; c.lineWidth = 2.4; c.stroke(); } forme(c, ov(0, -36, 11, 4), '#c58750'); },
  // --- Muséum
  buste(c) { forme(c, rr(-12, -18, 24, 20, 2), '#8f9aa3'); forme(c, rr(-14, -21, 28, 5, 2), '#aab4bb', 2); forme(c, k => { k.moveTo(-13, -21); k.quadraticCurveTo(-13, -31, -4, -32); k.lineTo(4, -32); k.quadraticCurveTo(13, -31, 13, -21); k.closePath(); }, '#f2efe6'); forme(c, ov(0, -42, 9, 11), '#f2efe6'); forme(c, k => { k.moveTo(-9, -43); k.quadraticCurveTo(-9, -55, 0, -55); k.quadraticCurveTo(9, -55, 9, -43); k.quadraticCurveTo(0, -50, -9, -43); }, '#d5d0c2', 2); c.strokeStyle = TRAIT; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5.5, -41); c.lineTo(s * 2.5, -41); c.stroke(); } c.beginPath(); c.moveTo(0, -41); c.lineTo(1.6, -37); c.lineTo(-.4, -37); c.moveTo(-3, -34); c.lineTo(3, -34); c.stroke(); for (const s of [-1, 1]) for (const y of [-46, -50]) { forme(c, ov(s * 8.6, y, 3.4, 1.8, s * .9), '#8fae62', 1.2); } },
  crane(c) { forme(c, rr(-15, -14, 30, 16, 2), '#6b4a3a'); forme(c, rr(-17, -17, 34, 5, 2), '#8a6350', 2); forme(c, k => { k.moveTo(-15, -30); k.quadraticCurveTo(-13, -44, 0, -43); k.lineTo(17, -34); k.lineTo(19, -28); k.lineTo(2, -26); k.lineTo(-6, -20); k.quadraticCurveTo(-15, -21, -15, -30); }, '#f0e6c8'); forme(c, poly(-5, -19, 3, -24, 17, -24, 15, -18), '#f0e6c8', 2); forme(c, ov(-3, -33, 4, 4.4), '#3a2c28', 0); c.fillStyle = '#fff'; for (const x of [4, 8, 12, 16]) forme(c, poly(x - 1.8, -28.5, x + 1.8, -29, x, -24), '#fff', 1); forme(c, ov(14, -33, 1.4), '#3a2c28', 0); },
  vitrine(c) { forme(c, rr(-15, -20, 30, 22, 2), '#6d5a68'); forme(c, rr(-14, -46, 28, 27, 3), 'rgba(190,226,228,.55)'); forme(c, poly(0, -40, 7, -32, 0, -23, -7, -32), '#e2503f', 1.8); forme(c, poly(0, -40, 3, -32, 0, -23, -3, -32), '#ff8f7a', 0); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -32); c.lineTo(-5, -42); c.stroke(); forme(c, rr(-7, -13, 14, 7, 1), '#e4b548', 1.4); },
  corde(c) { for (const s of [-1, 1]) { forme(c, ov(s * 13, 0, 5, 2.6), '#b98b45', 1.8); forme(c, rr(s * 13 - 1.8, -32, 3.6, 32, 1), '#e4b548', 1.8); forme(c, ov(s * 13, -34, 3.6), '#e4b548', 1.8); } c.lineCap = 'round'; for (const [w, k] of [[8, TRAIT], [4.4, '#b3344a']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(-12, -28); c.quadraticCurveTo(0, -8, 12, -28); c.stroke(); } },
  // --- Vieux port
  bouee(c) { forme(c, ov(0, -18, 18, 19), '#f7ecce'); c.save(); c.beginPath(); c.ellipse(0, -18, 18, 19, 0, 0, 7); c.clip(); c.fillStyle = '#e2503f'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, -18); c.arc(0, -18, 30, i * PI / 2 + .4, i * PI / 2 + 1.17); c.fill(); } c.restore(); forme(c, ov(0, -18, 18, 19)); forme(c, ov(0, -18, 8, 8.6), '#6f6458'); },
  ancre(c) { c.lineCap = 'round'; const t = k => { c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -2); c.moveTo(-9, -34); c.lineTo(9, -34); c.moveTo(-16, -16); c.quadraticCurveTo(-13, 0, 0, -1); c.quadraticCurveTo(13, 0, 16, -16); c.strokeStyle = k; c.stroke(); }; c.lineWidth = 10; t(TRAIT); c.lineWidth = 5.4; t('#6f8794'); forme(c, poly(-21, -13, -17, -24, -11, -14), '#6f8794', 2); forme(c, poly(21, -13, 17, -24, 11, -14), '#6f8794', 2); forme(c, ov(0, -46, 5.4), null, 3.4); },
  casier(c) { forme(c, k => { k.moveTo(-17, 2); k.lineTo(-17, -16); k.quadraticCurveTo(0, -36, 17, -16); k.lineTo(17, 2); k.closePath(); }, '#c99d5e'); c.save(); c.beginPath(); c.moveTo(-14, -1); c.lineTo(-14, -15); c.quadraticCurveTo(0, -31, 14, -15); c.lineTo(14, -1); c.clip(); c.fillStyle = '#4f4336'; c.fillRect(-20, -40, 40, 44); c.fillStyle = '#e2503f'; c.beginPath(); c.ellipse(0, -9, 8, 5, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 10, -14, 3.4, 0, 7); c.fill(); } c.strokeStyle = '#e8d3a3'; c.lineWidth = 1.3; for (let x = -40; x < 40; x += 7) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 34, -34); c.moveTo(x, -34); c.lineTo(x + 34, 4); c.stroke(); } c.restore(); },
  mouette(c) { forme(c, rr(-7, -22, 14, 24, 3), '#7d5a43'); forme(c, rr(-8, -20, 16, 5, 2), '#d9c7a0', 1.6); c.strokeStyle = '#e0a33a'; c.lineWidth = 2.2; for (const x of [-3, 3]) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -28); c.stroke(); } forme(c, k => { k.moveTo(-17, -32); k.quadraticCurveTo(-4, -45, 8, -37); k.quadraticCurveTo(10, -26, -3, -27); k.closePath(); }, '#fbf8ee'); forme(c, k => { k.moveTo(-17, -33); k.quadraticCurveTo(-4, -40, 3, -34); k.quadraticCurveTo(-4, -28, -17, -33); }, '#9aa8b0', 1.8); forme(c, ov(7, -44, 6.5), '#fbf8ee'); forme(c, poly(12, -46, 20, -42, 12, -41), '#e0a33a', 1.8); c.fillStyle = TRAIT; c.beginPath(); c.arc(9, -45.5, 1.4, 0, 7); c.fill(); },
  // --- Grands meubles
  stand(c) { forme(c, rr(-34, -30, 68, 30, 3), '#8f4a3c', 3); forme(c, rr(-36, -36, 72, 9, 3), '#c2673f', 2.4); for (const x of [-34, 29]) forme(c, rr(x, -66, 5, 32, 1), '#e8b93c', 2); for (let i = 0; i < 6; i++) forme(c, k => { const x = -42 + i * 14; k.moveTo(x + (i < 3 ? 5 : 3), -86); k.lineTo(x + (i < 3 ? 17 : 11), -86); k.lineTo(x + 14, -62); k.arc(x + 7, -62, 7, 0, PI); k.closePath(); }, i % 2 ? '#f7ecce' : '#d8463f', 2.2); for (const [x, k] of [[-18, '#5fcdb4'], [0, '#e8b93c'], [18, '#e2707a']]) forme(c, ov(x, -42, 6.5, 6), k, 2); etoile(Object.assign(c, { fillStyle: '#ffe08a' }), 0, -14, 9); },
  roulotte(c) { for (const x of [-22, 22]) { forme(c, ov(x, -8, 9), '#e8b93c', 3); forme(c, ov(x, -8, 3), '#8f4a3c', 1.6); } forme(c, rr(-40, -66, 80, 56, 5), '#2f8f83', 3); forme(c, k => { k.moveTo(-45, -64); k.quadraticCurveTo(0, -98, 45, -64); k.closePath(); }, '#d8463f', 3); forme(c, rr(-32, -56, 24, 22, 11), '#ffe08a', 2.4); c.beginPath(); c.moveTo(-20, -56); c.lineTo(-20, -34); c.stroke(); forme(c, rr(8, -58, 22, 46, 4), '#1f6f66', 2.4); forme(c, ov(25, -34, 2), '#e8b93c', 1.2); c.fillStyle = '#e8b93c'; for (let x = -34; x < 36; x += 11) { c.beginPath(); c.arc(x, -15, 2, 0, 7); c.fill(); } },
  colonnes(c) { for (const x of [-22, 22]) { forme(c, rr(x - 15, -8, 30, 8, 2), '#d5d0c2'); forme(c, rr(x - 11, -72, 22, 64, 1), '#efeadd'); c.strokeStyle = '#b9b3a3'; c.lineWidth = 2; for (const e of [-5, 0, 5]) { c.beginPath(); c.moveTo(x + e, -68); c.lineTo(x + e, -12); c.stroke(); } forme(c, rr(x - 15, -78, 30, 8, 3), '#d5d0c2'); } forme(c, rr(-40, -88, 80, 11, 2), '#efeadd', 3); forme(c, poly(-14, -8, 14, -8, 11, -46, -11, -46), '#7b4a63', 2.4); forme(c, ov(0, -50, 9, 10), '#e4b548', 2); },
  armures(c) { forme(c, rr(-39, -9, 78, 9, 2), '#6b4a3a', 3); for (const x of [-19, 19]) { for (const s of [-1, 1]) forme(c, rr(x + s * 5 - 4, -30, 8, 22, 2), '#8f9aa3', 2); forme(c, poly(x - 12, -54, x + 12, -54, x + 8, -28, x - 8, -28), '#aab4bb'); for (const s of [-1, 1]) forme(c, ov(x + s * 13, -48, 5, 7), '#8f9aa3', 2); forme(c, rr(x - 8, -74, 16, 20, 7), '#c3cbd0'); c.fillStyle = TRAIT; c.fillRect(x - 6, -66, 12, 3); for (const e of [-3, 0, 3]) c.fillRect(x + e - .6, -61, 1.4, 4); forme(c, k => { k.moveTo(x, -74); k.quadraticCurveTo(x - 3, -90, x - 12, -82); k.quadraticCurveTo(x - 6, -80, x, -74); }, x < 0 ? '#d8463f' : '#2f8f83', 2); } forme(c, rr(-1.6, -86, 3.2, 78, 1), '#8a6335', 1.6); forme(c, poly(-5, -84, 0, -94, 5, -84), '#c3cbd0', 1.8); },
  conteneur(c) { forme(c, rr(-40, -72, 80, 72, 3), '#d06a3c', 3); c.fillStyle = '#a84f2b'; for (let x = -34; x < 36; x += 9) c.fillRect(x, -66, 3.6, 58); forme(c, rr(-42, -78, 84, 11, 3), '#e08250', 3); forme(c, rr(-21, -50, 42, 22, 2), '#f7ecce', 2); c.fillStyle = TRAIT; c.font = '15px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MINUIT', 0, -38); },
  barque(c) { for (const x of [-26, 26]) forme(c, poly(x - 8, 0, x + 8, 0, x, -22), '#7d5a43', 2.4); forme(c, k => { k.moveTo(-44, -52); k.quadraticCurveTo(-36, -14, -14, -13); k.lineTo(18, -13); k.quadraticCurveTo(38, -16, 45, -58); k.quadraticCurveTo(0, -40, -44, -52); }, '#f2efe6', 3); forme(c, k => { k.moveTo(-44, -52); k.quadraticCurveTo(0, -40, 45, -58); k.lineTo(43, -47); k.quadraticCurveTo(0, -30, -42, -42); k.closePath(); }, '#2f7f9d', 2.4); forme(c, rr(-2, -92, 4, 48, 1), '#8a6335', 2); forme(c, poly(4, -90, 30, -58, 4, -52), '#e8b93c', 2.4); },
};
const cache = new Map();
export function image(t, ech = 2) {
  if (!cache.has(t)) { const e = document.createElement('canvas'); e.width = 100 * ech; e.height = 104 * ech; const c = e.getContext('2d'); c.scale(ech, ech); c.translate(50, 94); MEUBLES[t](c); cache.set(t, e); }
  return cache.get(t);
}
// Une fois les polices chargées, on refait les images qui contiennent du texte.
export function redessiner() { cache.clear(); solGraine = -1; }
export const meuble = (c, t, x, y) => c.drawImage(image(t), x - 50, y - 94, 100, 104);

function horloge(c, x, y, reste, total, t) {
  c.save(); c.translate(x, y);
  forme(c, rr(-34, -70, 68, 70, 6), '#6f3a31', 3); forme(c, rr(-18, -56, 36, 46, 6), '#2b1c1c', 2);
  const b = Math.sin(t * PI) * .35; c.save(); c.translate(0, -54); c.rotate(b); forme(c, rr(-1.2, 0, 2.4, 32, 1), '#e4b548', 0); forme(c, ov(0, 34, 7), '#e4b548', 2); c.restore();
  forme(c, poly(-40, -118, 0, -146, 40, -118), '#8f4a3c', 3); forme(c, rr(-40, -122, 80, 56, 8), '#8f4a3c', 3); forme(c, ov(0, -95, 25), '#f7ecce', 3);
  c.fillStyle = 'rgba(216,70,63,.85)'; if (total) { c.beginPath(); c.moveTo(0, -95); c.arc(0, -95, 21, -PI / 2 - (reste / total) * PI * 2, -PI / 2); c.fill(); }
  c.strokeStyle = TRAIT; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 20, -95 + Math.sin(a) * 20); c.lineTo(Math.cos(a) * 23, -95 + Math.sin(a) * 23); c.stroke(); }
  const a = -PI / 2 - (total ? reste / total : 0) * PI * 2; c.lineCap = 'round'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, -95); c.lineTo(Math.cos(a) * 18, -95 + Math.sin(a) * 18); c.moveTo(0, -95); c.lineTo(0, -108); c.stroke();
  c.restore();
}

let sol, solGraine = -1;
function faireSol(m) {
  if (solGraine === m.graine) return sol;
  sol ??= document.createElement('canvas'); sol.width = LARG; sol.height = HAUT; solGraine = m.graine;
  const c = sol.getContext('2d'), r = hasard(m.graine + 5);
const Z = m.zone;
  const zone = (s, fond, style) => {
    const X = s.x * T, Y = s.y * T, l = s.w * T, h = s.h * T; c.save(); c.beginPath(); c.rect(X, Y, l, h); c.clip(); c.fillStyle = fond; c.fillRect(X, Y, l, h);
    if (style === 'gravier') for (let i = 0; i < 700; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,230,.13)' : 'rgba(20,30,10,.16)'; c.beginPath(); c.arc(X + r() * l, Y + r() * h, 1.5 + r() * 2.5, 0, 7); c.fill(); }
    else if (style === 'herbe') { c.lineWidth = 2; for (let i = 0; i < s.w * s.h * 2.2; i++) { const x = X + r() * l, y = Y + r() * h; c.strokeStyle = r() < .5 ? 'rgba(235,255,190,.22)' : 'rgba(20,50,20,.25)'; c.beginPath(); c.moveTo(x - 3, y - 5); c.lineTo(x, y); c.lineTo(x + 3, y - 6); c.stroke(); if (r() < .07) { c.fillStyle = ['#f7ecce', '#ffd45e', '#e2707a'][Math.floor(r() * 3)]; c.beginPath(); c.arc(x + 6, y, 2.6, 0, 7); c.fill(); } } }
    else if (style === 'rayures') { c.fillStyle = 'rgba(247,236,206,.75)'; for (let x = 0; x < l; x += T * 2) c.fillRect(X + x, Y, T, h); }
    else if (style === 'marbre') for (let y = 0; y < s.h; y += 2) for (let x = 0; x < s.w; x += 2) { if ((x + y) % 4) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(X + x * T, Y + y * T, T * 2, T * 2); } c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X + (x + r()) * T, Y + y * T); c.quadraticCurveTo(X + (x + r() * 2) * T, Y + (y + 1) * T, X + (x + 1 + r()) * T, Y + (y + 2) * T); c.stroke(); }
    else if (style === 'dalles') for (let y = 0; y < s.h; y++) for (let x = -1; x < s.w; x += 2) { c.fillStyle = `rgba(${r() < .5 ? '255,250,235' : '20,20,30'},${.03 + r() * .1})`; c.beginPath(); c.roundRect(X + (x + (y % 2)) * T + 2, Y + y * T + 2, T * 2 - 4, T - 4, 6); c.fill(); }
    else if (style === 'damier') { c.fillStyle = Z.sol[1]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if ((x + y) % 2) c.fillRect(X + x * T, Y + y * T, T, T); }
    else for (let y = 0; y < s.h * 2; y++) { const pas = style === 'planches' ? T : T / 2; if (y * pas > h) break; c.fillStyle = `rgba(${r() < .5 ? '255,230,200' : '30,10,10'},${r() * .1})`; c.fillRect(X, Y + y * pas, l, pas); c.fillStyle = 'rgba(30,12,12,.3)'; c.fillRect(X, Y + y * pas, l, style === 'planches' ? 2.5 : 1.5); for (let x = r() * 90; x < l; x += 90 + r() * 60) { c.fillRect(X + x, Y + y * pas, 1.5, pas); if (style === 'planches') { c.beginPath(); c.arc(X + x + 7, Y + (y + .5) * pas, 2, 0, 7); c.fill(); } } }
    if (s.nom) { const cx = X + l / 2, cy = Y + h / 2; if (style !== 'herbe' && style !== 'rayures') { c.fillStyle = 'rgba(247,236,206,.13)'; c.beginPath(); c.ellipse(cx, cy, 130, 78, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(247,236,206,.22)'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 116, 66, 0, 0, 7); c.stroke(); }
      c.fillStyle = 'rgba(247,236,206,.55)'; if (style === 'rayures') c.fillStyle = 'rgba(90,30,30,.6)'; c.font = '26px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.nom, cx, cy); }
    c.restore();
  };
  zone({ x: 0, y: 0, w: W, h: H }, Z.sol[0], Z.centre.style || 'damier');
  for (const s of Z.salles) zone(s, s.sol, s.style);
  if (Z.centre.style === 'dalles') zone(Z.centre, Z.sol[0], 'dalles');
  if (Z.fete) { c.fillStyle = 'rgba(222,196,150,.8)'; c.beginPath(); c.ellipse(18 * T, 12.6 * T, 210, 120, 0, 0, 7); c.fill(); }
  for (const e of Z.eau || []) for (let x = e.x; x < e.x + e.w; x++) {
    const X = x * T, Y = e.y * T, h = e.h * T;
    if (e.ponts.includes(x)) { c.fillStyle = '#8a5f42'; c.fillRect(X, Y - 6, T, h + 12); c.fillStyle = 'rgba(30,14,10,.4)'; for (let y = 0; y < h + 12; y += 12) c.fillRect(X, Y - 6 + y, T, 2); c.fillStyle = '#5c3c2b'; if (!e.ponts.includes(x - 1)) c.fillRect(X, Y - 6, 5, h + 12); if (!e.ponts.includes(x + 1)) c.fillRect(X + T - 5, Y - 6, 5, h + 12); }
    else { c.fillStyle = '#2f7f9d'; c.fillRect(X, Y, T + 1, h); c.fillStyle = '#1c566f'; c.fillRect(X, Y, T + 1, 12); c.fillStyle = '#d9d2c2'; c.fillRect(X, Y - 5, T + 1, 6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(X, Y + h - 3, T + 1, 3); }
  }
  return sol;
}

const ombre = document.createElement('canvas');
function trace(m, j, chasse, k = 1) {
  const p = [], tour = (de, a, n, max) => { for (let i = 0; i <= n; i++) { const an = de + (a - de) * i / n, d = Math.min(max, rayon(m, j.x, j.y, an, max) + 20); p.push(j.x + Math.cos(an) * d, j.y + Math.sin(an) * d); } };
  if (chasse) { tour(j.dir - VUE.demi, j.dir + VUE.demi, Math.round(90 * k), VUE.cone); tour(j.dir + VUE.demi, j.dir + PI * 2 - VUE.demi, Math.round(60 * k), VUE.pres); }
  else tour(0, PI * 2, Math.round(220 * k), VUE.proie);
  return p;
}
const suivre = (c, p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };

// Dessine une image de la partie. s contient la vue, la caméra et les effets en cours.
export function scene(c, L, Ht, dpr, s) {
  const { m, cam, zoom, t, oeil, oeilChasse, gens, traces, effets, tout } = s;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0c2224'; c.fillRect(0, 0, L, Ht);
  const ox = L / 2 - cam.x * zoom, oy = Ht / 2 - cam.y * zoom, z = dpr * zoom;
  c.setTransform(z, 0, 0, z, ox * dpr, oy * dpr);
  const x0 = -ox / zoom, y0 = -oy / zoom, x1 = x0 + L / zoom, y1 = y0 + Ht / zoom;
  c.drawImage(faireSol(m), 0, 0);
  for (const p of traces) { c.save(); c.globalAlpha = p.a; c.translate(p.x, p.y); c.rotate(p.dir); c.fillStyle = '#ffd45e'; for (const [x, y] of [[0, p.c ? 5 : -5]]) { c.beginPath(); c.ellipse(x, y, 6, 3.6, 0, 0, 7); c.fill(); } c.restore(); }

  // Reflets sur l'eau.
  if (m.zone.eau) { c.strokeStyle = 'rgba(220,245,250,.45)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (const e of m.zone.eau) for (let x = e.x; x < e.x + e.w; x++) if (!e.ponts.includes(x) && x * T > x0 - T && x * T < x1) for (let k = 0; k < 2; k++) { const d = Math.sin(t * 1.4 + x * 1.7 + k * 2) * 7, X = (x + .5) * T + d, Y = (e.y + .7 + k * .75) * T; c.beginPath(); c.moveTo(X - 9, Y); c.quadraticCurveTo(X, Y - 4, X + 9, Y); c.stroke(); } }
  const file = [], Mu = m.zone.mur;
  for (let y = Math.max(0, Math.floor(y0 / T)); y < Math.min(H, y1 / T + 1); y++) for (let x = Math.max(0, Math.floor(x0 / T)); x < Math.min(W, x1 / T); x++) if (m.mur[y * W + x]) file.push([(y + 1) * T - 1, 0, x, y]);
  for (const o of m.objets) if (o.x > x0 - 60 && o.x < x1 + 60 && o.y > y0 - 30 && o.y < y1 + 130) file.push([o.haut ? o.y - 2 : o.y + 8, 1, o]);
  for (const g of gens) file.push([g.y + 6, 2, g]);
  file.sort((a, b) => a[0] - b[0]);
  for (const [, type, a, b] of file) {
    if (type === 0) {
      const X = a * T, Y = b * T, bas = b + 1 < H && !m.mur[(b + 1) * W + a];
      if (bas) { c.fillStyle = Mu[0]; c.fillRect(X, Y + T - 26, T + .5, 26); c.fillStyle = Mu[1]; c.fillRect(X, Y + T - 8, T + .5, 8); c.fillStyle = 'rgba(80,50,40,.22)'; c.fillRect(X + 9, Y + T - 26, 5, 18); c.fillRect(X + 29, Y + T - 26, 5, 18); }
      if (bas && m.zone.fete) { c.fillStyle = Mu[1]; c.fillRect(X + (a % 2) * T / 2, Y + T - 26, T / 2, 18); }
      c.fillStyle = Mu[2]; c.fillRect(X, Y - 14, T + .5, T - 12 + (bas ? 0 : 26)); c.fillStyle = 'rgba(255,220,190,.1)'; c.fillRect(X, Y - 14, T + .5, 3);
      if (m.zone.fete && bas) { c.fillStyle = ['#ffd45e', '#ff8f7a', '#8fe6d2'][(a + Math.floor(t * 2)) % 3]; c.beginPath(); c.arc(X + T / 2, Y + T - 26, 4.5, 0, 7); c.fill(); }
    } else if (type === 1) {
      // Un grand meuble devient transparent quand il cache mon personnage.
      const cache = a.haut && oeil && Math.abs(oeil.x - a.x) < 50 && oeil.y < a.y && oeil.y > a.y - 95; c.globalAlpha = cache ? .45 : 1;
      c.fillStyle = 'rgba(20,8,12,.28)'; c.beginPath(); c.ellipse(a.x, a.y + (a.haut ? -1 : 10), a.haut ? 42 : 17, a.haut ? 7 : 7, 0, 0, 7); c.fill();
      if (a.t === 'horloge') horloge(c, a.x, a.y, s.reste, s.total, t); else meuble(c, a.t, a.x + (a.secoue ? Math.sin(t * 60) * 3 * a.secoue : 0), a.haut ? a.y : a.y + 10);
      c.globalAlpha = 1;
    } else {
      c.save(); c.globalAlpha = a.alpha; c.fillStyle = 'rgba(20,8,12,.32)'; c.beginPath(); c.ellipse(a.x, a.y + 10, 16, 6, 0, 0, 7); c.fill();
      if (a.objet >= 0) { meuble(c, OBJETS[a.objet], a.x + (a.mv ? Math.sin(t * 22) * 1.6 : 0), a.y + 10); if (a.moi) { c.fillStyle = '#f7ecce'; c.strokeStyle = TRAIT; c.lineWidth = 2; c.beginPath(); c.moveTo(a.x - 7, a.y - 62); c.lineTo(a.x + 7, a.y - 62); c.lineTo(a.x, a.y - 53); c.closePath(); c.fill(); c.stroke(); } }
      else { c.translate(a.x, a.y + 10); perso(c, a.perso, { dir: a.dir, pas: a.pas, mv: a.mv, lampe: a.lampe, t, peur: a.peur, fige: a.fige }); }
      c.restore();
    }
  }

  // La nuit, percée par ce que voit le joueur.
  if (!tout && oeil) {
    const q = .5, lw = Math.ceil(L * q), lh = Math.ceil(Ht * q); if (ombre.width !== lw || ombre.height !== lh) { ombre.width = lw; ombre.height = lh; }
    const o = ombre.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, lw, lh); o.fillStyle = m.zone.nuit; o.fillRect(0, 0, lw, lh);
    o.setTransform(zoom * q, 0, 0, zoom * q, ox * q, oy * q); o.globalCompositeOperation = 'destination-out';
    const max = oeilChasse ? VUE.cone : VUE.proie, gr = o.createRadialGradient(oeil.x, oeil.y, 10, oeil.x, oeil.y, max); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.72, 'rgba(0,0,0,.93)'); gr.addColorStop(1, 'rgba(0,0,0,.45)');
    suivre(o, trace(m, oeil, oeilChasse)); o.fillStyle = gr; o.fill();
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(ombre, 0, 0, L * dpr, Ht * dpr); c.setTransform(z, 0, 0, z, ox * dpr, oy * dpr);
  }
  // Les lampes des chasseurs se voient de loin : la proie a le temps de frémir.
  for (const l of s.lampes) { const g = c.createRadialGradient(l.x, l.y, 5, l.x, l.y, VUE.cone); g.addColorStop(0, `rgba(255,206,110,${l.a})`); g.addColorStop(1, 'rgba(255,206,110,0)'); c.globalCompositeOperation = 'lighter'; suivre(c, trace(m, l, true, .5)); c.fillStyle = g; c.fill(); c.globalCompositeOperation = 'source-over'; }

  for (const g of s.silhouettes) { c.save(); c.globalAlpha = .6 + Math.sin(t * 9) * .25; c.strokeStyle = '#ffd45e'; c.fillStyle = 'rgba(255,212,94,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(g.x, g.y - 14, 15, 26, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
  for (const e of effets) {
    const k = e.age / e.duree, a = 1 - k; c.save(); c.translate(e.x, e.y); c.globalAlpha = a;
    if (e.type === 'pas') { c.strokeStyle = '#f7ecce'; c.lineWidth = 2.5; for (const d of [0, .35]) { c.beginPath(); c.arc(0, 0, 6 + (k + d) * 20, 0, 7); c.stroke(); } }
    else if (e.type === 'pouf') { c.fillStyle = '#f7ecce'; for (let i = 0; i < 9; i++) { const an = i * .7 + e.x; c.beginPath(); c.arc(Math.cos(an) * (8 + 34 * k), -16 + Math.sin(an) * (6 + 26 * k), 10 * a + 1, 0, 7); c.fill(); } }
    else if (e.type === 'attrape') { c.fillStyle = '#ffd45e'; c.strokeStyle = TRAIT; for (let i = 0; i < 8; i++) { const an = i * PI / 4 + k; etoile(c, Math.cos(an) * 58 * k, -20 + Math.sin(an) * 50 * k, 9 * a + 2); } }
    else if (e.type === 'coup') { c.translate(0, -12); c.rotate(e.a); c.strokeStyle = '#fff6da'; c.lineWidth = 7 * a + 1; c.beginPath(); c.arc(0, 0, 42, -1 + k * .7, .4 + k * .7); c.stroke(); }
    else if (e.type === 'echo') { c.strokeStyle = '#9fe07a'; c.lineWidth = 4; for (const d of [0, .3, .6]) { c.beginPath(); c.arc(0, 0, ((k * 2 + d) % 1) * 46 + 4, 0, 7); c.stroke(); } }
    else if (e.type === 'sonar') { c.strokeStyle = '#9fe07a'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, k * 460, 0, 7); c.stroke(); }
    else if (e.type === 'mot') { c.font = '24px Ranchers, Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = TRAIT; c.fillStyle = '#ffe08a'; c.lineJoin = 'round'; c.strokeText(e.a, 0, -62 - k * 22); c.fillText(e.a, 0, -62 - k * 22); }
    c.restore();
  }
  for (const g of gens) if (g.nom) { c.font = '600 13px Cabin, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,14,16,.85)'; c.fillStyle = g.couleur; c.strokeText(g.nom, g.x, g.y - 58); c.fillText(g.nom, g.x, g.y - 58); }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// L'affiche du menu : la vitrine de la brocante, la nuit.
export function affiche(c, L, Ht, dpr, t, choisi) {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#123f41'; c.fillRect(0, 0, L, Ht);
  const paysage = L > Ht * 1.05, sol = paysage ? Ht * .86 : Ht * .56, k = paysage ? Math.min(Ht / 520, L / 900) : Math.min(L / 430, Ht / 860), cx = paysage ? L * .68 : L / 2;
  c.fillStyle = '#0d3235'; for (let x = -((cx) % (52 * k)); x < L; x += 52 * k) c.fillRect(x, 0, 26 * k, sol);
  c.fillStyle = '#7d4b3b'; c.fillRect(0, sol, L, Ht - sol); c.fillStyle = 'rgba(29,16,18,.35)'; for (let y = sol; y < Ht; y += 30 * k) c.fillRect(0, y, L, 2);
  c.fillStyle = '#5a332d'; c.fillRect(0, sol - 9 * k, L, 11 * k);
  // Le halo d'une lampe qui balaie la pièce.
  const a = -PI / 2 + Math.sin(t * .5) * .5; c.save(); c.translate(cx, sol + 40 * k); const g = c.createRadialGradient(0, 0, 10, 0, 0, 620 * k); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 620 * k, a - .42, a + .42); c.fill(); c.restore();
  c.save(); c.translate(cx, sol); c.scale(k, k);
  const ob = (n, x, y, e) => { c.save(); c.translate(x, y); c.scale(e, e); c.drawImage(image(n), -50, -94, 100, 104); c.restore(); };
  ob('biblio', -190, 4, 1.7); ob('armoire', 186, 4, 1.8);
  c.save(); c.scale(1.75, 1.75); horloge(c, 0, 2, 6 - (t % 6), 12, t); c.restore();
  ob('lampe', -98, 14, 1.5); ob('gramophone', 104, 16, 1.4); ob('ours', -246, 20, 1.3); ob('parapluies', 250, 20, 1.4);
  const place = [[-138, 60, 1.75], [-48, 74, 1.9], [48, 74, 1.9], [140, 60, 1.75]];
  place.forEach(([x, y, e], i) => { c.save(); c.translate(x, y); c.fillStyle = 'rgba(20,8,12,.35)'; c.beginPath(); c.ellipse(0, 0, 26 * e, 7 * e, 0, 0, 7); c.fill(); if (i === choisi) c.translate(0, -Math.abs(Math.sin(t * 5)) * 9); c.scale(e, e); perso(c, i, { dir: i < 2 ? .6 : PI - .6, t: t + i, lampe: i === choisi }); c.restore(); });
  c.restore();
}
