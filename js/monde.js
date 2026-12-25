// La brocante : murs, meubles, collisions et lignes de vue.
export const T = 40, W = 36, H = 24, LARG = W * T, HAUT = H * T;
export const OBJETS = ['chaise', 'lampe', 'plante', 'vase', 'caisse', 'gramophone', 'ours', 'parapluies',
  'cheval', 'ballons', 'popcorn', 'tonneau', 'buste', 'crane', 'vitrine', 'corde', 'bouee', 'ancre', 'casier', 'mouette'];

// Les zones. V et Z : murs verticaux et horizontaux, avec leurs passages. eau : on ne passe pas, mais on voit à travers.
// obj : numéros dans OBJETS. Pour ajouter une zone, copie un bloc et change les valeurs.
export const ZONES = [
  { nom: 'La brocante', nuit: 'rgba(8,32,36,.79)', mur: ['#d9c7a0', '#b05a48', '#4b2f33'], sol: ['#b99a72', '#a3825e'], hall: [0, 4, 2, 7], grands: ['armoire', 'biblio'],
    V: [[12, 1, 9, [4, 5]], [12, 14, 22, [18, 19]], [23, 1, 9, [6, 7]], [23, 14, 22, [16, 17]]],
    Z: [[9, 1, 11, [5, 6]], [9, 13, 22, [15, 16, 20]], [9, 24, 34, [30, 31]], [14, 1, 11, [3, 4]], [14, 24, 34, [28, 29]]],
    salles: [
      { nom: 'La vaisselle', x: 1, y: 1, w: 11, h: 8, sol: '#8a5a44', style: 'parquet', obj: [3, 4, 0] },
      { nom: 'Les jouets', x: 13, y: 1, w: 10, h: 8, sol: '#a0644a', style: 'parquet', obj: [6, 4, 5] },
      { nom: 'Les luminaires', x: 24, y: 1, w: 11, h: 8, sol: '#7a5548', style: 'parquet', obj: [1, 0, 5] },
      { nom: 'Le jardin', x: 1, y: 15, w: 11, h: 8, sol: '#6f7350', style: 'gravier', obj: [2, 3, 4] },
      { nom: 'Le vestiaire', x: 24, y: 15, w: 11, h: 8, sol: '#8c4f52', style: 'parquet', obj: [7, 0, 6] }],
    centre: { x: 13, y: 10, w: 10, h: 13 } },
  { nom: 'La fête foraine', nuit: 'rgba(14,26,44,.76)', mur: ['#f2e3c2', '#d8463f', '#7c2f3d'], fete: true, sol: ['#6f9a58', '#6f9a58'], hall: [10, 11, 9, 4], grands: ['stand', 'roulotte'],
    V: [[9, 3, 8, []], [26, 3, 8, []], [9, 15, 20, []], [26, 15, 20, []]],
    Z: [[6, 13, 22, [17, 18]], [17, 13, 22, [17, 18]], [11, 1, 5, [3]], [11, 30, 34, [32]]],
    salles: [
      { nom: 'Le manège', x: 1, y: 1, w: 8, h: 10, sol: '#5f8f55', style: 'herbe', obj: [8, 8, 9] },
      { nom: 'Les gourmandises', x: 27, y: 1, w: 8, h: 10, sol: '#6b9650', style: 'herbe', obj: [10, 11, 9] },
      { nom: 'La pêche aux canards', x: 10, y: 1, w: 16, h: 5, sol: '#7ba05c', style: 'herbe', obj: [11, 4, 9] },
      { nom: 'Le grand huit', x: 1, y: 12, w: 8, h: 11, sol: '#6b9650', style: 'herbe', obj: [9, 4, 6] },
      { nom: 'Les coulisses', x: 27, y: 12, w: 8, h: 11, sol: '#5f8f55', style: 'herbe', obj: [8, 4, 11] },
      { nom: 'Le chapiteau', x: 10, y: 18, w: 16, h: 5, sol: '#b8574a', style: 'rayures', obj: [6, 9, 11] }],
    centre: { x: 10, y: 7, w: 16, h: 10, style: 'herbe' } },
  { nom: 'Le muséum', nuit: 'rgba(16,28,48,.78)', mur: ['#e8e3d6', '#8f9aa3', '#39434f'], sol: ['#cfd3cf', '#aeb8ba'], hall: [12, 15, 3, 2], grands: ['colonnes', 'armures'],
    V: [[10, 1, 22, [5, 6, 13, 14, 17, 18]], [25, 1, 22, [3, 4, 10, 11, 19, 20]]],
    Z: [[11, 1, 9, [3, 4]], [12, 26, 34, [30, 31]], [7, 11, 24, [13, 14, 21, 22]], [17, 11, 24, [16, 17, 18, 19]]],
    salles: [
      { nom: 'Les fossiles', x: 1, y: 1, w: 9, h: 10, sol: '#9a8f7c', style: 'marbre', obj: [13, 14, 15] },
      { nom: 'Les antiquités', x: 11, y: 1, w: 14, h: 6, sol: '#b98f6a', style: 'marbre', obj: [3, 12, 14] },
      { nom: 'Les empereurs', x: 26, y: 1, w: 9, h: 11, sol: '#8d6670', style: 'marbre', obj: [12, 12, 15] },
      { nom: 'La réserve', x: 1, y: 12, w: 9, h: 11, sol: '#7f8790', style: 'dalles', obj: [4, 13, 3] },
      { nom: 'La boutique', x: 11, y: 18, w: 14, h: 5, sol: '#6f8f8a', style: 'marbre', obj: [6, 2, 7] },
      { nom: 'Les explorateurs', x: 26, y: 13, w: 9, h: 10, sol: '#a98a5c', style: 'marbre', obj: [14, 5, 11] }],
    centre: { x: 11, y: 8, w: 14, h: 9 } },
  { nom: 'Le vieux port', nuit: 'rgba(6,30,50,.76)', mur: ['#c9d3cf', '#3f7f96', '#2c4657'], sol: ['#a89a86', '#9b8d7a'], hall: [11, 16, 4, 19], grands: ['conteneur', 'barque'],
    V: [[23, 1, 6, [3, 4]], [12, 18, 22, [19, 20]]], Z: [[12, 4, 9, []], [12, 26, 31, []]],
    eau: [{ x: 1, y: 7, w: 34, h: 2, ponts: [6, 7, 17, 18, 28, 29] }, { x: 1, y: 16, w: 34, h: 2, ponts: [4, 5, 17, 18, 30, 31] }],
    salles: [
      { nom: 'La criée', x: 1, y: 1, w: 22, h: 6, sol: '#8c7a68', style: 'planches', obj: [18, 4, 11, 19] },
      { nom: 'Les filets', x: 24, y: 1, w: 11, h: 6, sol: '#7c6e62', style: 'planches', obj: [18, 16, 19] },
      { nom: 'Le bistrot', x: 1, y: 18, w: 11, h: 5, sol: '#9a5f4a', style: 'planches', obj: [0, 11, 2] },
      { nom: 'Le chantier naval', x: 13, y: 18, w: 22, h: 5, sol: '#7f7468', style: 'planches', obj: [17, 4, 16, 18] }],
    centre: { x: 1, y: 9, w: 34, h: 7, style: 'dalles' } },
];

