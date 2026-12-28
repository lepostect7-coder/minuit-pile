// La roue de minuit : ses cases, ses chances, et son dessin. On n'en voit que le haut : cinq cases, et une flèche.
// Les packs surprise s'ouvrent avec le même dessin. Le tirage est vrai : il est fait avant que la roue tourne, et rien n'est arrangé pour faire croire qu'on a « presque » gagné.
import { BANNIERES } from './presentation.js';
import { hasardDuJour, RARETE, RARETES, PRIX_SKINS } from './boutique.js';
// prix : en tickets.
export const ROUE = { prix: 1, garanti: 30, ultra: 250, parJour: [6, 5, 4, 3, 2] };
// De la case à la chance, sur 100. Chaque groupe partage sa part entre ses cases.
export const GROUPES = [
  { nom: '10 à 30 pièces', part: 27, l: [10, 15, 20, 25, 30].map(n => 'P' + n) },
  { nom: '35 à 70 pièces', part: 23.25, l: [35, 40, 45, 50, 55, 60, 65, 70].map(n => 'P' + n) },
  { nom: '75 à 100 pièces', part: 13, l: [75, 80, 85, 90, 95, 100].map(n => 'P' + n) },
  { nom: '105 à 150 pièces', part: 7, l: [105, 110, 115, 120, 125, 130, 135, 140, 145, 150].map(n => 'P' + n) },
  { nom: '400 pièces', part: 1, l: ['P400'] }, { nom: '500 pièces', part: .5, l: ['P500'] }, { nom: '550 pièces', part: .2, l: ['P550'] },
  { nom: '15 Gongs', part: 7, l: ['G15'] }, { nom: '30 Gongs', part: 3, l: ['G30'] }, { nom: '40 Gongs', part: 1.5, l: ['G40'] }, { nom: '50 Gongs', part: .4999, l: ['G50'] },
  { nom: '10 000 Gongs', part: .0001, l: ['G10000'] }];
