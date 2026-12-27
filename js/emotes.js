// Les emotes d'après-manche. La première est offerte à tout le monde, les autres s'achètent avec les pièces du jeu.
// Pour en ajouter une : une ligne dans EMOTES, un geste au même rang dans GESTES.
export const GAIN = 40, MANCHES_MINI = 3, DUREE = 4;
// son : un fichier du dossier sons/, fourni par Iwan. geste : son rang dans GESTES. prix 0 : offerte à tout le monde. duree : en secondes. boucle : le son tourne tant que l'emote dure.
// libre : on sait d'où vient le son et on a le droit de le mettre sur le site public. Sinon il ne sort que sur la page de test privée (et public.sh ne le copie pas).
// premier : celui qui la possède passe toujours devant. Seize emotes au plus. Jamais dans les packs ni la roue.
export const EMOTES = [
  { nom: 'Ouin ouin', prix: 0, geste: 3, son: 'pleure', libre: 1, texte: 'Un gros chagrin. Sans aucune raison, tu viens de gagner.' },
  { nom: 'Bravo', prix: 0, geste: 6, son: 'bravo', libre: 1, duree: 4.6, texte: 'Tu t’applaudis. Il faut bien que quelqu’un le fasse.' },
  { nom: 'Plongée', prix: 120, geste: 2, son: 'plongee', libre: 1, duree: 5.6, texte: 'Masque, tuba, et tout droit au fond.' },
  { nom: 'Six-sept', prix: 120, geste: 1, son: 'sixsept', libre: 1, duree: 5.58, boucle: 1, texte: 'Personne ne sait pourquoi. Tout le monde le fait.' },
  { nom: 'Va pleurer !', prix: 200, geste: 10, son: 'vapleurer', duree: 8.7, texte: 'Elle est petite, elle est en colère, et c’est contre toi.' },
  { nom: 'Choqué', prix: 2000, geste: 11, son: 'choque', libre: 1, duree: 11.1, boucle: 1, premier: 1, texte: 'Tu deviens en or et le ciel vient te chercher. Avec elle, tu passes toujours devant.' },
];
export const PREMIERE = EMOTES.findIndex(e => e.premier), dureeDe = i => EMOTES[i]?.duree || DUREE;
const { sin, cos, abs, min, max, floor, PI } = Math, doux = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
const env = (k, a = .25, b = .25, D = DUREE) => doux(k / a) * doux((D - k) / b), part = x => x - floor(x), saute = (p, s) => s * (p < .2 ? 1.25 * doux(p / .2) : p < .32 ? 1.25 - .25 * (p - .2) / .12 : 1);
// Chaque geste règle : m, où vont les deux mains (gauche de l'écran, puis droite) ; j, les jambes ; x y z rx ry rz, le corps ; h l, sa taille ; br, le buste.
// fx : ce qui apparaît autour, [quoi, x, y, z, taille, rotation, opacité]. Un quoi qui commence par « : » est un mot. fb : pareil, mais accroché au buste.
const GESTES = [
  // Bye bye : grand signe du bras, et le mot qui saute.
  k => { const v = sin(k * 9), p = part(k / 1.3), g = floor(k / 1.3) % 2; return { m: [[-13, 15, 9], [24 + v * 8, 52 - abs(v) * 3, 11]], rz: -.1 + v * .05, ry: -.12, br: [0, 0, -.07], y: abs(v) * 1.5, fx: p < .85 ? [[':BYE', g ? 24 : -22, 63 + p * 9, 12, saute(p, 15), g ? -.15 : .15, 1 - doux((p - .6) / .25)]] : [] }; },
  // Six-sept : les deux mains pèsent le pour et le contre, le chiffre grossit du côté qui monte.
  // Le son dit « six » de 0,05 à 0,62 s et « sept » de 0,80 à 1,45 s, puis recommence toutes les 1,86 s.
  (k, D) => { const q = k % 1.86, v = doux((q + .06) / .14) * doux((.76 - q) / .14) - doux((q - .7) / .14) * doux((1.72 - q) / .2), e = env(k, .25, .25, D); return { m: [[-17, 25 + v * 13, 17], [17, 25 - v * 13, 17]], rz: v * .17, br: [0, 0, v * .1], y: abs(v) * 5, j: [v * .45, -v * .45], fx: [[':6', -27, 40 + v * 15, 18, (15 + v * 7) * e, .1 + v * .2], [':7', 27, 40 - v * 15, 18, (15 - v * 7) * e, -.1 + v * .2]] }; },
  // Plongée : masque, tuba, nez bouché. Il coule dans une flaque et ressort d'un bond.
  k => {
    k *= DUREE / dureeDe(2); const sous = doux((k - .5) / 1.35) * (1 - doux((k - 2.75) / .28)), bond = k > 2.9 && k < 3.5 ? sin((k - 2.9) / .6 * PI) * 15 : 0, e = env(k, .3, .3), fx = [['flaque', 0, 1.1, 0, 27 * e * (1 + sin(k * 7) * .04)]];
    if (k > .7 && k < 2.9) for (let i = 0; i < 6; i++) { const p = part(k * .8 + i / 6); fx.push(['bulle', sin(i * 2.4 + k * 3) * 13, 2 + p * 48, 14 + cos(i * 1.7) * 6, (1.6 + i % 3) * (1 - doux((p - .85) / .15))]); }
    if (k > 2.8 && k < 3.6) for (let i = 0; i < 12; i++) { const p = (k - 2.8) / .8, q = i * PI / 6; fx.push(['larme', sin(q) * (12 + p * 34), 4 + p * 62 - p * p * 70, cos(q) * (12 + p * 22), 2.6 * (1 - p * .5)]); }
    return { m: [[-1, 34, 19], [14 + sin(k * 11) * 7, 62, 5]], y: -52 * sous + bond, ry: sin(k * 5) * .22, rz: sin(k * 8) * .09, fx, fb: [['masque', 0, 0, 0, e]] };
  },
  // Ouin ouin : il se frotte les yeux, les larmes partent en fontaine et la flaque grandit.
  k => {
    const v = sin(k * 21), e = env(k, .3, .3), fx = [['flaque', 0, 1.1, 5, (8 + min(1, k / 3) * 25) * e]], cri = [0, 1.2, 2.2, 3.3].filter(q => k >= q), n2 = cri.length, p2 = k - (cri.at(-1) || 0), fort = .45 + .55 * max(0, 1 - p2 / .7);
    if (k > .2) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const p = part(k * 1.35 + i / 10 + (s > 0 ? .05 : 0)); if (k - .2 < p / 1.35) continue; fx.push(['larme', s * (8 + p * 25), 40 + p * 34 - p * p * 72, 15 + p * 5, (2.9 - p * .8) * e]); }
    if (p2 < .8) fx.push([':OUIN', n2 % 2 ? 23 : -23, 66 + p2 * 5, 10, saute(p2, n2 === 1 ? 16 : 13), n2 % 2 ? -.18 : .18, 1 - doux((p2 - .55) / .25)]);
    return { m: [[-6.5 + v * 1.8, 38 + v, 15], [6.5 + v * 1.8, 38 - v, 15]], rz: sin(k * 4.2) * .13, y: abs(sin(k * 10)) * 2.4 * fort, h: 1 - abs(sin(k * 10)) * .07 * fort, l: 1 + abs(sin(k * 10)) * .04, br: [-.24 * fort + .08 + sin(k * 10) * .07, 0, 0], fx, fb: [['dort', 0, 0, 0, 1]] };
  },
  // Mort de rire : il montre du doigt, puis s'écroule sur le côté et tape des pieds.
  k => {
    const c = doux((k - 1.35) / .3) * doux((DUREE - k) / .35), v = sin(k * 27), fx = [];
    for (let i = 0; i < 4; i++) { const p = part(k * .95 + i / 4), n = floor(k * .95 + i / 4) * 4 + i; if (k < .1 + (1 - i / 4) * .2) continue; fx.push([':HA', (n * 37 % 11 - 5) * 5.6, 44 + (1 - c) * 14 + p * 24, 16, saute(p, 10 + n % 3 * 2.5), (n % 5 - 2) * .14, 1 - doux((p - .6) / .4)]); }
    if (c > .5) for (const s of [0, 1]) { const p = part(k * 1.8 + s * .5); fx.push(['larme', 15 + p * 7 + s * 5, 24 + p * 14 - p * p * 34, 17, 2.1]); }
    const f = abs(sin(k * 13)); return { m: c > .5 ? [[-7, 20 + v, 16], [9 + f * 9, 26, 15]] : [[-6, 17 + v, 16], [9, 33 + v * 1.5, 29]], x: -23 * c, y: 13 * c + abs(v) * (1.5 + c), rz: -PI / 2 * c + v * .05, rx: -.1 * c, br: c > .5 ? [0, 0, v * .05] : [.12 + v * .07, 0, 0], j: [sin(k * 19) * 1.05 * c, -sin(k * 19) * 1.05 * c], fx, fb: k > .15 ? [['rit', 0, 0, 0, 1]] : [] };
  },
  // Trop facile : il bâille, s'assoit et dort. La bulle éclate, il se réveille.
  k => {
    const as = doux((k - .65) / .35) * doux((DUREE - k) / .3), dort = k > 1 && k < 3.45, s = sin(k * 3.6), fx = [], fb = [];
    if (dort || (k > .15 && k < .8)) fb.push(['dort', 0, 0, 0, 1]); if (dort) { for (let i = 0; i < 3; i++) { const p = part(k * .5 + i / 3); fx.push([':Z', 13 + p * 17 + sin(p * 7) * 3, 46 + p * 27, 12, 7 + p * 10, -.2 + sin(p * 6) * .2, 1 - doux((p - .7) / .3)]); } fb.push(['bulle', 6, 33, 19, (4.2 + s * 2.6) * doux((k - 1) / .4)]); }
    if (k >= 3.45 && k < 3.75) fx.push(['eclat', 7, 31, 22, 24], [':POP', 20, 52, 18, saute((k - 3.45) / .3, 12), -.15]);
    const ba = env(k, .2, 9) * (1 - doux((k - .75) / .25)); return { m: k < .85 ? [[-20, 46 + ba * 10, 4], [3, 34, 17]] : k < 3.45 ? [[-10, 12, 14], [10, 12, 14]] : [[-18, 50, 6], [18, 50, 6]], y: -7 * as + (k > 3.45 ? sin((k - 3.45) / .55 * PI) * 9 : 0), j: [-1.45 * as, -1.45 * as], br: [k < .85 ? -.2 * ba : dort ? .2 + s * .08 : 0, 0, dort ? .16 + s * .03 : 0], fx, fb };
  },
  // Bravo : les mains se touchent pour de vrai, avec un éclat à chaque coup.
  k => {
    const T = .56, p = part(k / T), n = floor(k / T), o = p < .55 ? 1 + 15 * sin(p / .55 * PI) : 1, fx = [], choc = p >= .55 && p < .95; // o : distance des mains au milieu
    if (choc) { const q = (p - .55) / .4; fx.push(['eclat', 0, 31, 27, 13 + q * 20, n * .5, 1 - q]); fx.push([':CLAP', n % 2 ? 21 : -21, 53 + q * 4, 16, saute(q * .6, 12.5), n % 2 ? -.18 : .18, 1 - doux((q - .6) / .4)]); }
    return { m: [[-1.8 - o, 30, 21 - o * .25], [1.8 + o, 30, 21 - o * .25]], br: [choc ? .1 : -.03, 0, .06], ry: .1, rz: .03, h: choc ? .965 : 1, fx };
  },
  // Popotin : demi-tour, penché en avant, et ça remue. Il se retourne pour vérifier qu'on regarde.
  k => {
    const e = env(k, .3, .3), v = sin(k * 12), p = part(k * 1.1), n = floor(k * 1.1), re = k > 2 && k < 2.7 ? sin((k - 2) / .7 * PI) : 0;
    return { m: [[-14, 14, 9], [14, 14, 9]], ry: (PI + v * .5 * (1 - re) - re * .9) * e, x: v * 7 * e * (1 - re), y: abs(v) * 5 * e, rx: -.2 * e, rz: -v * .15 * e, br: [.3 * e, 0, 0], j: [v * .3, -v * .3], fx: p < .85 && k > .3 ? [[':NA', n % 2 ? 25 : -25, 50 + p * 17, 14, saute(p, 14), n % 2 ? -.2 : .2, 1 - doux((p - .55) / .3)]] : [], queue: 14 };
  },
  // Poussière : trois coups sur une épaule, trois sur l'autre, puis bras croisés.
  k => {
    const c = k < 1.35 ? 0 : k < 2.7 ? 1 : 2, u = c ? k - 1.35 : k, p = part(u / .45), f = sin(p * PI), fx = []; if (c === 2) { const h = doux((k - 2.7) / .25); return { m: [[11, 25, 15], [-11, 29, 15]], rz: .05, br: [-.13 * h, sin(k * 3) * .1, 0], y: k > 3 && k < 3.2 ? 2 : 0, fx: [[':PFF', 22, 60, 12, saute((k - 2.7) / 1, 13), -.12, 1 - doux((k - 3.5) / .3)]] }; }
    const s = c ? 1 : -1; for (let i = 0; i < 7; i++) { const q = part(p + i * .06); if (u < .15) break; fx.push(['pouf', s * (15 + q * (17 + i * 2)), 31 + (i % 4) * 2.6 + q * 7 - q * q * 9, 9 + (i % 3) * 4, 3 + q * 5, i, .95 * (1 - q)]); }
    const main = [s * (8 + p * 11), 33 + f * 5, 13], repos = [-s * 15, 11, 5]; return { m: c ? [main, [15, 11, 5]] : [repos, main], ry: s * -.12, rz: s * -.04, br: [0, s * .2, s * -.1], fx };
  },
  // Pompes : de profil, avec le compte.
  k => {
    const e = env(k, .35, .35), r = k < .35 ? 0 : (k - .35) * 1.75, bas = .5 - .5 * cos(r * PI * 2), n = min(5, floor(r + .25) + 0), a = .44 * (1 - bas), fx = [];
    if (n > 0) { const p = part(r + .25); fx.push([':' + n, 0, 56, 14, saute(min(1, p * 1.6), 21), -.08]); } if (r > 1) for (const i of [0, 1, 2]) { const p = part(k * 1.5 + i / 3); fx.push(['larme', 20 + i * 4 + p * 7, 32 + p * 14 - p * p * 34, 12, 1.8]); }
    const haut = 13 + 26 * sin(a); return { m: [[-13, 26, haut * 1.02], [13, 26, haut * 1.02]], x: -27 * e, y: 12 * e, rx: .82 * e, rz: (-PI / 2 + a) * e, fx, j: [0, 0] };
  },
  // Va pleurer : une petite fille en colère. Elle tape du pied, montre l'écran du doigt et crie dessus. Les temps forts sont ceux du son.
  (k, D) => {
    const B = [.1, .55, .85, 1.4, 2.1, 2.75, 3.6, 4.25, 4.5, 4.95, 5.6, 6.25, 6.45, 6.7, 7.75, 8], n = B.filter(b => k >= b).length, b = k - (B[n - 1] ?? -9), coup = max(0, 1 - b / .32), e = env(k, .3, .3, D), ph = floor(k / 1.45) % 3, v = sin(k * 34) * coup, fx = [], cote = n % 2 ? 1 : -1;
    const M = [[.1, ':VA', .4], [.55, ':PLEURER !', 1.2], [2.1, ':VA', .6], [2.75, ':PLEURER !', 1.3], [4.25, ':VA', .6], [4.95, ':PLEURER !', 1.2], [6.25, ':VA', .4], [6.7, ':PLEURER !', 1]];
    M.forEach(([t0, m, d], i) => { const p = (k - t0) / d; if (p < 0 || p > 1) return; const s = floor(i / 2) % 2 ? 1 : -1; fx.push([m, s * (m === ':VA' ? 21 : 6), 66 + p * 5 + (m === ':VA' ? 0 : 3), 16, saute(p, m === ':VA' ? 17 : 15) + v * .8, s * .1 + v * .04, 1 - doux((p - .75) / .25)]); });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = part(k * 1.5 + i / 3); fx.push(['pouf', s * (15 + p * 15), 44 + p * 9, 2, (2.5 + p * 5.5) * e, i, (1 - p) * .9]); }
    fx.push(['colere', 14, 55, 12, (8 + coup * 4) * e, v * .12, 1]);
    const doigt = [11, 33 + v * 2, 31], hanche = s => [s * 12, 17, 9], poing = s => [s * 17, 46 + v * 5, 12];
    return { m: ph === 0 ? [hanche(-1), doigt] : ph === 1 ? [hanche(-1), hanche(1)] : [poing(-1), poing(1)], z: (ph === 0 ? 13 : 3) * e + coup * 4, y: coup * (ph === 1 ? 3 : 6), rx: (ph === 0 ? .15 : .04) * e, rz: v * .05 + (ph === 1 ? cote * .06 : 0), ry: ph === 1 ? cote * .22 : 0, h: 1 - coup * .05, l: 1 + coup * .04,
      br: [(ph === 0 ? .16 : -.04) + coup * .1, 0, 0], j: ph === 1 ? [cote > 0 ? -.9 * coup : 0, cote < 0 ? -.9 * coup : 0] : [0, 0], fx, fb: [['couettes', 0, 0, 0, 1], ['fronce', 0, 0, 0, 1]], queue: 16 };
  },
  // Choqué : il se fige, devient en or, un projecteur s'allume au-dessus de lui et l'aspire doucement vers le ciel.
  (k, D) => {
    const or = k > .42, L = doux((k - .3) / .7), monte = doux((k - 1.1) / 3.4), part2 = doux((k - (D - 2.2)) / 2.1), y = monte * 46 + sin(k * 1.7) * 2.6 * monte + part2 * 330, q = part(k / 1.85), dong = max(0, 1 - q / .3), fx = [];
    fx.push(['rayon', 0, 360, 0, L], ['halo', 0, 1.2, 0, L * (1 + dong * .12)]);
    for (let i = 0; i < 14; i++) { const p = part(k * .32 + i / 14), a = i * 2.4 + k * .7; fx.push(['paillette', sin(a) * (10 + i % 4 * 6), 4 + p * 118, cos(a) * (8 + i % 3 * 6), (2.6 + i % 3) * L * sin(p * PI), a]); }
    if (k > .1 && k < 1.5) fx.push([':QUOI ?!', 0, 70, 14, saute((k - .1) / 1.4, 18), -.06, 1 - doux((k - 1.1) / .4)]);
    const fl = sin(k * 1.9) * 3, tr = sin(k * 46) * (k < 1.2 ? .02 : .006 + dong * .012), mains = doux((k - 1.5) / 1.2);
    return { or, m: [[-9 - mains * 15, 37 - mains * 6 + fl, 15 - mains * 8], [9 + mains * 15, 37 - mains * 6 - fl, 15 - mains * 8]], y, rx: -.2 * monte, ry: monte * sin(k * .8) * .25 + part2 * 5, rz: tr + sin(k * 1.3) * .06 * monte, br: [-.12 * monte, 0, 0], j: [.25 * monte + sin(k * 2.2) * .16 * monte, .1 * monte - sin(k * 2.2) * .16 * monte], h: k < .4 ? 1 + .1 * doux(k / .15) : 1 + dong * .02, l: 1, fx, fb: [['choc', 0, 0, 0, 1]], queue: 3 };
  }];