export function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const idx = (x, y) => y * W + x;

function poserMurs(z) {
  const mur = new Uint8Array(W * H), porte = new Uint8Array(W * H), eau = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) mur[idx(x, 0)] = mur[idx(x, H - 1)] = 1;
  for (let y = 0; y < H; y++) mur[idx(0, y)] = mur[idx(W - 1, y)] = 1;
  for (const [x, y1, y2, p] of z.V) for (let y = y1; y <= y2; y++) (p.includes(y) ? porte : mur)[idx(x, y)] = 1;
  for (const [y, x1, x2, p] of z.Z) for (let x = x1; x <= x2; x++) (p.includes(x) ? porte : mur)[idx(x, y)] = 1;
  for (const e of z.eau || []) for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) (e.ponts.includes(x) ? porte : eau)[idx(x, y)] = 1;
  return { mur, porte, eau };
}

// graine : le même nombre donne la même carte sur tous les appareils. Le reste de la division choisit la zone.
export function faireMonde(graine) {
  const zone = ZONES[graine % ZONES.length], r = hasard(graine), { mur, porte, eau } = poserMurs(zone);
  const occ = mur.map((v, i) => v | eau[i]);
  // vue : arrête le regard. bloc : arrête les pieds. occ : évité par les robots.
  const m = { graine, zone, mur, eau, vue: mur.slice(), bloc: occ.slice(), occ, petit: new Int16Array(W * H).fill(-1), objets: [] };
  // La grande horloge, au centre de chaque zone.
  for (const [x, y] of [[17, 12], [18, 12]]) m.occ[idx(x, y)] = m.vue[idx(x, y)] = m.bloc[idx(x, y)] = 1;
  m.objets.push({ t: 'horloge', x: 18 * T, y: 13 * T, haut: true });

  const presDunePorte = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (porte[idx(x + dx, y + dy)]) return true;
    return false;
  };
  const relie = () => {
    const d = champ(m, 18, 11); let n = 0, libre = 0;
    for (let i = 0; i < W * H; i++) { if (!m.occ[i]) { libre++; if (d[i] >= 0) n++; } }
    return n === libre;
  };
  const poser = (cases, objet) => {
    if (cases.some(([x, y]) => m.occ[idx(x, y)] || presDunePorte(x, y) || (y === 11 && x > 15 && x < 20))) return false;
    cases.forEach(([x, y]) => { m.occ[idx(x, y)] = 1; });
    if (!relie()) { cases.forEach(([x, y]) => { m.occ[idx(x, y)] = 0; }); return false; }
    if (objet.haut) cases.forEach(([x, y]) => { m.vue[idx(x, y)] = m.bloc[idx(x, y)] = 1; });
    else m.petit[idx(cases[0][0], cases[0][1])] = OBJETS.indexOf(objet.t);
    m.objets.push(objet); return true;
  };
  for (const s of [...zone.salles, { ...zone.centre, obj: zone.hall }]) {
    const aire = s.w * s.h; let grands = Math.round(aire / 32), petits = Math.round(aire / 9.5);
    for (let e = 0; e < 60 && grands; e++) {
      const x = s.x + 1 + Math.floor(r() * (s.w - 3)), y = s.y + 1 + Math.floor(r() * (s.h - 2));
      if (poser([[x, y], [x + 1, y]], { t: zone.grands[r() < .5 ? 0 : 1], x: (x + 1) * T, y: (y + 1) * T, haut: true })) grands--;
    }
    for (let e = 0; e < 120 && petits; e++) {
      const x = s.x + Math.floor(r() * s.w), y = s.y + Math.floor(r() * s.h);
      const t = OBJETS[s.obj[Math.floor(r() * s.obj.length)]];
      if (poser([[x, y]], { t, x: (x + .5) * T, y: (y + .5) * T })) petits--;
    }
  }
  return m;
}

