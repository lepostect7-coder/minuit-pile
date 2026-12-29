// La zone « Le cahier » : tout est gribouillé au stylo, vu du dessus. Les traits tremblent comme dans un vieux dessin animé.
import { T, W, H, OBJETS, VUE, rayon } from './monde.js';
const PI = Math.PI, BLEU = '#2b4fa8', GRIS = '#3b3f4a';
const h = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) - .5; };
let g = 0; // Le « moment » du tremblement : quatre dessins qui alternent.

function ligne(c, x1, y1, x2, y2, k, a = 1.6) { const s = k * 7 + g * 31; c.beginPath(); c.moveTo(x1 + h(s) * a, y1 + h(s + 1) * a); c.quadraticCurveTo((x1 + x2) / 2 + h(s + 2) * a * 2, (y1 + y2) / 2 + h(s + 3) * a * 2, x2 + h(s + 4) * a, y2 + h(s + 5) * a); c.stroke(); }
function rond(c, x, y, a, b, k, plein) { const s = k * 13 + g * 31; c.beginPath(); for (let i = 0; i <= 12; i++) { const w = i / 11 * PI * 2 + k, r = 1 + h(s + i % 11) * .14; c.lineTo(x + Math.cos(w) * a * r, y + Math.sin(w) * b * r); } if (plein) { c.fillStyle = plein; c.fill(); } c.stroke(); }
// Coloriage au crayon : des zigzags qui débordent un peu.
function crayon(c, x, y, a, b, k, coul) { c.save(); c.strokeStyle = coul; c.lineWidth = 2.6; c.globalAlpha *= .75; c.beginPath(); const n = Math.max(4, Math.round(b / 2)); for (let i = 0; i <= n; i++) { const v = -1 + 2 * i / n, l = Math.sqrt(Math.max(0, 1 - v * v)) * a * (1.02 + h(k + i + g * 9) * .2), Y = y + v * b; c.lineTo(x + (i % 2 ? l : -l), Y + (i % 2 ? -2 : 2)); } c.stroke(); c.restore(); }
function boite(c, x, y, l, t, k, coul) { c.fillStyle = '#fbf8ee'; c.fillRect(x, y, l, t); if (coul) { c.save(); c.beginPath(); c.rect(x, y, l, t); c.clip(); c.strokeStyle = coul; c.globalAlpha *= .7; c.lineWidth = 2.4; for (let i = -t; i < l; i += 5) ligne(c, x + i, y + t, x + i + t, y, k + i); c.restore(); } ligne(c, x, y, x + l, y, k); ligne(c, x + l, y, x + l, y + t, k + 1); ligne(c, x + l, y + t, x, y + t, k + 2); ligne(c, x, y + t, x, y, k + 3); }

