// L'animation quand on obtient le Pass : les toits de la ville, l'horloge qui s'emballe, minuit pile, puis les cadeaux qui sortent du cadran.
import { banniere } from './presentation.js';
const { sin, cos, PI, min, max, floor, abs } = Math, TAU = PI * 2, N = '#1d1a1c', borne = v => max(0, min(1, v)), doux = v => { v = borne(v); return v * v * (3 - 2 * v); }, rebond = v => { v = borne(v); return 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; }, alea = n => { const v = sin(n * 91.7 + 17.3) * 43758.5; return v - floor(v); };
export const DUREE_PASS = 7.2;
// images : les portraits qui sortent. or : premium. t : les secondes. Renvoie rien, dessine tout.
export function dessinerPass(x, l, h, t, images, or, nom) {
  const m = min(l, h), cx = l / 2, coup = t - 2.1, secoue = coup > 0 && coup < .7 ? (1 - coup / .7) * m * .02 : 0, C = or ? ['#5a1f7a', '#a02fa8', '#ffd95e'] : ['#0f1a4a', '#25387f', '#8fe6d2'];
  x.save(); x.clearRect(0, 0, l, h); x.translate(sin(t * 91) * secoue, cos(t * 77) * secoue);
  const g = x.createLinearGradient(0, 0, 0, h), jour = doux(coup / .5); g.addColorStop(0, '#070b24'); g.addColorStop(1, jour > 0 ? C[1] : '#1b2a66'); x.fillStyle = g; x.fillRect(-40, -40, l + 80, h + 80);
  x.fillStyle = '#fff6d2'; for (let i = 0; i < 70; i++) { x.globalAlpha = .35 + .65 * abs(sin(t * 2 + i)); x.beginPath(); x.arc(alea(i) * l, alea(i + 99) * h * .7, m * (.001 + alea(i + 7) * .003), 0, TAU); x.fill(); } x.globalAlpha = 1;
  // Les rayons partent du cadran quand minuit sonne.
  const z = 1 + doux(t / 2) * .12 + (coup > 0 ? doux(coup / .8) * .1 : 0), r = m * .27 * z, cy = h * .4 + (1 - rebond(t / .8)) * h * .8;
  if (coup > 0) { x.save(); x.translate(cx, cy); x.rotate(t * .22); x.globalAlpha = doux(coup / .3) * .55; for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? C[2] : C[1]; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, l + h, i * TAU / 18, (i + .55) * TAU / 18); x.fill(); } x.restore(); }
  // Les toits, devant.
  const toits = (y0, c, k) => { x.fillStyle = c; for (let i = -1; i * m * .24 < l; i++) { const a = i * m * .24 + k * m * .1, y = y0 - alea(i + k * 13) * h * .1, w = m * .22; x.beginPath(); x.moveTo(a, h + 50); x.lineTo(a, y); x.lineTo(a + w / 2, y - m * .08); x.lineTo(a + w, y); x.lineTo(a + w, h + 50); x.fill(); if (alea(i + k * 31) > .4) { x.fillStyle = '#ffd95e'; x.fillRect(a + w * .34, y + m * .03, w * .2, m * .05); x.fillStyle = c; } } };
  toits(h * .84, '#141d4d', 1);
  // La tour et le cadran.
  x.fillStyle = '#2b2140'; x.fillRect(cx - r * .82, cy, r * 1.64, h); x.fillStyle = '#ffd95e'; x.fillRect(cx - r * .92, cy + r * 1.12, r * 1.84, r * .12);
  x.fillStyle = N; x.beginPath(); x.arc(cx, cy, r * 1.16, 0, TAU); x.fill(); x.fillStyle = '#c98f3a'; x.beginPath(); x.arc(cx, cy, r * 1.1, 0, TAU); x.fill(); x.fillStyle = coup > 0 ? '#fffbe0' : '#f7ecce'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
  x.fillStyle = N; for (let i = 0; i < 12; i++) { x.save(); x.translate(cx, cy); x.rotate(i * PI / 6); x.fillRect(-r * .03, -r * .94, r * .06, r * (i % 3 ? .1 : .2)); x.restore(); }
  const reste = coup < 0 ? (-coup / 2.1) ** 2 : 0; for (const [lo, e, tours] of [[.8, .055, 17], [.52, .085, 1.42]]) { x.save(); x.translate(cx, cy); x.rotate(-reste * tours * TAU); x.beginPath(); x.roundRect(-r * e / 2, -r * lo, r * e, r * (lo + .12), r * .03); x.fill(); x.restore(); } x.beginPath(); x.arc(cx, cy, r * .08, 0, TAU); x.fill();
  // Douze coups : des ondes qui partent.
  for (let i = 0; i < 4; i++) { const q = coup - i * .28; if (q < 0 || q > 1.1) continue; x.globalAlpha = 1 - q / 1.1; x.strokeStyle = C[2]; x.lineWidth = m * .018 * (1 - q / 1.4); x.beginPath(); x.arc(cx, cy, r * 1.1 + q * m * .9, 0, TAU); x.stroke(); } x.globalAlpha = 1;
  toits(h * .97, '#0a1030', 2);
  if (coup > 0 && coup < .22) { x.globalAlpha = 1 - coup / .22; x.fillStyle = '#fff'; x.fillRect(-40, -40, l + 80, h + 80); x.globalAlpha = 1; }
  // Confettis : étoiles, lunes et ronds.
  if (coup > 0) for (let i = 0; i < 80; i++) { const v = coup - alea(i) * .35, a = alea(i + 5) * TAU, u = m * (.5 + alea(i + 9) * 1.1), px = cx + cos(a) * u * (1 - Math.exp(-v * 1.7)), py = cy + sin(a) * u * .8 * (1 - Math.exp(-v * 1.7)) + v * v * m * .07, s = m * (.008 + alea(i + 3) * .014); if (v < 0 || py > h + 20) continue; x.save(); x.translate(px, py); x.rotate(t * 4 + i); x.fillStyle = [C[2], '#5fcdb4', '#ff7f9f', '#fff6d2'][i % 4]; if (i % 3) x.fillRect(-s, -s * .6, s * 2, s * 1.2); else { x.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? s * .6 : s * 1.5; x.lineTo(cos(k * PI / 5) * q, sin(k * PI / 5) * q); } x.fill(); } x.restore(); }
  // Les personnages sautent du cadran, un par un.
  const n = images.length, q = min(l * .92 / n, h * .46); images.forEach((im, i) => { const v = (t - 2.7 - i * .3) / .62; if (v <= 0) return; const k = min(1, v), a = cx + (i - (n - 1) / 2) * q * .98, px = cx + (a - cx) * doux(k), py = cy + (h * .83 - cy) * doux(k) - sin(k * PI) * h * .24, s = q * (.25 + .75 * doux(k)) * (v > 1 ? 1 + .05 * sin(t * 5 + i) : 1); x.fillStyle = '#0006'; if (k === 1) { x.beginPath(); x.ellipse(px, h * .84, q * .28, q * .05, 0, 0, TAU); x.fill(); } x.drawImage(im, px - s / 2, py - s * 1.06, s, s * 1.125); });
  // Le titre tombe, puis la bannière avec le nom du joueur.
  const T = or ? 'PASS PREMIUM' : 'PASS DES NUITS', f = min(h * .19, l * .115); x.font = `400 ${f}px Ranchers,Impact,sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; let a = cx - x.measureText(T).width / 2;
  [...T].forEach((c, i) => { const w = x.measureText(c).width, v = (t - 4.1 - i * .045) / .3; if (v > 0) { const k = min(1, v), s = 1 + (1 - k) * 2.2; x.save(); x.globalAlpha = k; x.translate(a + w / 2, h * .13 + sin(t * 3 + i * .5) * h * .006); x.scale(s, s); x.lineWidth = f * .2; x.strokeStyle = N; x.strokeText(c, -w / 2, 0); x.fillStyle = C[2]; x.fillText(c, -w / 2, 0); x.restore(); } a += w; });
  const b = rebond((t - 5) / .4); if (t > 5) { const w = min(l * .5, m * .8), hb = h * .1; banniere(x, cx - w / 2, h - hb * b * 1.25, w, hb, or ? 10 : 5, `${nom}, la nuit est à toi`); }
  x.restore();
}
