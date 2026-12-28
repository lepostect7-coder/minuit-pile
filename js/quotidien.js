// Ce qui revient chaque jour : les flammes (une par jour où l'on vient) et les six cadeaux.
// Les flammes. n : la série. b : les boucliers. j : le dernier jour où le feu a été allumé. max : la meilleure série.
export const BOUCLIERS_MAX = 2, SERIE_BOUCLIER = 10;
export const feuVide = () => ({ n: 0, b: 0, j: -1, max: 0 });
// Ce qui s'est passé depuis la dernière fois. Chaque jour raté coûte un bouclier. Plus de bouclier : toutes les flammes s'éteignent.
export function etatFeu(f, jour) {
  if (f.j < 0) return { n: 0, b: f.b, rates: 0, uses: 0, perdu: 0, fait: false }; if (jour <= f.j) return { n: f.n, b: f.b, rates: 0, uses: 0, perdu: 0, fait: true };
  const rates = jour - f.j - 1, uses = Math.min(rates, f.b), eteint = rates > f.b; return { n: eteint ? 0 : f.n, b: f.b - uses, rates, uses, perdu: eteint ? f.n : 0, fait: false };
}
// Allumer le feu : une flamme de plus, et un bouclier toutes les dix flammes, deux au plus.
export function allumer(f, jour) { const e = etatFeu(f, jour); if (e.fait) return { ...f, gagne: 0 }; const n = e.n + 1, gagne = n % SERIE_BOUCLIER === 0 && e.b < BOUCLIERS_MAX ? 1 : 0; return { n, b: e.b + gagne, j: jour, max: Math.max(f.max, n), gagne }; }
// Les six cadeaux du jour : le premier offert, puis un par partie finie. P : pièces. X : un pack surprise (le 2 vaut un ticket).
export const RECOMPENSES = ['P20', 'P30', 'P40', 'P50', 'P60', 'X2'];