const DESSINS = {
  chaise(c, k) { boite(c, -10, -34, 20, 17, k, '#c2673f'); boite(c, -12, -17, 24, 7, k + 4, '#e3a14f'); for (const x of [-10, 10]) ligne(c, x, -10, x, 6, k + x); },
  plante(c, k) { c.strokeStyle = '#3b8050'; for (let i = -3; i <= 3; i++) { ligne(c, 0, -12, i * 6, -34 + Math.abs(i) * 4, k + i); ligne(c, 0, -12, i * 5 + 3, -30 + Math.abs(i) * 4, k + i + 9); } c.strokeStyle = GRIS; boite(c, -10, -12, 20, 17, k, '#cf6a45'); },
  caisse(c, k) { boite(c, -15, -24, 30, 29, k, '#c0935a'); ligne(c, -15, -24, 15, 5, k + 6); ligne(c, 15, -24, -15, 5, k + 7); },
  tonneau(c, k) { crayon(c, 0, -14, 13, 18, k, '#a9693c'); rond(c, 0, -14, 14, 19, k); ligne(c, -13, -20, 13, -20, k + 3); ligne(c, -13, -8, 13, -8, k + 4); },
  vase(c, k) { crayon(c, 0, -10, 12, 13, k, '#5aa7b5'); rond(c, 0, -10, 13, 14, k); boite(c, -5, -34, 10, 11, k + 5, '#5aa7b5'); },
  ballons(c, k) { for (const [x, y, q] of [[-11, -40, '#e8b93c'], [11, -41, '#2f8f83'], [0, -52, '#d8463f']]) { ligne(c, 0, 0, x, y + 10, k + x); crayon(c, x, y, 9, 11, k + y, q); rond(c, x, y, 9.5, 11.5, k + y); } boite(c, -7, -5, 14, 10, k); },
  armoire(c, k) { boite(c, -37, -62, 74, 62, k, '#a05d42'); ligne(c, 0, -62, 0, 0, k + 5); rond(c, -5, -30, 2, 2, k + 6); rond(c, 5, -30, 2, 2, k + 7); },
  biblio(c, k) { boite(c, -37, -62, 74, 62, k); for (const y of [-41, -20]) ligne(c, -37, y, 37, y, k + y); const q = ['#d8463f', '#e8b93c', '#2f8f83', '#5e7f86', '#c2673f']; for (let e = 0; e < 3; e++) for (let i = 0; i < 9; i++) { c.save(); c.strokeStyle = q[(i + e * 2) % 5]; c.lineWidth = 5; ligne(c, -31 + i * 7.6, -3 - e * 21, -31 + i * 7.6 + (i === 8 ? 5 : 0), -16 - e * 21, k + i + e * 20, 1); c.restore(); } },
  horloge(c, k, s) { boite(c, -26, -66, 52, 66, k, '#8f4a3c'); crayon(c, 0, -90, 33, 33, k, '#8f4a3c'); rond(c, 0, -90, 27, 27, k + 5, '#fff'); for (let i = 0; i < 12; i++) { const a = i * PI / 6; ligne(c, Math.cos(a) * 20, -90 + Math.sin(a) * 20, Math.cos(a) * 24, -90 + Math.sin(a) * 24, k + i, .8); } const a = -PI / 2 - (s.total ? s.reste / s.total : 0) * PI * 2; c.lineWidth = 3.4; ligne(c, 0, -90, 0, -103, k + 40, .8); c.strokeStyle = '#d8463f'; ligne(c, 0, -90, Math.cos(a) * 19, -90 + Math.sin(a) * 19, k + 41, .8); },
  boite(c, k) { boite(c, -12, -20, 24, 21, k, '#d8463f'); c.strokeStyle = '#c99a00'; c.lineWidth = 3; ligne(c, 0, -20, 0, 1, k + 9); ligne(c, -12, -10, 12, -10, k + 10); rond(c, -5, -24, 5, 4, k + 11); rond(c, 5, -24, 5, 4, k + 12); },
  portail(c, k) { boite(c, -19, -62, 38, 64, k, '#e4b548'); c.fillStyle = '#8fe6d2'; c.fillRect(-13, -56, 26, 52); rond(c, 0, -30, 8 + g * 2, 14 + g * 3, k + 5); },
  colle(c, k) { crayon(c, 0, 0, 34, 14, k, '#8fd65a'); rond(c, 0, 0, 36, 15, k + 1); },
  tapette(c, k) { boite(c, -10, -10, 20, 16, k, '#c0935a'); rond(c, 0, -2, 5, 4, k + 5, '#ffd45e'); ligne(c, -10, -6, 10, -6, k + 6); },
  banane(c, k) { c.lineWidth = 4; c.strokeStyle = '#d9ab00'; for (const [x, y] of [[-12, 4], [12, 4], [-6, -8], [7, -8]]) ligne(c, 0, -3, x, y, k + x); },
  reveil(c, k) { crayon(c, 0, -10, 10, 10, k, '#e2503f'); rond(c, 0, -10, 10, 10, k); ligne(c, 0, -10, 0, -16, k + 3); ligne(c, 0, -10, 5, -10, k + 4); rond(c, -7, -21, 4, 3, k + 5); rond(c, 7, -21, 4, 3, k + 6); },
};
const dessin = (c, t, k, s) => { c.strokeStyle = GRIS; c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; (DESSINS[t] || DESSINS.caisse)(c, k, s); };