// Distances en cases depuis (cx, cy). -1 : inaccessible.
export function champ(m, cx, cy) {
  const d = new Int16Array(W * H).fill(-1), file = [idx(cx, cy)];
  d[file[0]] = 0;
  for (let k = 0; k < file.length; k++) {
    const i = file[k];
    for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < W * H && d[j] < 0 && !m.occ[j]) { d[j] = d[i] + 1; file.push(j); }
  }
  return d;
}

export const RAYON = 13;
const hors = (x, y) => x < 0 || y < 0 || x >= W || y >= H;
const dur = (m, x, y) => hors(x, y) || m.vue[idx(x, y)], ferme = (m, x, y) => hors(x, y) || m.bloc[idx(x, y)];

// Déplace un rond en glissant contre les obstacles.
export function deplacer(m, x, y, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8));
  for (let k = 0; k < n; k++) {
    x += dx / n; y += dy / n;
    for (let passe = 0; passe < 2; passe++) {
      const cx = Math.floor(x / T), cy = Math.floor(y / T);
      for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
        let px, py, r = RAYON;
        if (ferme(m, i, j)) { px = Math.max(i * T, Math.min(x, (i + 1) * T)); py = Math.max(j * T, Math.min(y, (j + 1) * T)); }
        else if (m.petit[idx(i, j)] >= 0) { px = (i + .5) * T; py = (j + .5) * T; r = RAYON + 9; }
        else continue;
        const ex = x - px, ey = y - py, d = Math.hypot(ex, ey);
        if (d < r && d > 1e-6) { x = px + ex / d * r; y = py + ey / d * r; }
        else if (d <= 1e-6) y += r;
      }
    }
  }
  return [x, y];
}
// Marcher : si un obstacle arrête presque net, on le contourne du côté le plus dégagé.
export function marcher(m, x, y, dx, dy) {
  const [a, b] = deplacer(m, x, y, dx, dy), pas = Math.hypot(dx, dy);
  if (pas < .01 || ((a - x) * dx + (b - y) * dy) / pas > pas * .45 || Math.hypot(a - x, b - y) > pas * .6) return [a, b];
  let mieux = [a, b], score = .25 * pas;
  for (const c of [.9, -.9, 1.35, -1.35]) {
    const vx = dx * Math.cos(c) - dy * Math.sin(c), vy = dx * Math.sin(c) + dy * Math.cos(c);
    // On regarde un peu plus loin : contourner n'a d'intérêt que si le passage s'ouvre ensuite.
    const [p, q] = deplacer(m, x, y, vx, vy), k = 26 / pas, [u, v] = deplacer(m, x, y, vx * k, vy * k), [e, f] = deplacer(m, u, v, dx * k, dy * k);
    const gain = ((e - x) * dx + (f - y) * dy) / pas / k * .5 - Math.abs(c) * .02;
    if (gain > score && Math.hypot(p - x, q - y) > pas * .5) { score = gain; mieux = [p, q]; }
  }
  return mieux;
}
export function libre(m, x, y) {
  if (x < T + RAYON || y < T + RAYON || x > LARG - T - RAYON || y > HAUT - T - RAYON) return false;
  const [a, b] = deplacer(m, x, y, 0, 0);
  return Math.hypot(a - x, b - y) < .01;
}