// De commun à ultra nuit. À rareté égale, la bannière sort plus souvent que le skin : 2 points de plus pour les communs.
export const PARTS_BANS = [5, 2.6, 1.4, .8, .4], PARTS_SKINS = [3, 1.6, .8, .3, .15], BANS_PAR_JOUR = [4, 3, 2, 2, 1];
// Ce qui est sur la roue aujourd'hui : de moins en moins de choix quand c'est rare. Ce qui y était hier passe après le reste.
const duJour = (jour, graine, parJour, liste, rarete) => { let l = []; for (let j = Math.max(0, jour - 30); j <= jour; j++) { const h = hasardDuJour(graine + j * 23), hier = l; l = parJour.flatMap((n, r) => liste.filter(i => rarete(i) === r).map(i => [hier.includes(i) ? 1 : 0, h(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(q => q[2])); } return l; };
export const skinsRoue = jour => duJour(jour, 49979687, ROUE.parJour, PRIX_SKINS.map((p, i) => i).filter(i => PRIX_SKINS[i]), i => RARETE[i]);
export const bansRoue = jour => duJour(jour, 15485863, BANS_PAR_JOUR, BANNIERES.map((b, i) => i).filter(i => BANNIERES[i].p || BANNIERES[i].g), i => BANNIERES[i].r);
// Les cases dans l'ordre où elles passent : les skins, les bannières et les Gongs sont répartis entre les pièces.
export function casesRoue(jour) {
  const h = hasardDuJour(86028121 + jour * 41), mele = l => l.map(c => [h(), c]).sort((a, b) => a[0] - b[0]).map(q => q[1]), P = mele(GROUPES.flatMap(g => g.l).filter(c => c[0] === 'P')), B = mele([...GROUPES.flatMap(g => g.l).filter(c => c[0] === 'G'), ...skinsRoue(jour).map(i => 's' + i), ...bansRoue(jour).map(i => 'b' + i)]), l = []; let a = 0, b = 0;
  const n = P.length + B.length; for (let i = 0; i < n; i++) { if (b < B.length && (b + .5) / B.length <= (i + 1) / n) l.push(B[b++]); else if (a < P.length) l.push(P[a++]); else l.push(B[b++]); } return l;
}
// Un tour. aMoi : ce skin est-il déjà à moi. aBan : cette bannière. sans, sansU : tours depuis le dernier skin, et depuis la dernière ultra nuit.
export function tirerRoue(jour, aMoi, sans, sansU, hasard = Math.random, aBan = () => false) {
  const un = (l, a) => { const m = l.filter(i => !a(i)), x = m.length ? m : l; return x[Math.floor(hasard() * x.length)]; }, skin = r => 's' + un(skinsRoue(jour).filter(i => RARETE[i] === r), aMoi);
  const somme = PARTS_SKINS.reduce((a, b) => a + b); if (sansU + 1 >= ROUE.ultra) return skin(4); let h = hasard() * 100; if (sans + 1 >= ROUE.garanti) h = 100 - somme + h / 100 * somme;
  for (const g of GROUPES) { if (h < g.part) return g.l[Math.floor(hasard() * g.l.length)]; h -= g.part; }
  for (let r = 0; r < 5; r++) { if (h < PARTS_BANS[r]) return 'b' + un(bansRoue(jour).filter(i => BANNIERES[i].r === r), aBan); h -= PARTS_BANS[r]; }
  for (let r = 0; r < 4; r++) { if (h < PARTS_SKINS[r]) return skin(r); h -= PARTS_SKINS[r]; } return skin(4);
}
// --- Le dessin. image(code) donne un canvas ou null ; nom(code) le texte ; couleur(code) le fond.
const { sin, cos, PI, floor, min, max } = Math, N = '#1d1a1c', PAS = .235, mod = (a, b) => (a % b + b) % b;
export function dessinerRoue(x, l, h, cases, pos, { image, nom, couleur }, gagne = -1, t = 0) {
  const R = l * 1.12, cx = l / 2, cy = h * .1 + R, ep = min(R * .46, h * .86), r0 = R - ep; x.clearRect(0, 0, l, h); x.lineJoin = 'round';
  x.save(); x.fillStyle = N; x.beginPath(); x.arc(cx, cy, R + l * .022, 0, PI * 2); x.fill(); x.fillStyle = '#c98f3a'; x.beginPath(); x.arc(cx, cy, R + l * .013, 0, PI * 2); x.fill();
  const c0 = floor(pos); for (let k = c0 - 4; k <= c0 + 4; k++) {
    const i = mod(k, cases.length), c = cases[i], a = (k - pos) * PAS; if (Math.abs(a) > .75) continue; const cl = couleur(c), clair = k === gagne && floor(t * 6) % 2 === 0;
    x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); x.arc(0, 0, R, -PI / 2 - PAS / 2, -PI / 2 + PAS / 2); x.arc(0, 0, r0, -PI / 2 + PAS / 2, -PI / 2 - PAS / 2, true); x.closePath(); x.fillStyle = clair ? '#fff6d2' : mod(i, 2) ? cl[0] : cl[1]; x.fill(); x.lineWidth = max(2, l * .005); x.strokeStyle = N; x.stroke();
    const w = R * PAS, im = image(c), s = min(w * .86, ep * .5); if (im) { const q = im.width / im.height; const iw = q > 1.4 ? w * .84 : s * min(1, q), ih = iw / q; x.drawImage(im, -iw / 2, -R + ep * .09 + (s - ih) / 2 * (q > 1.4 ? 1 : 0), iw, ih); }
    let f = w * .19; const T = nom(c); x.font = `400 ${f}px Ranchers,Impact,sans-serif`; while (f > 6 && x.measureText(T).width > w * .76) { f *= .93; x.font = `400 ${f}px Ranchers,Impact,sans-serif`; } x.textAlign = 'center'; x.lineWidth = f * .24; x.strokeStyle = N; x.fillStyle = '#fff'; const y = -R + ep * .09 + s * 1.125 + f * .95; x.strokeText(T, 0, y); x.fillText(T, 0, y); x.restore();
    // Les clous entre les cases.
    x.save(); x.translate(cx, cy); x.rotate(a + PAS / 2); x.fillStyle = '#ffe9a0'; x.beginPath(); x.arc(0, -R, l * .009, 0, PI * 2); x.fill(); x.lineWidth = max(1.5, l * .003); x.strokeStyle = N; x.stroke(); x.restore(); }
  x.restore();
  // La flèche, qui tremble quand un clou la touche.
  const v = pos - floor(pos), tr = gagne < 0 ? sin(max(0, 1 - Math.abs(v - .5) * 7) * PI / 2) * .28 : 0; x.save(); x.translate(cx, h * .035); x.rotate(-tr); x.fillStyle = '#ffd95e'; x.strokeStyle = N; x.lineWidth = max(2, l * .006); x.beginPath(); x.moveTo(-l * .03, 0); x.lineTo(l * .03, 0); x.lineTo(0, l * .072); x.closePath(); x.fill(); x.stroke(); x.restore();
}
// Fait tourner jusqu'à la case voulue. dessine(pos) à chaque image, clou() à chaque case passée. coupe() : vrai pour arrêter net. Renvoie la position finale.
export function lancerRoue(depuis, but, n, dessine, clou, duree = 4600, coupe = () => false) {
  const but2 = floor(depuis) + n * max(2, Math.ceil(60 / n)) + mod(but - floor(depuis), n), ecart = (Math.random() - .5) * .62, fin = but2 + ecart, vite = matchMedia('(prefers-reduced-motion:reduce)').matches;
  return new Promise(ok => { if (vite) { dessine(but2); return ok(but2); } const t0 = performance.now(); let av = Math.round(depuis); (function pas() { if (coupe()) { dessine(but2); return ok(but2); } const k = min(1, (performance.now() - t0) / duree), e = 1 - (1 - k) ** 3.6, p = depuis + (fin - depuis) * e; dessine(p); if (Math.round(p) !== av) { av = Math.round(p); clou(k); } if (k < 1) return requestAnimationFrame(pas); const t1 = performance.now(); (function cale() { const q = min(1, (performance.now() - t1) / 260); dessine(fin + (but2 - fin) * q); if (q < 1) requestAnimationFrame(cale); else ok(but2); })(); })(); });
}
