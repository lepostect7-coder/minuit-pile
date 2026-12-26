// Les emotes d'après-manche. La première est offerte à tout le monde, les autres s'achètent avec les pièces du jeu.
// Pour en ajouter une : une ligne dans EMOTES, un geste au même rang dans GESTES.
export const GAIN = 20, MANCHES_MINI = 3, DUREE = 3.2;
export const EMOTES = [
  { nom: 'Bye bye', prix: 0, texte: 'Un petit au revoir à ceux qui sont partis trop tôt. Offert.' },
  { nom: 'Six-sept', prix: 110, texte: 'Six ? Sept ? Personne ne sait. Ça énerve quand même.' },
  { nom: 'Plongée', prix: 90, texte: 'On se bouche le nez et on coule. Tranquille.' },
  { nom: 'Ouin ouin', prix: 50, texte: 'Une grosse larme pour les perdants.' },
  { nom: 'Mort de rire', prix: 130, texte: 'Par terre, les pieds en l’air.' },
  { nom: 'Trop facile', prix: 70, texte: 'Tellement dur qu’il s’endort.' },
  { nom: 'Bravo…', prix: 60, texte: 'Clap. Clap. Clap. Très lentement.' },
  { nom: 'Popotin', prix: 170, texte: 'Il te tourne le dos. Exprès.' },
  { nom: 'Poussière', prix: 80, texte: 'Un coup sur l’épaule. Même pas transpiré.' },
  { nom: 'Pompes', prix: 210, texte: 'Pendant que les autres pleurent, lui s’entraîne.' }];
const { sin, cos, abs, min, max, floor, PI } = Math, doux = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
// Chaque geste règle bras (b), jambes (j), et le corps entier (g : hauteur y, tours ry et rz, taille h et l). k : secondes écoulées.
const GESTES = [
  k => ({ b: [[-.5, .5], [0, 2.35 + (floor(k * 3.2) % 2 ? .38 : 0)]], rz: -.1 + sin(k * 2) * .04, ry: -.15 }),
  k => { const v = sin(k * 9.5) * .5; return { b: [[-1.35 + v, -.28], [-1.35 - v, .28]], rz: v * .16, y: abs(sin(k * 9.5)) * 2.5, j: [v * .25, -v * .25] }; },
  k => { const e = doux(k / 1.9) * doux((DUREE - k) / .35); return { b: [[-2.2, .42], [0, 2.75 + sin(k * 9) * .3]], y: -27 * e, ry: sin(k * 5) * .3, rz: sin(k * 9) * .09 }; },
  k => { const v = sin(k * 24) * .13; return { b: [[-2.3 + v, .34], [-2.3 - v, -.34]], rz: sin(k * 4.4) * .16, h: 1 - abs(sin(k * 8)) * .06, rx: .12 }; },
  k => { const e = doux(k / .35) * doux((DUREE - k) / .35), v = sin(k * 26); return { b: [[-.9 + v * .12, .3], [-.9 - v * .12, -.3]], rx: -1.45 * e, y: (13 + abs(v) * 2) * e, z: 26 * e, j: [(-.9 + sin(k * 15) * .8) * e, (-.9 - sin(k * 15) * .8) * e], rz: v * .03 }; },
  k => { const v = k % 1.55 / 1.55, e = v < .82 ? doux(v / .82) : 1 - doux((v - .82) / .1); return { b: [[-.15 - e * .3, -.12], [-.15 - e * .3, .12]], rx: e * .52, h: 1 - e * .1, y: v > .82 ? sin((v - .82) / .18 * PI) * 7 : 0 }; },
  k => { const v = k % .8 / .8, o = v < .72 ? sin(v / .72 * PI) * .75 : 0; return { b: [[-1.4, .32 - o], [-1.4, -.32 + o]], rz: .07, ry: .12, rx: -.05 }; },
  k => { const e = doux(k / .3) * doux((DUREE - k) / .3); return { b: [[-.6, -.5], [-.6, .5]], ry: PI * e + sin(k * 13) * .42 * e, rx: -.3 * e, rz: sin(k * 13) * .1 * e, y: abs(sin(k * 13)) * 3 }; },
  k => { const v = k % 1.6, f = v < .75 ? sin(v * 25) * .28 : 0; return { b: [[0, -.15], [-1.75, -.72 + f]], rz: -.07, ry: .28, y: 0, rx: -.06 }; },
  k => { const e = doux(k / .4) * doux((DUREE - k) / .4), v = abs(sin(k * 5.5)); return { b: [[-1.5 * e, -.4], [-1.5 * e, .4]], rx: 1.38 * e, y: (13 + v * 11) * e, z: -28 * e }; }];
// a : un personnage 3D posé en (x, z). emote : { e, t } ou rien. t : maintenant.
export function poser(a, x, z, t, emote, ry = 0) {
  const k = emote ? t - emote.t : 9, g = k >= 0 && k < DUREE ? GESTES[emote.e]?.(k) : null, { b = [[0, -.22 - sin(t * 2.4 + a.n) * .06], [0, .22 + sin(t * 2.4 + a.n) * .06]], j = [0, 0], y = 0, z: dz = 0, rx = 0, rz = 0, h = 1, l = 1 } = g || {};
  a.g.visible = true; a.g.position.set(x, y, z + dz); a.g.rotation.set(rx, ry + (g?.ry || 0), rz); a.g.scale.set(l, h, l);
  a.bras.forEach((o, i) => o.rotation.set(b[i][0], 0, b[i][1])); a.jambes.forEach((o, i) => { o.rotation.x = j[i]; });
  a.buste.position.y = g ? 0 : sin(t * 2.4 + a.n) * .8; a.buste.rotation.set(0, 0, g ? 0 : sin(t * 1.3 + a.n) * .03); a.lan.visible = false; if (a.queue) a.queue.rotation.y = sin(t * (g ? 9 : 3) + a.n) * .3; return !!g;
}