// Des bonshommes d'enfant, reconnaissables à leurs oreilles.
const COUL = ['#e0a800', '#54495f', '#2f8f83', '#6d9a3b', '#4f7fa8', '#2f3d52', '#dd7434', '#7fae5c', '#8a5cb8', '#4fa08f', '#a58a6b', '#d9b48a', '#7a5238', '#4a3f63', '#ffd95e', '#c9d4f2', '#6b4a35', '#f4a9c0', '#9aa3b0', '#cfc7b8', '#8d8a94', '#5a5662', '#ff9a3c', '#4f8f5a', '#6f8fb0', '#d9503a'];
function bonhomme(c, p, t) {
  const n = p.perso, k = n * 50, w = Math.sin(p.pas) * p.mv, gch = Math.cos(p.dir) < -.1 ? -1 : 1; c.strokeStyle = GRIS; c.lineWidth = 2.4; c.lineCap = 'round'; c.save(); if (p.envol !== undefined) { c.translate(0, -p.envol * 130); c.rotate(p.envol * 12); c.scale(1 - p.envol * .8, 1 - p.envol * .8); } c.scale(gch * (p.eff === 'rikiki' ? .5 : 1.15), p.eff === 'rikiki' ? .5 : 1.15); if (p.fige) c.rotate(Math.sin(t * 14) * .12); if (p.eff === 'glissade' || p.eff === 'glisse') { c.translate(0, -6); c.rotate(1.3); }
  if (p.eff === 'carapace') { crayon(c, 0, -10, 16, 12, k, '#8a5f3c'); rond(c, 0, -10, 17, 13, k); rond(c, 0, -10, 7, 5, k + 1); c.restore(); return; }
  ligne(c, 0, -12, -5 + w * 8, 4, k); ligne(c, 0, -12, 5 - w * 8, 4, k + 1); crayon(c, 0, -17, 7, 9, k, COUL[n]); rond(c, 0, -17, 7, 9, k + 2); const bras = p.peur ? -15 : 5; ligne(c, -6, -20, -14, -20 + bras + w * 4, k + 3); if (p.lampe) { ligne(c, 6, -20, 15, -19, k + 4); rond(c, 18, -16, 4, 5, k + 5, '#ffe08a'); } else ligne(c, 6, -20, 14, -20 + bras - w * 4, k + 4);
  const o = (x, y, a, b) => rond(c, x, y, a, b, k + x, '#fbf8ee'), pointe = s => { ligne(c, s * 4, -46, s * 11, -55, k + s); ligne(c, s * 11, -55, s * 12, -41, k + s + 5); };
  if (n === 0) { o(-9, -46, 4, 4); o(9, -46, 4, 4); } if (n === 9) { o(-6, -56, 4, 13); o(6, -56, 4, 13); } if (n === 8) o(0, -48, 11, 10); if (n === 12) { o(-9, -46, 4, 4); o(9, -46, 4, 4); } if (n === 11) { ligne(c, -5, -46, -10, -56, k); ligne(c, 5, -46, 10, -56, k); } if (n === 4) { o(-12, -46, 7, 7); o(12, -46, 7, 7); } if (n === 1 || n === 6 || n === 2) { pointe(-1); pointe(1); }
  rond(c, 0, -37, 12.5, 11, k + 6, '#fbf8ee'); crayon(c, 0, -37, 11, 10, k + 7, COUL[n]); c.fillStyle = '#fff'; for (const s of [-1, 1]) { rond(c, 2 + s * 4.6, n === 3 ? -45 : -39, 3.6, 3.8, k + 8 + s, '#fff'); c.fillStyle = GRIS; c.beginPath(); c.arc(3 + s * 4.6, n === 3 ? -45 : -39, 1.5, 0, 7); c.fill(); }
  if (p.bulle) { c.strokeStyle = '#3f9ab8'; rond(c, 0, -26, 30, 32, k + 30); }
  if (n === 3) { ligne(c, -9, -51, 9, -51, k + 12); boite(c, -5, -61, 10, 9, k + 13, '#3a2c35'); } if (n === 5) { c.strokeStyle = '#e08a00'; ligne(c, 10, -36, 18, -33, k + 14); ligne(c, 18, -33, 10, -31, k + 15); } else ligne(c, 0, -31, 7, p.peur ? -29 : -32, k + 16, 2); if (n === 7) { rond(c, -2, -50, 5, 4, k + 17); rond(c, -2.6, -39, 5, 5, k + 18); rond(c, 6.6, -39, 5, 5, k + 19); }
  c.restore();
}

const nuit = document.createElement('canvas');
let bords = null, bordsDe = null;
function chercherBords(m) { if (bordsDe === m) return bords; bordsDe = m; bords = []; const mur = (x, y) => x < 0 || y < 0 || x >= W || y >= H || m.mur[y * W + x]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.mur[y * W + x]) { if (!mur(x, y - 1)) bords.push([x, y, x + 1, y]); if (!mur(x, y + 1)) bords.push([x, y + 1, x + 1, y + 1]); if (!mur(x - 1, y)) bords.push([x, y, x, y + 1]); if (!mur(x + 1, y)) bords.push([x + 1, y, x + 1, y + 1]); } return bords; }

