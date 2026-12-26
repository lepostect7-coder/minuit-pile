// Les emotes d'après-manche. La première est offerte à tout le monde, les autres s'achètent avec les pièces du jeu.
// Pour en ajouter une : une ligne dans EMOTES, un geste au même rang dans GESTES.
export const GAIN = 20, MANCHES_MINI = 3, DUREE = 3.2;
export const EMOTES = [
  { nom: 'Coucou', prix: 0, texte: 'Un grand signe de la main. Offert.' },
  { nom: 'Sautille', prix: 50, texte: 'Trop content pour rester au sol.' },
  { nom: 'Toupie', prix: 70, texte: 'Ça tourne. Beaucoup.' },
  { nom: 'Gelée', prix: 90, texte: 'Plus un seul os.' },
  { nom: 'Samedi soir', prix: 110, texte: 'Un doigt en l’air, un doigt en bas.' },
  { nom: 'Automate', prix: 130, texte: 'Bip. Bip. Pas de sentiments.' },
  { nom: 'Poirier', prix: 170, texte: 'Le monde est mieux à l’envers.' },
  { nom: 'Fusée', prix: 210, texte: 'Décollage immédiat, atterrissage discutable.' }];
// Les tenues, dans l'ordre de TENUES (regles.js). 0 : gratuite pour tout le monde.
export const PRIX_TENUES = [0, 90, 0, 0, 140, 40, 190, 0];
const { sin, cos, abs, min, max, floor, PI } = Math, doux = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
// Chaque geste règle bras (b), jambes (j), et le corps entier (g : hauteur y, tours ry et rz, taille h et l). k : secondes écoulées.
const GESTES = [
  k => ({ b: [[0, -2.4 + sin(k * 10) * .4], [0, .25]], y: abs(sin(k * 5)) * 3 }),
  k => ({ b: [[0, -2.6], [0, 2.6]], y: abs(sin(k * 6)) * 20, j: [sin(k * 12) * .9, -sin(k * 12) * .9], rz: sin(k * 6) * .08 }),
  k => ({ b: [[0, -1.55], [0, 1.55]], ry: doux(k / DUREE) * PI * 12, y: sin(doux(k / DUREE) * PI) * 9 }),
  k => { const s = sin(k * 11) * .24; return { b: [[0, -1.2 + s * 3], [0, 1.2 + s * 3]], h: 1 + s, l: 1 - s * .7, rz: sin(k * 5.5) * .16 }; },
  k => { const t = floor(k * 2.6) % 2, s = t ? 1 : -1; return { b: t ? [[0, -.5], [0, 2.5]] : [[0, -2.5], [0, .5]], rz: s * .16, ry: s * .35, y: abs(sin(k * 2.6 * PI)) * 4, j: [s * .3, -s * .3] }; },
  k => { const t = floor(k * 3.2), A = [0, -1.5, -1.5, -2.8, 0, -.7][t % 6], B = [-1.5, 0, -1.5, 0, -2.8, -.7][t % 6]; return { b: [[A, -.15], [B, .15]], ry: [0, .5, .5, -.5, -.5, 0][t % 6], y: k * 3.2 % 1 < .12 ? 2 : 0 }; },
  k => { const e = doux(k / .45) * doux((DUREE - k) / .4); return { b: [[0, -2.9 * e], [0, 2.9 * e]], rz: PI * e, y: 60 * e, j: [sin(k * 8) * .8 * e, -sin(k * 8) * .8 * e], ry: sin(k * 2) * .4 }; },
  k => { if (k < .7) return { b: [[0, -.2], [0, .2]], h: 1 - doux(k / .5) * .28, l: 1 + doux(k / .5) * .16, rz: sin(k * 60) * .03 }; const v = (k - .7) / 1.7; if (v < 1) return { b: [[0, -2.9], [0, 2.9]], y: sin(v * PI) * 330, ry: v * PI * 6, h: 1.12, l: .94 }; const r = (k - 2.4) / .8; return { b: [[0, -1.6], [0, 1.6]], h: 1 - sin(min(1, r * 2) * PI) * .4, l: 1 + sin(min(1, r * 2) * PI) * .3 }; }];
// a : un personnage 3D posé en (x, z). emote : { e, t } ou rien. t : maintenant.
export function poser(a, x, z, t, emote, ry = 0) {
  const k = emote ? t - emote.t : 9, g = k >= 0 && k < DUREE ? GESTES[emote.e]?.(k) : null, { b = [[0, -.22 - sin(t * 2.4 + a.n) * .06], [0, .22 + sin(t * 2.4 + a.n) * .06]], j = [0, 0], y = 0, rz = 0, h = 1, l = 1 } = g || {};
  a.g.visible = true; a.g.position.set(x, y, z); a.g.rotation.set(0, ry + (g?.ry || 0), rz); a.g.scale.set(l, h, l);
  a.bras.forEach((o, i) => o.rotation.set(b[i][0], 0, b[i][1])); a.jambes.forEach((o, i) => { o.rotation.x = j[i]; });
  a.buste.position.y = g ? 0 : sin(t * 2.4 + a.n) * .8; a.buste.rotation.set(0, 0, g ? 0 : sin(t * 1.3 + a.n) * .03); a.lan.visible = false; if (a.queue) a.queue.rotation.y = sin(t * (g ? 9 : 3) + a.n) * .3; return !!g;
}