// a : un personnage 3D posé en (x, z). emote : { e, t } ou rien. t : maintenant.
export function poser(a, x, z, t, emote, ry = 0) {
  const D = emote && !emote.muet ? dureeDe(emote.e) : DUREE, k = emote ? t - emote.t : 99, g = k >= 0 && k < D ? GESTES[emote.muet ? 0 : EMOTES[emote.e]?.geste]?.(k, D) : null, { j = [0, 0], y = 0, x: dx = 0, z: dz = 0, rx = 0, rz = 0, h = 1, l = 1, br = [0, 0, g ? 0 : sin(t * 1.3 + a.n) * .03] } = g || {};
  a.g.visible = true; a.g.position.set(x + dx, y, z + dz); a.g.rotation.set(rx, ry + (g?.ry || 0), rz); a.g.scale.set(l, h, l);
  a.epaules ??= a.bras.map(o => o.position.toArray()); const e = g ? doux(k / .22) * doux((D - k) / .22) : 0; a.or = !!g?.or;
  a.bras.forEach((o, i) => {
    const s = i ? 1 : -1, [px, py, pz] = a.epaules[i]; o.position.set(px, py, pz); if (!g?.m) { o.rotation.set(0, 0, s * (.22 + sin(t * 2.4 + a.n) * .06)); return; }
    // La main va exactement où le geste le demande : le bras pivote, et l'épaule suit si c'est trop loin.
    const c = g.m[i], v = [px + s * 3, py - 14, pz + 1].map((q, n) => q + (c[n] - q) * e - [px, py, pz][n]), d = Math.hypot(...v) || 1, plus = max(-5, min(12, d - 14.5)) / d; o.position.set(px + v[0] * plus, py + v[1] * plus, pz + v[2] * plus); o.rotation.set(Math.atan2(-v[2], -v[1]), 0, Math.asin(max(-1, min(1, v[0] / d))));
  });
  a.jambes.forEach((o, i) => { o.rotation.x = j[i] * e; }); a.effets = emote?.muet ? [] : g?.fx || []; a.effetsB = emote?.muet ? [] : g?.fb || [];
  a.buste.position.y = g ? 0 : sin(t * 2.4 + a.n) * .8; a.buste.rotation.set(br[0] * (g ? e : 1), br[1] * (g ? e : 1), br[2] * (g ? e : 1)); a.lan.visible = false; if (a.queue) a.queue.rotation.y = sin(t * (g ? g.queue || 9 : 3) + a.n) * (g?.queue ? .7 : .3); return !!g;
}