export function dessinerCahier(c, L, Ht, dpr, s, dessus) {
  const { m, t, cible, gens, oeil, chasse } = s; g = Math.floor(t * 6) % 4; if (s.choc > 0) { cible.x += Math.sin(t * 71) * s.choc * 3; } const zoom = s.entier ? Math.min(L * (L > Ht ? .5 : 1) / (W * T + 80), Ht * .42 / (H * T + 80)) * (L > Ht ? 1.5 : 1) : Math.max(Math.min(L, Ht) / 500, Math.max(L, Ht) / 940), ox = L * (s.entier && L > Ht ? .75 : .5) - cible.x * zoom, oy = Ht * (s.entier ? L > Ht ? .45 : .3 : .5) - (cible.y - 14) * zoom, z = dpr * zoom;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#e4dfcf'; c.fillRect(0, 0, L * dpr, Ht * dpr); c.setTransform(z, 0, 0, z, ox * dpr, oy * dpr);
  const x0 = -ox / zoom, y0 = -oy / zoom, x1 = x0 + L / zoom, y1 = y0 + Ht / zoom, vu = (x, y, d = 80) => x > x0 - d && x < x1 + d && y > y0 - d && y < y1 + d;
  c.fillStyle = '#fbf8ee'; c.fillRect(-60, -60, W * T + 120, H * T + 120); c.lineWidth = 1; c.strokeStyle = 'rgba(90,140,200,.28)'; c.beginPath(); for (let x = Math.max(-60, Math.floor(x0 / 20) * 20); x < Math.min(x1, W * T + 60); x += 20) { c.moveTo(x, Math.max(-60, y0)); c.lineTo(x, Math.min(y1, H * T + 60)); } for (let y = Math.max(-60, Math.floor(y0 / 20) * 20); y < Math.min(y1, H * T + 60); y += 20) { c.moveTo(Math.max(-60, x0), y); c.lineTo(Math.min(x1, W * T + 60), y); } c.stroke(); c.strokeStyle = 'rgba(216,70,63,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(3 * T, -60); c.lineTo(3 * T, H * T + 60); c.stroke();
  c.textAlign = 'center'; c.fillStyle = 'rgba(43,79,168,.5)'; c.font = '34px Ranchers, Impact, sans-serif'; for (const q of m.zone.salles) { c.save(); c.translate((q.x + q.w / 2) * T, (q.y + q.h / 2) * T); c.rotate(-.05); c.fillText(q.nom, 0, 0); c.lineWidth = 2; c.strokeStyle = 'rgba(216,70,63,.6)'; ligne(c, -70, 10, 70, 10, q.x); c.restore(); }
  // Murs : hachures, puis deux coups de stylo sur les bords.
  c.lineCap = 'round'; c.strokeStyle = 'rgba(43,79,168,.5)'; c.lineWidth = 1.7; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m.mur[y * W + x] && vu(x * T, y * T)) for (let i = 0; i < 4; i++) { const a = i * T / 4; ligne(c, x * T + a, (y + 1) * T, x * T + T, y * T + a, x + y * 40 + i, 1); if (i) ligne(c, x * T, y * T + T - a, x * T + T - a, y * T, x + y * 40 + i + 7, 1); }
  c.strokeStyle = BLEU; c.lineWidth = 2.8; for (const [a, b, d, e] of chercherBords(m)) if (vu(a * T, b * T)) { ligne(c, a * T, b * T, d * T, e * T, a * 3 + b * 77, 3); }
  const file = m.objets.filter(o => vu(o.x, o.y, 100)).map(o => [o.y, 0, o]).concat(gens.filter(p => p.net || p.garde || p.objet >= 0).map(p => [p.y + 6, 1, p]), s.choses.map(q => [q.y + 2, 2, q])).sort((a, b) => a[0] - b[0]);
  for (const [, quoi, o] of file) {
    c.save(); c.translate(o.x, o.y);
    if (quoi === 0) { if (o.secoue) c.rotate(Math.sin(t * 50) * .14 * o.secoue); if (o.haut && oeil && Math.abs(oeil.x - o.x) < 48 && oeil.y < o.y && oeil.y > o.y - 90) c.globalAlpha = .4; dessin(c, o.t, Math.round(o.x + o.y) % 97, s); }
    else if (quoi === 1) { c.globalAlpha = p1(o); if (o.objet >= 0) { dessin(c, OBJETS[o.objet], 11, s); if (o.moi) { c.fillStyle = '#d8463f'; c.font = '20px Ranchers, Impact, sans-serif'; c.fillText('moi', 0, -62); } } else bonhomme(c, o, t); }
    else if (o.t === 'eclat') { c.translate(0, Math.sin(t * 3) * 3 - 6); c.rotate(Math.sin(t) * .3); c.fillStyle = '#b660ff'; c.strokeStyle = '#3a1070'; c.lineWidth = 2; c.beginPath(); for (const [a, b] of [[-2, -17], [7, -10], [10, 2], [5, 14], [-3, 17], [-9, 8], [-8, -7]]) c.lineTo(a, b); c.closePath(); c.fill(); c.stroke(); }
    else if (o.t !== 'fumee') { if (o.t === 'boite') c.translate(0, Math.sin(t * 3 + o.id) * 3); if (o.t === 'reveil' && o.r < 4.5) c.rotate(Math.sin(t * 60) * .2); dessin(c, o.t, o.id * 5, s); }
    c.restore();
  }
  for (const q of s.choses) if (q.t === 'fumee') { const k = Math.min(1, (7 - q.r) * 3, q.r); c.strokeStyle = GRIS; c.lineWidth = 2.6; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = i ? 26 + (i * 37 % 58) : 0; rond(c, q.x + Math.cos(a) * r * k, q.y + Math.sin(a) * r * k, 32 * k + .1, 30 * k + .1, q.id + i, '#efece2'); } }
  // Ce qu'on ne voit pas est noirci au crayon gris.
  if (!s.tout && oeil) {
    const q = .5, l = Math.ceil(L * q), b = Math.ceil(Ht * q); if (nuit.width !== l || nuit.height !== b) { nuit.width = l; nuit.height = b; } const o = nuit.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, l, b); o.fillStyle = 'rgba(70,74,88,.66)'; o.fillRect(0, 0, l, b); o.strokeStyle = 'rgba(40,43,56,.5)'; o.lineWidth = 1.5; o.beginPath(); for (let i = -b; i < l; i += 7) { o.moveTo(i + h(i + g) * 3, b); o.lineTo(i + b, 0); } o.stroke();
    o.setTransform(zoom * q, 0, 0, zoom * q, ox * q, oy * q); o.globalCompositeOperation = 'destination-out'; o.beginPath(); const tour = (a, e, n, max) => { for (let i = 0; i <= n; i++) { const w = a + (e - a) * i / n, d = Math.min(max, rayon(m, oeil.x, oeil.y, w, max) + 20) + h(i + g * 50) * 5; o.lineTo(oeil.x + Math.cos(w) * d, oeil.y + Math.sin(w) * d); } }; if (chasse) { tour(oeil.dir - VUE.demi, oeil.dir + VUE.demi, 70, VUE.cone); tour(oeil.dir + VUE.demi, oeil.dir + PI * 2 - VUE.demi, 50, VUE.pres); } else tour(0, PI * 2, 170, VUE.proie); o.closePath(); o.fill();
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(nuit, 0, 0, L * dpr, Ht * dpr); c.setTransform(z, 0, 0, z, ox * dpr, oy * dpr);
  }
  // L'encre se voit partout, même dans le noir : fuir, c'est dessiner la piste.
  const der = {}; c.lineCap = 'round'; for (const p of s.encre) { const a = der[p.id], v = 1 - p.age / 14; c.globalAlpha = v; c.strokeStyle = '#16287a'; if (a && Math.hypot(a.x - p.x, a.y - p.y) < 46) { c.lineWidth = 3 + v * 2.5; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + p.x) / 2 + h(p.x) * 9, (a.y + p.y) / 2 + h(p.y) * 9, p.x, p.y); c.stroke(); } else { c.fillStyle = '#16287a'; c.beginPath(); c.arc(p.x, p.y, 5, 0, 7); c.fill(); } der[p.id] = p; } c.globalAlpha = 1;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const pose = (x, ht, y, f) => { c.save(); c.translate(x * zoom + ox, (y - ht * .8) * zoom + oy); c.scale(zoom, zoom); f(zoom); c.restore(); };
  dessus(c, s, pose, (x, ht, y) => [x * zoom + ox, (y - ht * .8) * zoom + oy], () => true);
}
const p1 = p => p.alpha < 1 ? .3 : 1;
