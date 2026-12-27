// La pince de la fête foraine. Ici : le dessin et le rythme. Le cadeau est tiré et enregistré dans main.js, dès que la pince descend.
const ENCRE = '#1d1a1c', COULEURS = [['#e8503f', '#ffd1c4'], ['#2a9a8c', '#cdf3e8'], ['#f0a91e', '#fff0bf'], ['#7a4fd0', '#dccbff'], ['#2f6fd0', '#cfe3ff'], ['#d8578f', '#ffd3e4']];
// Les moments, en secondes : pince en bas, fermée, remontée, boule au milieu, ouverture, cadeau montré.
export const TEMPS = { bas: 1, ferme: 1.35, haut: 2.35, milieu: 3.15, ouvre: 4.35, fin: 5.4 };
const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = v => { v = borne(v); return v * v * (3 - 2 * v); }, part = (s, a, b) => borne((s - a) / (b - a)), rebond = v => { v = borne(v); return 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };
// Le tas : trois rangées. x de 0 à 1, y en rayons depuis le fond, boite : une boîte au lieu d'une boule.
export function tas(hasard = Math.random) {
  const l = []; for (const [n, y, d] of [[8, 1, 0], [7, 2.65, .5], [6, 4.2, 1]]) for (let i = 0; i < n; i++) l.push({ x: (i + .5 + d) / 8 + (hasard() - .5) * .02, y: y + (hasard() - .5) * .3, c: Math.floor(hasard() * COULEURS.length), a: hasard() * 6.28, boite: hasard() < .22, ne: -9 });
  return l;
}
// La boule attrapée : la plus proche de la pince parmi celles qui n'ont rien au-dessus. Il y en a toujours une.
export function viser(l, x0) { const x = .09 + x0 * .82,  libre = b => !l.some(o => o !== b && o.y > b.y + 1 && Math.abs(o.x - b.x) < .085), m = l.filter(libre); return (m.length ? m : l).reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a); }
function boule(x, r, b, ouvert = 0) {
  const [k, k2] = COULEURS[b.c]; x.lineWidth = r * .11; x.strokeStyle = ENCRE; x.lineJoin = 'round';
  const moitie = (haut, coul) => { x.save(); x.translate(0, (haut ? -1 : 1) * ouvert * r * 1.15); x.rotate((haut ? -1 : 1) * ouvert * .5); x.fillStyle = coul; x.beginPath(); if (b.boite) x.rect(-r * .84, haut ? -r * .84 : 0, r * 1.68, r * .84); else { x.arc(0, 0, r * .95, haut ? Math.PI : 0, haut ? 0 : Math.PI); for (let i = 1; i < 8; i++) x.lineTo((haut ? 1 : -1) * r * .95 * (1 - i / 4), i % 2 ? r * .17 : -r * .17); x.closePath(); } x.fill(); x.stroke();
    if (b.boite) { x.fillStyle = '#fff6d8'; x.fillRect(-r * .16, haut ? -r * .79 : r * .05, r * .32, r * .74); } else if (haut) { x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(-r * .4, -r * .5, r * .2, r * .12, -.7, 0, 7); x.fill(); } x.restore(); };
  moitie(false, b.boite ? k : k2); moitie(true, k); if (!b.boite && !ouvert) { x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(r * .22, -r * .42, r * .3, .5, 4.2); x.arc(r * .36, -r * .5, r * .24, 3.9, .7, true); x.fill(); }
}
// px, py : le haut de la pince. ouvert : de 0 (fermée) à 1.
function pince(x, px, py, r, ouvert, haut) {
  x.lineCap = 'round'; x.strokeStyle = ENCRE; x.lineWidth = r * .3; x.beginPath(); x.moveTo(px, haut); x.lineTo(px, py); x.stroke(); x.strokeStyle = '#aab4bd'; x.lineWidth = r * .13; x.stroke();
  for (const s of [-1, 1]) for (const [w, k] of [[r * .42, ENCRE], [r * .22, '#dfe6ea']]) { x.strokeStyle = k; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); x.moveTo(px + s * r * .25, py + r * .3); x.lineTo(px + s * r * (1.02 + ouvert * .45), py + r * .95); x.lineTo(px + s * r * (.62 + ouvert * .75), py + r * 2.05); x.stroke(); }
  x.fillStyle = '#e8503f'; x.strokeStyle = ENCRE; x.lineWidth = r * .13; x.beginPath(); x.roundRect(px - r * .62, py - r * .25, r * 1.24, r * .72, r * .22); x.fill(); x.stroke(); x.fillStyle = '#ffd95e'; x.beginPath(); x.arc(px, py + r * .1, r * .17, 0, 7); x.fill();
}
function rayures(x, a, b, l, h, n, k1, k2) { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? k1 : k2; x.fillRect(a + i * l / n, b, l / n + 1, h); } }
// e : { x (0 à 1), boules, cible, debut (-1 : on dirige), penche }. image() : le cadeau. couleur : celle des rayons. Renvoie les mesures.
export function dessinerPince(x, L, H, t, e, image, couleur = '#ffd95e') {
  const l = Math.min(L * .54, H * 1.5), h = H * .97, a = (L - l) / 2, b = H * .015, s = e.debut < 0 ? -1 : t - e.debut;
  const fond = x.createRadialGradient(L / 2, H * .4, 0, L / 2, H * .4, L * .6); fond.addColorStop(0, '#5a2a6e'); fond.addColorStop(1, '#1d1238'); x.fillStyle = fond; x.fillRect(0, 0, L, H);
  // Les guirlandes de la fête.
  for (const s0 of [0, 1]) { x.strokeStyle = '#120b26'; x.lineWidth = H * .006; x.beginPath(); const x0 = s0 ? a + l : 0, x1 = s0 ? L : a; for (let i = 0; i <= 10; i++) x.lineTo(x0 + (x1 - x0) * i / 10, H * (.2 + .1 * Math.sin(i / 10 * Math.PI))); x.stroke(); for (let i = 1; i < 10; i++) { x.fillStyle = (i + Math.floor(t * 2)) % 2 ? '#ffd95e' : '#ff8fa8'; x.beginPath(); x.arc(x0 + (x1 - x0) * i / 10, H * (.215 + .1 * Math.sin(i / 10 * Math.PI)), H * .012, 0, 7); x.fill(); } }
  // Le meuble.
  x.lineWidth = H * .012; x.strokeStyle = ENCRE; x.fillStyle = '#c7322f'; x.beginPath(); x.roundRect(a, b, l, h, H * .04); x.fill(); x.stroke();
  const ti = H * .13, va = a + l * .05, vb = b + ti, vl = l * .9, vh = h * .7, r = vl / 18.5, rail = vb + r * .5, bas = vb + vh;
  x.save(); x.beginPath(); x.roundRect(a + l * .03, b + H * .012, l * .94, ti - H * .024, H * .02); x.clip(); rayures(x, a + l * .03, b, l * .94, ti, 14, '#fff6d8', '#ffd95e'); x.restore();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${ti * .72}px Ranchers,Impact,sans-serif`; x.lineWidth = ti * .16; x.lineJoin = 'round'; x.strokeText('La pince', a + l / 2, b + ti * .52); x.fillStyle = '#fff6d8'; x.fillText('La pince', a + l / 2, b + ti * .52);
  x.save(); x.beginPath(); x.rect(va, vb, vl, vh); x.clip(); const g = x.createLinearGradient(0, vb, 0, bas); g.addColorStop(0, '#173a63'); g.addColorStop(1, '#2f7f9a'); x.fillStyle = g; x.fillRect(va, vb, vl, vh);
  x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(va + vl * (.1 + i * .2), vb + vh * .32, r * 1.3, 0, 7); x.fill(); }
  x.fillStyle = '#0f2a48'; x.fillRect(va, vb, vl, r * .55); const place = o => [va + o.x * vl, bas - o.y * r * 1.06 - (t - o.ne < .6 ? (1 - (t - o.ne) / .6) ** 2 * vh : 0)];
  const T = TEMPS, c = e.cible, pris = c && s >= T.ferme;
  for (const o of e.boules) { if (o === c && pris) continue; const [ox, oy] = place(o); x.save(); x.translate(ox, oy); x.rotate(o.a); boule(x, r, o); x.restore(); }
  const [cx, cy] = c ? place(c) : [0, 0], px0 = va + (.09 + e.x * .82) * vl, px = c && s >= 0 ? px0 + (cx - px0) * doux(s / .35) : px0, repos = rail + r * 1.3, fondP = cy - r * 1.05;
  const dd = s < 0 ? 0 : s < T.bas ? doux(part(s, .15, T.bas)) : s < T.ferme ? 1 : 1 - doux(part(s, T.ferme, T.haut)), py = c ? repos + (fondP - repos) * dd : repos, ouv = s < 0 ? 1 : s < T.bas ? 1 : s < T.milieu ? 1 - doux(part(s, T.bas, T.ferme)) : 1;
  x.save(); x.translate(px, rail); x.rotate(s < 0 ? e.penche * .12 : 0); x.translate(-px, -rail); const bx = px, by = py + r * 1.12; if (pris && s < T.haut) { x.save(); x.translate(bx, by); x.rotate(Math.sin(t * 9) * .08); boule(x, r, c); x.restore(); } pince(x, px, py, r, ouv, rail); x.restore();
  x.fillStyle = '#e4e9ec'; x.strokeStyle = ENCRE; x.lineWidth = r * .12; x.beginPath(); x.roundRect(px - r * .8, rail - r * .45, r * 1.6, r * .6, r * .15); x.fill(); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.moveTo(va + vl * .07, vb); x.lineTo(va + vl * .2, vb); x.lineTo(va + vl * .08, bas); x.lineTo(va - vl * .05, bas); x.fill(); x.restore(); x.strokeStyle = ENCRE; x.lineWidth = H * .012; x.strokeRect(va, vb, vl, vh);
  for (let i = 0; i < 12; i++) { x.fillStyle = (i + Math.floor(t * (s >= 0 ? 7 : 2.5))) % 3 ? '#8f1f22' : '#ffe28a'; x.beginPath(); x.arc(a + l * (.06 + i * .08), bas + H * .035, H * .013, 0, 7); x.fill(); }
  x.fillStyle = '#7d1a1f'; x.beginPath(); x.roundRect(a + l * .3, bas + H * .068, l * .4, H * .06, H * .02); x.fill();
  if (s < T.haut) return;
  // La boule vient au milieu, tremble, s'ouvre, et le cadeau sort.
  const v = doux(part(s, T.haut, T.milieu)), cm = .46 - (H / L < .52 ? .18 : .08) * doux(part(s, T.ouvre, T.ouvre + .8)), q = part(s, T.milieu, T.ouvre), o = part(s, T.ouvre, T.ouvre + .55), R = r + (H * .2 - r) * v, X = bx + (L / 2 - bx) * v, Y = by + (H * .46 - by) * v - Math.sin(v * Math.PI) * H * .08;
  x.fillStyle = `rgba(16,9,34,${.84 * v})`; x.fillRect(0, 0, L, H);
  if (q > 0) { x.save(); x.translate(L / 2, H * cm); x.rotate(t * .35); x.globalAlpha = .25 * q + .6 * o; x.fillStyle = couleur; const lo = H * (.25 * q + .75 * doux(o)); for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, lo, i * Math.PI / 6, i * Math.PI / 6 + .26); x.fill(); } x.restore(); }
  x.save(); x.globalAlpha = 1 - part(s, T.ouvre + .3, T.ouvre + .8); x.translate(X + Math.sin(t * 46) * q * H * .012 * (o ? 0 : 1), Y); x.rotate(o ? 0 : Math.sin(t * 31) * q * .16); x.scale(1 + q * .08, 1 + q * .08 - (o ? 0 : Math.abs(Math.sin(t * 15)) * q * .06)); boule(x, R, c, doux(o) * 1.5); x.restore();
  if (o > 0) { const im = image(), z = rebond(part(s, T.ouvre + .08, T.ouvre + .75)); if (o < .7) { x.fillStyle = `rgba(255,250,225,${.85 * (1 - o / .7)})`; x.fillRect(0, 0, L, H); }
    for (let i = 0; i < 40; i++) { const an = i * 2.4, vi = .35 + (i * 37 % 50) / 70, u = s - T.ouvre; if (u > 2.2) break; x.save(); x.translate(L / 2 + Math.cos(an) * vi * u * H * .9, H * cm + (Math.sin(an) * vi * u - .5 * u + .5 * u * u) * H * .8); x.rotate(an + u * 6); x.fillStyle = COULEURS[i % 6][i % 2]; x.fillRect(-H * .012, -H * .007, H * .024, H * .014); x.restore(); }
    if (im && z > 0) { const f = im.width / im.height, hh = Math.min(H * (H / L < .52 ? .4 : .48), L * .5 / f) * z, ww = hh * f; x.save(); x.translate(L / 2, H * (cm + .012 * Math.sin(t * 2.4))); x.drawImage(im, -ww / 2, -hh / 2, ww, hh); x.restore(); } }
}
// La petite image de la case, dans la page des mini-jeux.
export function vignettePince(x, l, h) { x.fillStyle = '#5a2a6e'; x.fillRect(0, 0, l, h); rayures(x, 0, 0, l, h * .16, 8, '#fff6d8', '#e8503f'); const r = l * .115; for (const [i, y] of [[0, 1], [1, 1], [2, 1], [3, 1], [.5, 2.6], [2.5, 2.6]]) { x.save(); x.translate(l * (.14 + i * .24), h - r * y); boule(x, r, { c: Math.floor(i * 2 + y) % 6, boite: i === 1 }); x.restore(); } x.save(); x.translate(l / 2, h * .16 + r * 3); boule(x, r, { c: 2 }); x.restore(); pince(x, l / 2, h * .16 + r * 1.9, r, 0, h * .16); }