// Distance jusqu'au premier mur ou grand meuble dans une direction.
export function rayon(m, x, y, a, max) {
  const dx = Math.cos(a), dy = Math.sin(a);
  let i = Math.floor(x / T), j = Math.floor(y / T);
  const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1;
  const pi = Math.abs(T / dx), pj = Math.abs(T / dy);
  let ti = dx ? ((dx > 0 ? (i + 1) * T - x : x - i * T) / Math.abs(dx)) : Infinity;
  let tj = dy ? ((dy > 0 ? (j + 1) * T - y : y - j * T) / Math.abs(dy)) : Infinity;
  for (;;) {
    let t;
    if (ti < tj) { t = ti; ti += pi; i += si; } else { t = tj; tj += pj; j += sj; }
    if (t >= max) return max;
    if (dur(m, i, j)) return t;
  }
}
export function voit(m, x, y, x2, y2) {
  const d = Math.hypot(x2 - x, y2 - y);
  return d < 1 || rayon(m, x, y, Math.atan2(y2 - y, x2 - x), d) >= d - .01;
}
export const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// Ce que voit un joueur : la lampe du chasseur, ou la pénombre autour de la proie.
export const VUE = { cone: 390, demi: .66, pres: 84, proie: 300 };
export function dansLaVue(m, j, chasse, x, y) {
  const d = Math.hypot(x - j.x, y - j.y);
  if (chasse ? (d > VUE.cone || (d > VUE.pres && ecart(Math.atan2(y - j.y, x - j.x), j.dir) > VUE.demi)) : d > VUE.proie) return false;
  return voit(m, j.x, j.y, x, y);
}