// --- Le salon et sa cheminée, dessinés en 2D. t : le temps. feu : les secondes depuis l'allumage, ou -1. heros(content, bleu) donne l'image du personnage. force : la taille du feu, qui grandit avec les flammes.
const { sin, cos, PI, min, max, abs } = Math, N = '#1d1a1c', alea = i => { const x = sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
export function dessinerSalon(x, L, H, t, feu, heros, force = 1) {
  const on = feu >= 0, k = on ? min(1, feu / .9) : 0, s = max(L / 900, H / 480), W = L / s, Y = H / s; x.setTransform(s, 0, 0, s, 0, 0); const cx = W * .6, sol = Y * .79; x.lineJoin = x.lineCap = 'round';
  const boite = (a, b, l, h, c, r = 0, e = 5) => { x.beginPath(); r ? x.roundRect(a, b, l, h, r) : x.rect(a, b, l, h); x.fillStyle = c; x.fill(); if (e) { x.lineWidth = e; x.strokeStyle = N; x.stroke(); } };
  // Les murs, le sol, le tapis.
  x.fillStyle = '#1f4a52'; x.fillRect(0, 0, W, sol); x.fillStyle = '#1a4049'; for (let i = 0; i < W; i += 56) x.fillRect(i, 0, 28, sol); boite(-5, sol - 34, W + 10, 34, '#6b3f2a', 0, 5); x.fillStyle = '#8a5a38'; x.fillRect(0, sol, W, Y - sol); x.strokeStyle = '#6f4529'; x.lineWidth = 4; for (let i = -6; i < 16; i++) { x.beginPath(); x.moveTo(W / 2 + i * 60, sol); x.lineTo(W / 2 + i * 120, Y); x.stroke(); }
  x.beginPath(); x.ellipse(W * .46, sol + (Y - sol) * .55, 290, 44, 0, 0, PI * 2); x.fillStyle = '#b8303c'; x.fill(); x.lineWidth = 5; x.strokeStyle = N; x.stroke(); x.beginPath(); x.ellipse(W * .46, sol + (Y - sol) * .55, 246, 33, 0, 0, PI * 2); x.strokeStyle = '#f0c77a'; x.lineWidth = 5; x.stroke();
  // La fenêtre et la neige.
  const fx = W * .2, fy = Y * .17; boite(fx - 74, fy, 148, 158, '#6b3f2a', 10); boite(fx - 60, fy + 13, 120, 132, '#16244f', 4, 4); x.save(); x.beginPath(); x.rect(fx - 58, fy + 15, 116, 128); x.clip(); x.fillStyle = '#ffeeb0'; x.beginPath(); x.arc(fx + 24, fy + 46, 19, 0, PI * 2); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(fx - 58 + (alea(i) * 116 + sin(t + i) * 7 + 116) % 116, fy + 15 + (alea(i + 50) * 128 + t * (16 + i % 5 * 5)) % 128, 1.6 + i % 3, 0, PI * 2); x.fill(); } x.beginPath(); x.ellipse(fx, fy + 146, 74, 16, 0, 0, PI * 2); x.fill(); x.restore(); x.fillStyle = '#6b3f2a'; x.fillRect(fx - 4, fy + 13, 8, 132); x.fillRect(fx - 60, fy + 74, 120, 8);
  // La cheminée.
  const l = 270, h = 236, hy = sol - h; boite(cx - l * .36, -10, l * .72, hy + 12, '#9a4f3c'); boite(cx - l / 2, hy, l, h, '#a85643'); x.strokeStyle = '#7a3628'; x.lineWidth = 3; for (let r = 0; r < 9; r++) for (let c = -5; c < 6; c++) { const a = cx + c * 48 + (r % 2 ? 24 : 0), b = hy + 14 + r * 26; if (abs(a - cx) > l / 2 - 20 || (abs(a - cx) < 96 && b > sol - 172)) continue; x.strokeRect(max(cx - l / 2 + 4, a - 22), b, 40, 18); }
  boite(cx - l / 2 - 20, hy - 20, l + 40, 26, '#7a4a2e', 6); x.beginPath(); x.moveTo(cx - 88, sol); x.lineTo(cx - 88, sol - 96); x.quadraticCurveTo(cx, sol - 190, cx + 88, sol - 96); x.lineTo(cx + 88, sol); x.closePath(); x.fillStyle = on ? '#3a150c' : '#17131a'; x.fill(); x.lineWidth = 6; x.strokeStyle = N; x.stroke();
  // Sur la cheminée : l'horloge arrêtée sur minuit, deux bougies.
  x.beginPath(); x.arc(cx, hy - 52, 33, 0, PI * 2); x.fillStyle = '#e8b83c'; x.fill(); x.lineWidth = 5; x.stroke(); x.beginPath(); x.arc(cx, hy - 52, 24, 0, PI * 2); x.fillStyle = '#fff6dc'; x.fill(); x.lineWidth = 3; x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 2, hy - 52); x.lineTo(cx - 2, hy - 70); x.moveTo(cx + 2, hy - 52); x.lineTo(cx + 2, hy - 65); x.stroke();
  for (const q of [-1, 1]) { boite(cx + q * 104 - 8, hy - 56, 16, 36, '#fff2dc', 4, 4); if (on) flamme(x, cx + q * 104, hy - 56, 17 * k, t + q); }
  // Les bûches et le feu.
  for (const [a, r, c] of [[-30, .22, '#8a5a34'], [30, -.22, '#75482a'], [0, 0, '#9a673c']]) { x.save(); x.translate(cx + a, sol - (a ? 13 : 28)); x.rotate(r); boite(-46, -11, 92, 22, c, 11); x.beginPath(); x.ellipse(46, 0, 7, 11, 0, 0, PI * 2); x.fillStyle = '#e8c08a'; x.fill(); x.lineWidth = 4; x.stroke(); x.restore(); }
  if (on) { const g = force * k * (1 + .5 * max(0, 1 - abs(feu - .5) * 2)); for (const [a, q, d] of [[-44, 74, 0], [42, 80, 1.3], [-18, 112, 2.1], [18, 104, 3.4], [0, 128, .7]]) flamme(x, cx + a, sol - 14, q * g, t * 1.1 + d); for (let i = 0; i < 12; i++) { const p = (t * .5 + alea(i)) % 1; x.globalAlpha = (1 - p) * k; x.fillStyle = '#ffd95e'; x.beginPath(); x.arc(cx + (alea(i + 9) - .5) * 130 + sin(t * 3 + i) * 8, sol - 30 - p * 150, 3, 0, PI * 2); x.fill(); } x.globalAlpha = 1; }
  // Le personnage : il grelotte, puis il se réchauffe.
  const px = cx - 236, pb = sol + 40, im = heros(on && feu > .5), froid = 1 - k, sx = sin(t * 46) * 2.6 * froid, saut = on && feu > .5 && feu < 2.6 ? abs(sin((feu - .5) * 6)) * 26 : 0, ph = 236, pl = ph * im.width / im.height; x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(px, pb - 12, 62 - saut * .7, 12, 0, 0, PI * 2); x.fill(); x.save(); x.translate(px + sx, pb - saut); x.scale(1 + froid * .02 * sin(t * 40), 1 - froid * .05); x.drawImage(im, -pl / 2, -ph, pl, ph); if (froid > .02) { x.globalAlpha = froid; x.drawImage(heros(false, true), -pl / 2, -ph, pl, ph); } x.restore();
  if (froid > .3) { x.globalAlpha = froid; for (let i = 0; i < 2; i++) { const p = (t * .7 + i * .5) % 1; x.globalAlpha = froid * .8 * (1 - p); x.fillStyle = '#e8f6ff'; x.beginPath(); x.arc(px + 48 + p * 44, pb - 128 - p * 24, 5 + p * 13, 0, PI * 2); x.fill(); } x.globalAlpha = froid; x.strokeStyle = '#dff2ff'; x.lineWidth = 5; for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const a = px + q * (72 + i * 15); x.beginPath(); x.moveTo(a + sx, pb - 170 + i * 8); x.quadraticCurveTo(a + q * 9 + sx, pb - 150 + i * 8, a + sx, pb - 130 + i * 8); x.quadraticCurveTo(a - q * 9 + sx, pb - 110 + i * 8, a + sx, pb - 92 + i * 8); x.stroke(); } x.globalAlpha = 1; }
  // La lumière : froide et sombre, puis chaude.
  x.fillStyle = `rgba(16,34,84,${.46 * (1 - k)})`; x.fillRect(0, 0, W, Y); if (on) { const g = x.createRadialGradient(cx, sol - 60, 20, cx, sol - 60, 560); const v = k * (.36 + sin(t * 9) * .03); g.addColorStop(0, `rgba(255,176,70,${v})`); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Y); }
}
// Une flamme : trois couches, qui ondulent. Sert aussi de dessin pour le compteur.
export function flamme(x, a, b, h, t) {
  if (h < 1) return; for (const [q, c] of [[1, '#ff5a2c'], [.7, '#ff9a2c'], [.4, '#ffe36a']]) { const H = h * q, l = H * .42, o = sin(t * 7 + q * 3) * H * .1; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a - l * 1.5, b - H * .1, a - l, b - H * .55, a + o, b - H); x.bezierCurveTo(a + l * .7, b - H * .62, a + l * 1.6, b - H * .2, a, b); x.closePath(); x.fillStyle = c; x.fill(); if (q === 1 && h > 24) { x.lineWidth = 4; x.strokeStyle = '#1d1a1c'; x.stroke(); } }
}
